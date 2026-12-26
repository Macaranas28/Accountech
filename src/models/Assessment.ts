import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type QuestionFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'identification'
  | 'problem_solving'
  | 'situational'
  | 'computational';

export interface IQuestion extends Document {
  _id: Types.ObjectId;
  subjectSlug: string;
  topicSlug: string;
  topicTitle: string;
  format: QuestionFormat;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  solutionSteps?: string[];
  referenceCode?: string;
  effectiveDate?: string;
  source: 'verified_bank' | 'ai_generated' | 'material_generated';
  ownerId?: Types.ObjectId;
  isPublic: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    subjectSlug: { type: String, required: true, index: true },
    topicSlug: { type: String, required: true, index: true },
    topicTitle: { type: String, required: true },
    format: {
      type: String,
      enum: ['multiple_choice', 'true_false', 'identification', 'problem_solving', 'situational', 'computational'],
      default: 'multiple_choice',
      index: true,
    },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    prompt: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: String, required: true },
    explanation: { type: String, required: true },
    solutionSteps: [{ type: String }],
    referenceCode: { type: String },
    effectiveDate: { type: String },
    source: {
      type: String,
      enum: ['verified_bank', 'ai_generated', 'material_generated'],
      default: 'verified_bank',
      index: true,
    },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    isPublic: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export interface IQuizItem {
  questionId?: Types.ObjectId;
  prompt: string;
  format: QuestionFormat;
  difficulty: 'easy' | 'medium' | 'hard';
  subjectSlug: string;
  topicSlug: string;
  topicTitle: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  solutionSteps?: string[];
  referenceCode?: string;
}

export interface IQuiz extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  kind: 'quiz' | 'mock_exam';
  preset:
    | 'quick_review'
    | 'chapter_quiz'
    | 'comprehensive_exam'
    | 'difficult_problems'
    | 'final_exam'
    | 'mock_board'
    | 'weak_topics'
    | 'custom';
  subjectSlugs: string[];
  topicSlugs: string[];
  sourceMode: 'built_in' | 'my_materials' | 'combined';
  materialIds: Types.ObjectId[];
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  durationSeconds: number;
  questions: IQuizItem[];
  disclaimer: string;
  isAIGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const QuizSchema = new Schema<IQuiz>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    kind: { type: String, enum: ['quiz', 'mock_exam'], default: 'quiz', index: true },
    preset: {
      type: String,
      enum: [
        'quick_review',
        'chapter_quiz',
        'comprehensive_exam',
        'difficult_problems',
        'final_exam',
        'mock_board',
        'weak_topics',
        'custom',
      ],
      default: 'custom',
    },
    subjectSlugs: [{ type: String }],
    topicSlugs: [{ type: String }],
    sourceMode: { type: String, enum: ['built_in', 'my_materials', 'combined'], default: 'built_in' },
    materialIds: [{ type: Schema.Types.ObjectId, ref: 'UploadedMaterial' }],
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'mixed'], default: 'mixed' },
    durationSeconds: { type: Number, required: true, min: 60 },
    questions: [
      {
        questionId: { type: Schema.Types.ObjectId, ref: 'Question' },
        prompt: { type: String, required: true },
        format: {
          type: String,
          enum: ['multiple_choice', 'true_false', 'identification', 'problem_solving', 'situational', 'computational'],
          required: true,
        },
        difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
        subjectSlug: { type: String, required: true },
        topicSlug: { type: String, required: true },
        topicTitle: { type: String, required: true },
        options: [{ type: String }],
        correctAnswer: { type: String, required: true },
        explanation: { type: String, required: true },
        solutionSteps: [{ type: String }],
        referenceCode: { type: String },
      },
    ],
    disclaimer: {
      type: String,
      default:
        'Practice questions are for educational review only and are NOT official PRC/BOA CPA Licensure Examination questions.',
    },
    isAIGenerated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IQuizAttempt extends Document {
  _id: Types.ObjectId;
  quizId: Types.ObjectId;
  userId: Types.ObjectId;
  kind: 'quiz' | 'mock_exam';
  answers: Array<{
    questionIndex: number;
    selectedAnswer: string;
    isCorrect?: boolean;
    flagged?: boolean;
  }>;
  status: 'in_progress' | 'submitted' | 'expired';
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  topicBreakdown: Array<{
    subjectSlug: string;
    topicSlug: string;
    topicTitle: string;
    correct: number;
    total: number;
    percentage: number;
  }>;
  startedAt: Date;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['quiz', 'mock_exam'], default: 'quiz', index: true },
    answers: [
      {
        questionIndex: { type: Number, required: true },
        selectedAnswer: { type: String, default: '' },
        isCorrect: { type: Boolean },
        flagged: { type: Boolean, default: false },
      },
    ],
    status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress', index: true },
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, default: 0 },
    timeSpentSeconds: { type: Number, default: 0 },
    topicBreakdown: [
      {
        subjectSlug: String,
        topicSlug: String,
        topicTitle: String,
        correct: Number,
        total: Number,
        percentage: Number,
      },
    ],
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);
QuizAttemptSchema.index({ userId: 1, createdAt: -1 });

export const Question: Model<IQuestion> = mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
export const Quiz: Model<IQuiz> = mongoose.models.Quiz || mongoose.model<IQuiz>('Quiz', QuizSchema);
export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
