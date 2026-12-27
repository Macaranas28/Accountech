import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISubjectFormula {
  name: string;
  formula: string;
  explanation: string;
}

export interface ISubjectReference {
  title: string;
  standardCode: string;
  effectiveDate: string;
  jurisdiction: 'PH' | 'IFRS' | 'PH-BIR';
  note?: string;
}

export interface ISubject extends Document {
  _id: Types.ObjectId;
  code: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: 'FAR' | 'AFAR' | 'MAS' | 'AUD' | 'TAX' | 'RFBT' | 'AIS' | 'CORE';
  description: string;
  icon: string;
  accentColor: string;
  order: number;
  cpaleWeight?: string;
  standards: string[];
  references: ISubjectReference[];
  formulas: ISubjectFormula[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['FAR', 'AFAR', 'MAS', 'AUD', 'TAX', 'RFBT', 'AIS', 'CORE'],
      default: 'CORE',
      index: true,
    },
    description: { type: String, required: true },
    icon: { type: String, default: 'BookOpen' },
    accentColor: { type: String, default: '#EAB308' },
    order: { type: Number, default: 1, index: true },
    cpaleWeight: { type: String },
    standards: [{ type: String }],
    references: [
      {
        title: { type: String, required: true },
        standardCode: { type: String, required: true },
        effectiveDate: { type: String, required: true },
        jurisdiction: { type: String, enum: ['PH', 'IFRS', 'PH-BIR'], default: 'PH' },
        note: { type: String },
      },
    ],
    formulas: [
      {
        name: { type: String, required: true },
        formula: { type: String, required: true },
        explanation: { type: String, required: true },
      },
    ],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export interface ITopicExample {
  title: string;
  scenario: string;
  steps: string[];
  answer: string;
}

export interface ITopic extends Document {
  _id: Types.ObjectId;
  subjectId: Types.ObjectId;
  subjectSlug: string;
  chapterNumber: number;
  chapterTitle: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  definitions: Array<{ term: string; definition: string }>;
  concepts: string[];
  formulas: Array<{ name: string; expression: string; note: string }>;
  examples: ITopicExample[];
  practiceProblems: Array<{ prompt: string; hint: string; solution: string }>;
  reviewQuestions: string[];
  references: Array<{ code: string; title: string; effectiveDate: string }>;
  estimatedMinutes: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TopicSchema = new Schema<ITopic>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    chapterNumber: { type: Number, required: true },
    chapterTitle: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    definitions: [{ term: String, definition: String }],
    concepts: [{ type: String }],
    formulas: [{ name: String, expression: String, note: String }],
    examples: [{ title: String, scenario: String, steps: [String], answer: String }],
    practiceProblems: [{ prompt: String, hint: String, solution: String }],
    reviewQuestions: [{ type: String }],
    references: [{ code: String, title: String, effectiveDate: String }],
    estimatedMinutes: { type: Number, default: 30 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);
TopicSchema.index({ subjectSlug: 1, slug: 1 }, { unique: true });

export interface ITutorial extends Document {
  _id: Types.ObjectId;
  subjectId: Types.ObjectId;
  subjectSlug: string;
  topicId?: Types.ObjectId;
  slug: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes: number;
  objectives: string[];
  introduction: string;
  explanation: string[];
  keyTerminology: Array<{ term: string; meaning: string }>;
  formulas: Array<{ name: string; formula: string; variables: string }>;
  workedExamples: Array<{
    title: string;
    problem: string;
    steps: string[];
    journalEntries?: Array<{ account: string; debit?: number; credit?: number }>;
    finalAnswer: string;
  }>;
  commonMistakes: string[];
  practiceExercises: Array<{ question: string; hint: string; answer: string }>;
  knowledgeCheck: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  summary: string[];
  references: Array<{ code: string; title: string; effectiveDate: string }>;
  completedBy: Types.ObjectId[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TutorialSchema = new Schema<ITutorial>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    estimatedMinutes: { type: Number, default: 25 },
    objectives: [{ type: String }],
    introduction: { type: String, required: true },
    explanation: [{ type: String }],
    keyTerminology: [{ term: String, meaning: String }],
    formulas: [{ name: String, formula: String, variables: String }],
    workedExamples: [
      {
        title: String,
        problem: String,
        steps: [String],
        journalEntries: [{ account: String, debit: Number, credit: Number }],
        finalAnswer: String,
      },
    ],
    commonMistakes: [{ type: String }],
    practiceExercises: [{ question: String, hint: String, answer: String }],
    knowledgeCheck: [
      {
        question: String,
        options: [String],
        correctIndex: Number,
        explanation: String,
      },
    ],
    summary: [{ type: String }],
    references: [{ code: String, title: String, effectiveDate: String }],
    completedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Subject: Model<ISubject> = mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema);
export const Topic: Model<ITopic> = mongoose.models.Topic || mongoose.model<ITopic>('Topic', TopicSchema);
export const Tutorial: Model<ITutorial> = mongoose.models.Tutorial || mongoose.model<ITutorial>('Tutorial', TutorialSchema);
