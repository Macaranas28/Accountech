import { connectDB } from '@/lib/db';
import { DocumentChunk, Subject, Topic, Tutorial, UploadedMaterial } from '@/models';
import { generateQueryEmbedding, rankChunksHybrid, type RetrievedChunk } from '@/lib/ai-service';
import { isMongoConfigured } from '@/lib/env';
import { SEED_SUBJECTS } from '@/data/subjects';
import { SEED_TOPICS } from '@/data/topics';

export async function retrieveKnowledgeContext(params: {
  query: string;
  userId: string;
  sourceMode: 'built_in' | 'my_materials' | 'combined';
  subjectSlug?: string;
  materialIds?: string[];
  topK?: number;
}): Promise<RetrievedChunk[]> {
  const candidates: Array<{
    label: string;
    pageNumber?: number;
    materialId?: string;
    content: string;
    embedding?: number[];
    keywords?: string[];
    sourceType: 'built_in' | 'uploaded';
  }> = [];

  const queryEmbedding = await generateQueryEmbedding(params.query);
  const mongoOk = isMongoConfigured();

  // 1. Retrieve student's uploaded material chunks (strict userId isolation)
  if ((params.sourceMode === 'my_materials' || params.sourceMode === 'combined') && mongoOk) {
    try {
      await connectDB();
      const filter: Record<string, unknown> = { userId: params.userId };
      if (params.materialIds && params.materialIds.length > 0) {
        filter.materialId = { $in: params.materialIds };
      } else if (params.subjectSlug && params.subjectSlug !== 'all' && params.subjectSlug !== 'general') {
        filter.subjectSlug = params.subjectSlug;
      }

      const chunks = await DocumentChunk.find(filter).limit(120).lean();
      const matIds = [...new Set(chunks.map((c) => String(c.materialId)))];
      const materials = await UploadedMaterial.find({ _id: { $in: matIds }, userId: params.userId })
        .select('_id title')
        .lean();
      const titleMap = new Map(materials.map((m) => [String(m._id), m.title]));

      for (const c of chunks) {
        candidates.push({
          label: titleMap.get(String(c.materialId)) || 'Uploaded Material',
          pageNumber: c.pageNumber,
          materialId: String(c.materialId),
          content: c.content,
          embedding: c.embedding,
          keywords: c.keywords,
          sourceType: 'uploaded',
        });
      }
    } catch {
      // Fall through if DB unavailable
    }
  }

  // 2. Retrieve built-in knowledge base topics & tutorials
  if (params.sourceMode === 'built_in' || params.sourceMode === 'combined') {
    let loadedFromDB = false;
    if (mongoOk) {
      try {
        await connectDB();
        const topicFilter: Record<string, unknown> = {};
        if (params.subjectSlug && params.subjectSlug !== 'all' && params.subjectSlug !== 'general') {
          topicFilter.subjectSlug = params.subjectSlug;
        }
        const [topics, tutorials, subjects] = await Promise.all([
          Topic.find(topicFilter).limit(40).lean(),
          Tutorial.find(topicFilter).limit(20).lean(),
          Subject.find(params.subjectSlug ? { slug: params.subjectSlug } : {}).limit(12).lean(),
        ]);

        for (const s of subjects) {
          const refText = s.references.map((r) => `${r.standardCode} (${r.effectiveDate}): ${r.title}`).join('; ');
          candidates.push({
            label: `Built-in Subject: ${s.title}`,
            content: `${s.title}. ${s.description}. References: ${refText}. Formulas: ${s.formulas.map((f) => `${f.name}: ${f.formula}`).join('; ')}`,
            sourceType: 'built_in',
          });
        }
        for (const t of topics) {
          candidates.push({
            label: `Built-in Topic: ${t.title}`,
            content: `${t.chapterTitle} — ${t.title}. ${t.summary} Definitions: ${t.definitions.map((d) => `${d.term}: ${d.definition}`).join('; ')}. Concepts: ${t.concepts.join(' ')}. Formulas: ${t.formulas.map((f) => `${f.name}: ${f.expression}`).join('; ')}.`,
            sourceType: 'built_in',
          });
        }
        for (const tut of tutorials) {
          candidates.push({
            label: `Tutorial: ${tut.title}`,
            content: `${tut.title}. ${tut.introduction} ${tut.explanation.join(' ')} Summary: ${tut.summary.join(' ')}`,
            sourceType: 'built_in',
          });
        }
        loadedFromDB = topics.length > 0 || subjects.length > 0;
      } catch {
        loadedFromDB = false;
      }
    }

    if (!loadedFromDB) {
      for (const s of SEED_SUBJECTS) {
        if (params.subjectSlug && params.subjectSlug !== 'all' && s.slug !== params.subjectSlug) continue;
        candidates.push({
          label: `Built-in Subject: ${s.title}`,
          content: `${s.title}. ${s.description} Standards: ${s.standards.join(', ')}.`,
          sourceType: 'built_in',
        });
      }
      for (const t of SEED_TOPICS) {
        if (params.subjectSlug && params.subjectSlug !== 'all' && t.subjectSlug !== params.subjectSlug) continue;
        candidates.push({
          label: `Built-in Topic: ${t.title}`,
          content: `${t.chapterTitle} — ${t.title}. ${t.summary} ${t.concepts.join(' ')}`,
          sourceType: 'built_in',
        });
      }
    }
  }

  return rankChunksHybrid(params.query, queryEmbedding, candidates, params.topK ?? 5);
}
