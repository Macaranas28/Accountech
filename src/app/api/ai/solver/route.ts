import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isAIConfigured, isMongoConfigured } from '@/lib/env';
import { AIConfigError, solveAccountingProblemWithAI } from '@/lib/ai-service';
import { extractDocumentContent } from '@/lib/document-processor';
import { retrieveKnowledgeContext } from '@/lib/knowledge-retrieval';
import { awardXPAndLogSession } from '@/lib/gamification';
import {
  ALLOWED_EXTENSIONS,
  AppError,
  enforceRateLimit,
  getClientIdentifier,
  getFileExtension,
  handleApiError,
  isValidObjectId,
  sanitizePlainText,
  validateMagicBytes,
} from '@/lib/security';
import { AIConversation, UploadedMaterial } from '@/models';

const jsonSolveSchema = z.object({
  problemText: z.string().min(5).max(8000),
  solverMode: z.string().default('Journal Entry Solver'),
  language: z.enum(['en', 'fil', 'bilingual']).default('en'),
  subjectSlug: z.string().optional(),
  materialId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    enforceRateLimit(getClientIdentifier(request, session.userId), 'ai');

    const contentType = request.headers.get('content-type') || '';
    let problemText = '';
    let solverMode = 'Journal Entry Solver';
    let language: 'en' | 'fil' | 'bilingual' = 'en';
    let subjectSlug = 'financial-accounting-reporting';
    let materialId: string | undefined;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      problemText = sanitizePlainText(String(formData.get('problemText') || ''), 8000);
      solverMode = sanitizePlainText(String(formData.get('solverMode') || 'Journal Entry Solver'), 80);
      const langRaw = String(formData.get('language') || 'en');
      language = langRaw === 'fil' || langRaw === 'bilingual' ? langRaw : 'en';
      subjectSlug = sanitizePlainText(String(formData.get('subjectSlug') || 'financial-accounting-reporting'), 80);

      const file = formData.get('file');
      if (file instanceof File && file.size > 0) {
        const ext = getFileExtension(file.name);
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          throw new AppError('Supported problem attachments: PDF, DOCX, PPTX, TXT, JPG, JPEG, PNG.', 400);
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        if (!validateMagicBytes(buffer, ext)) {
          throw new AppError('Invalid file signature.', 400);
        }
        const extracted = await extractDocumentContent(buffer, ext, file.type || 'application/octet-stream');
        if (!extracted.fullText && !problemText) {
          throw new AppError(
            extracted.note || 'Could not extract text from the uploaded file. Configure OPENAI_API_KEY for Vision OCR.',
            422,
            'OCR_UNAVAILABLE'
          );
        }
        problemText = [problemText, extracted.fullText.slice(0, 6000)].filter(Boolean).join('\n\n');
      }
    } else {
      const body = jsonSolveSchema.parse(await request.json());
      problemText = sanitizePlainText(body.problemText, 8000);
      solverMode = sanitizePlainText(body.solverMode, 80);
      language = body.language;
      subjectSlug = body.subjectSlug || subjectSlug;
      materialId = body.materialId;
    }

    if (materialId && isValidObjectId(materialId) && isMongoConfigured()) {
      await connectDB();
      const mat = await UploadedMaterial.findOne({ _id: materialId, userId: session.userId }).lean();
      if (mat?.extractedText) {
        problemText = [problemText, `Reference Material (${mat.title}):\n${mat.extractedText.slice(0, 4500)}`]
          .filter(Boolean)
          .join('\n\n');
      }
    }

    if (problemText.trim().length < 5) {
      throw new AppError('Please enter a problem statement or attach a readable file.', 400);
    }

    if (!isAIConfigured()) {
      const err = new AIConfigError();
      return NextResponse.json({ error: err.message, code: err.code, aiConfigured: false }, { status: 503 });
    }

    const retrievedChunks = await retrieveKnowledgeContext({
      query: problemText.slice(0, 400),
      userId: session.userId,
      sourceMode: materialId ? 'my_materials' : 'combined',
      subjectSlug,
      materialIds: materialId ? [materialId] : undefined,
      topK: 4,
    });

    const { solution, tokensUsed } = await solveAccountingProblemWithAI({
      problemText,
      solverMode,
      language,
      retrievedChunks,
    });

    // Independent journal entry balance verification
    const totalDebit = solution.journalEntries.reduce((s, e) => s + (Number(e.debit) || 0), 0);
    const totalCredit = solution.journalEntries.reduce((s, e) => s + (Number(e.credit) || 0), 0);
    const journalBalanced =
      solution.journalEntries.length === 0 || Math.abs(totalDebit - totalCredit) < 0.01;

    if (isMongoConfigured()) {
      await connectDB();
      await AIConversation.create({
        userId: session.userId,
        title: `[${solverMode}] ${problemText.slice(0, 56)}`,
        kind: 'problem_solver',
        solverMode,
        language,
        sourceMode: materialId ? 'my_materials' : 'combined',
        subjectSlug,
        messages: [
          { role: 'user', content: problemText, createdAt: new Date() },
          { role: 'assistant', content: solution.finalAnswer, citations: solution.citations, tokensUsed, createdAt: new Date() },
        ],
        totalTokensUsed: tokensUsed,
      });

      await awardXPAndLogSession({
        userId: session.userId,
        subjectSlug,
        activityType: 'solver',
        topicTitle: solverMode,
        durationMinutes: 10,
        xpEarned: 25,
      });
    }

    return NextResponse.json({
      solution,
      tokensUsed,
      verificationCheck: {
        journalBalanced,
        totalDebit: Math.round(totalDebit * 100) / 100,
        totalCredit: Math.round(totalCredit * 100) / 100,
      },
    });
  } catch (error) {
    if (error instanceof AIConfigError) {
      return NextResponse.json({ error: error.message, code: error.code, aiConfigured: false }, { status: 503 });
    }
    return handleApiError(error);
  }
}
