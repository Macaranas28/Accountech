import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IFlashcard extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  subjectSlug: string;
  topicTitle: string;
  front: string;
  back: string;
  hint?: string;
  source: 'built_in' | 'ai_generated' | 'material' | 'quiz_mistake' | 'manual';
  // SM-2 Spaced Repetition state
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: Date;
  lastRating?: 'easy' | 'medium' | 'difficult';
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const FlashcardSchema = new Schema<IFlashcard>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    topicTitle: { type: String, required: true, trim: true },
    front: { type: String, required: true },
    back: { type: String, required: true },
    hint: { type: String },
    source: {
      type: String,
      enum: ['built_in', 'ai_generated', 'material', 'quiz_mistake', 'manual'],
      default: 'manual',
    },
    easeFactor: { type: Number, default: 2.5, min: 1.3 },
    intervalDays: { type: Number, default: 0, min: 0 },
    repetitions: { type: Number, default: 0, min: 0 },
    nextReviewAt: { type: Date, default: Date.now, index: true },
    lastRating: { type: String, enum: ['easy', 'medium', 'difficult'] },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
FlashcardSchema.index({ userId: 1, nextReviewAt: 1 });

export interface IStudyTask {
  _id?: Types.ObjectId;
  title: string;
  subjectSlug: string;
  topicTitle: string;
  scheduledDate: Date;
  durationMinutes: number;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  reminderEnabled: boolean;
  notes?: string;
}

export interface IStudyPlan extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  goal: string;
  examDate?: Date;
  subjects: string[];
  dailyAvailableMinutes: number;
  tasks: IStudyTask[];
  generatedByAI: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    goal: { type: String, required: true, trim: true },
    examDate: { type: Date },
    subjects: [{ type: String }],
    dailyAvailableMinutes: { type: Number, default: 90, min: 15, max: 720 },
    tasks: [
      {
        title: { type: String, required: true },
        subjectSlug: { type: String, required: true },
        topicTitle: { type: String, required: true },
        scheduledDate: { type: Date, required: true },
        durationMinutes: { type: Number, default: 45 },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        completed: { type: Boolean, default: false },
        reminderEnabled: { type: Boolean, default: true },
        notes: { type: String },
      },
    ],
    generatedByAI: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export interface IStudySession extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  subjectSlug: string;
  activityType: 'tutorial' | 'quiz' | 'mock_exam' | 'tutor' | 'solver' | 'flashcards' | 'workspace' | 'reading';
  topicTitle?: string;
  durationMinutes: number;
  xpEarned: number;
  notes?: string;
  startedAt: Date;
  createdAt: Date;
}

const StudySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, default: 'general', index: true },
    activityType: {
      type: String,
      enum: ['tutorial', 'quiz', 'mock_exam', 'tutor', 'solver', 'flashcards', 'workspace', 'reading'],
      required: true,
    },
    topicTitle: { type: String },
    durationMinutes: { type: Number, required: true, min: 1, max: 720 },
    xpEarned: { type: Number, default: 10 },
    notes: { type: String },
    startedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
StudySessionSchema.index({ userId: 1, startedAt: -1 });

export interface IPerformanceRecord extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  subjectSlug: string;
  topicSlug: string;
  topicTitle: string;
  correctCount: number;
  attemptCount: number;
  masteryScore: number;
  lastScore: number;
  lastAssessedAt: Date;
  updatedAt: Date;
}

const PerformanceRecordSchema = new Schema<IPerformanceRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    topicSlug: { type: String, required: true },
    topicTitle: { type: String, required: true },
    correctCount: { type: Number, default: 0 },
    attemptCount: { type: Number, default: 0 },
    masteryScore: { type: Number, default: 0, min: 0, max: 100 },
    lastScore: { type: Number, default: 0, min: 0, max: 100 },
    lastAssessedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
PerformanceRecordSchema.index({ userId: 1, subjectSlug: 1, topicSlug: 1 }, { unique: true });

export interface IAchievement extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  code: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  earnedAt: Date;
}

const AchievementSchema = new Schema<IAchievement>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  code: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: 'Award' },
  xpBonus: { type: Number, default: 50 },
  earnedAt: { type: Date, default: Date.now },
});
AchievementSchema.index({ userId: 1, code: 1 }, { unique: true });

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: 'info' | 'reminder' | 'achievement' | 'coach' | 'system';
  href?: string;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'reminder', 'achievement', 'coach', 'system'], default: 'info' },
    href: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export interface IAuditLog extends Document {
  _id: Types.ObjectId;
  actorId?: Types.ObjectId;
  actorEmail?: string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    actorEmail: { type: String },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true },
    resourceId: { type: String },
    metadata: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
AuditLogSchema.index({ createdAt: -1 });

export const Flashcard: Model<IFlashcard> =
  mongoose.models.Flashcard || mongoose.model<IFlashcard>('Flashcard', FlashcardSchema);
export const StudyPlan: Model<IStudyPlan> =
  mongoose.models.StudyPlan || mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema);
export const StudySession: Model<IStudySession> =
  mongoose.models.StudySession || mongoose.model<IStudySession>('StudySession', StudySessionSchema);
export const PerformanceRecord: Model<IPerformanceRecord> =
  mongoose.models.PerformanceRecord || mongoose.model<IPerformanceRecord>('PerformanceRecord', PerformanceRecordSchema);
export const Achievement: Model<IAchievement> =
  mongoose.models.Achievement || mongoose.model<IAchievement>('Achievement', AchievementSchema);
export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
