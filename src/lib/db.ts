import mongoose from 'mongoose';
import { isMongoConfigured } from '@/lib/env';

export class DatabaseConfigError extends Error {
  status = 503;
  code = 'DATABASE_NOT_CONFIGURED';
  constructor(message = 'MongoDB is not configured. Set MONGODB_URI in .env.local and run `npm run seed`.') {
    super(message);
    this.name = 'DatabaseConfigError';
  }
}

export class DatabaseConnectionError extends Error {
  status = 503;
  code = 'DATABASE_UNAVAILABLE';
  constructor(message = 'Unable to connect to MongoDB. Verify that MongoDB is running and MONGODB_URI is reachable.') {
    super(message);
    this.name = 'DatabaseConnectionError';
  }
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & { __mongooseCache?: MongooseCache };

const cached: MongooseCache = globalForMongoose.__mongooseCache ?? {
  conn: null,
  promise: null,
};
globalForMongoose.__mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (!isMongoConfigured()) {
    throw new DatabaseConfigError();
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI!.trim();
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .catch((err) => {
        cached.promise = null;
        throw new DatabaseConnectionError(
          `Unable to connect to MongoDB (${err instanceof Error ? err.message : 'connection error'}).`
        );
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
