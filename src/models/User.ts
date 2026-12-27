import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  avatarUrl?: string;
  academicYear: string;
  school?: string;
  preferredLanguage: 'en' | 'fil' | 'bilingual';
  targetExamDate?: Date;
  dailyStudyMinutes: number;
  gamificationEnabled: boolean;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastStudyDate?: Date;
  weeklyGoalMinutes: number;
  isActive: boolean;
  hasCompletedOnboarding: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    avatarUrl: { type: String, trim: true },
    academicYear: { type: String, default: '3rd Year BSA', trim: true },
    school: { type: String, trim: true },
    preferredLanguage: { type: String, enum: ['en', 'fil', 'bilingual'], default: 'bilingual' },
    targetExamDate: { type: Date },
    dailyStudyMinutes: { type: Number, default: 90, min: 15, max: 720 },
    gamificationEnabled: { type: Boolean, default: true },
    xp: { type: Number, default: 0, min: 0 },
    streakDays: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },
    lastStudyDate: { type: Date },
    weeklyGoalMinutes: { type: Number, default: 420, min: 30, max: 4200 },
    isActive: { type: Boolean, default: true },
    hasCompletedOnboarding: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
