import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IUploadedMaterial extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  originalFilename: string;
  storageKey: string;
  storageProvider: 'local' | 's3' | 'cloudinary';
  mimeType: string;
  fileExtension: 'pdf' | 'docx' | 'pptx' | 'txt' | 'jpg' | 'jpeg' | 'png';
  fileSizeBytes: number;
  subjectSlug: string;
  chapter?: string;
  topic?: string;
  semester?: string;
  folder: string;
  tags: string[];
  status: 'uploaded' | 'processing' | 'ready' | 'ocr_pending' | 'failed';
  processingError?: string;
  extractedText: string;
  summary?: string;
  pageCount: number;
  chunkCount: number;
  embeddingsGenerated: boolean;
  ocrUsed: boolean;
  isFlagged: boolean;
  moderationNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UploadedMaterialSchema = new Schema<IUploadedMaterial>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    originalFilename: { type: String, required: true, trim: true },
    storageKey: { type: String, required: true },
    storageProvider: { type: String, enum: ['local', 's3', 'cloudinary'], default: 'local' },
    mimeType: { type: String, required: true },
    fileExtension: {
      type: String,
      enum: ['pdf', 'docx', 'pptx', 'txt', 'jpg', 'jpeg', 'png'],
      required: true,
    },
    fileSizeBytes: { type: Number, required: true, min: 1 },
    subjectSlug: { type: String, default: 'general', index: true },
    chapter: { type: String, trim: true },
    topic: { type: String, trim: true },
    semester: { type: String, trim: true, default: '1st Sem 2026-2027' },
    folder: { type: String, trim: true, default: 'Uncategorized' },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'ready', 'ocr_pending', 'failed'],
      default: 'uploaded',
      index: true,
    },
    processingError: { type: String },
    extractedText: { type: String, default: '' },
    summary: { type: String },
    pageCount: { type: Number, default: 1 },
    chunkCount: { type: Number, default: 0 },
    embeddingsGenerated: { type: Boolean, default: false },
    ocrUsed: { type: Boolean, default: false },
    isFlagged: { type: Boolean, default: false },
    moderationNote: { type: String },
  },
  { timestamps: true }
);
UploadedMaterialSchema.index({ userId: 1, subjectSlug: 1, createdAt: -1 });

export interface IDocumentChunk extends Document {
  _id: Types.ObjectId;
  materialId: Types.ObjectId;
  userId: Types.ObjectId;
  subjectSlug: string;
  chunkIndex: number;
  pageNumber: number;
  content: string;
  tokenEstimate: number;
  embedding: number[];
  keywords: string[];
  createdAt: Date;
}

const DocumentChunkSchema = new Schema<IDocumentChunk>(
  {
    materialId: { type: Schema.Types.ObjectId, ref: 'UploadedMaterial', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, default: 'general', index: true },
    chunkIndex: { type: Number, required: true },
    pageNumber: { type: Number, default: 1 },
    content: { type: String, required: true },
    tokenEstimate: { type: Number, default: 0 },
    embedding: { type: [Number], default: [] },
    keywords: [{ type: String }],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
DocumentChunkSchema.index({ userId: 1, materialId: 1, chunkIndex: 1 }, { unique: true });

export interface IAICitation {
  label: string;
  pageNumber?: number;
  materialId?: string;
  excerpt?: string;
  sourceType: 'built_in' | 'uploaded';
}

export interface IAIMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: IAICitation[];
  mode?: string;
  tokensUsed?: number;
  createdAt: Date;
}

export interface IAIConversation extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  kind: 'tutor' | 'problem_solver' | 'tutorial_helper';
  tutorMode: 'beginner' | 'intermediate' | 'advanced' | 'exam_prep' | 'step_by_step';
  solverMode?: string;
  language: 'en' | 'fil' | 'bilingual';
  sourceMode: 'built_in' | 'my_materials' | 'combined';
  subjectSlug?: string;
  materialIds: Types.ObjectId[];
  messages: IAIMessage[];
  totalTokensUsed: number;
  createdAt: Date;
  updatedAt: Date;
}

const AIConversationSchema = new Schema<IAIConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    kind: { type: String, enum: ['tutor', 'problem_solver', 'tutorial_helper'], default: 'tutor' },
    tutorMode: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'exam_prep', 'step_by_step'],
      default: 'intermediate',
    },
    solverMode: { type: String },
    language: { type: String, enum: ['en', 'fil', 'bilingual'], default: 'bilingual' },
    sourceMode: { type: String, enum: ['built_in', 'my_materials', 'combined'], default: 'combined' },
    subjectSlug: { type: String, index: true },
    materialIds: [{ type: Schema.Types.ObjectId, ref: 'UploadedMaterial' }],
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        citations: [
          {
            label: String,
            pageNumber: Number,
            materialId: String,
            excerpt: String,
            sourceType: { type: String, enum: ['built_in', 'uploaded'] },
          },
        ],
        mode: String,
        tokensUsed: Number,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    totalTokensUsed: { type: Number, default: 0 },
  },
  { timestamps: true }
);
AIConversationSchema.index({ userId: 1, updatedAt: -1 });

export const UploadedMaterial: Model<IUploadedMaterial> =
  mongoose.models.UploadedMaterial || mongoose.model<IUploadedMaterial>('UploadedMaterial', UploadedMaterialSchema);
export const DocumentChunk: Model<IDocumentChunk> =
  mongoose.models.DocumentChunk || mongoose.model<IDocumentChunk>('DocumentChunk', DocumentChunkSchema);
export const AIConversation: Model<IAIConversation> =
  mongoose.models.AIConversation || mongoose.model<IAIConversation>('AIConversation', AIConversationSchema);
