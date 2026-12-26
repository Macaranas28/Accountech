export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export function isAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0);
}

export function getAIConfig() {
  return {
    apiKey: process.env.OPENAI_API_KEY?.trim() ?? '',
    baseURL: process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
    visionModel: process.env.OPENAI_VISION_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
    embeddingModel: process.env.OPENAI_EMBEDDING_MODEL?.trim() || 'text-embedding-3-small',
    vectorSearchMode: (process.env.VECTOR_SEARCH_MODE?.trim() || 'cosine') as 'cosine' | 'atlas',
  };
}

export function getStorageConfig() {
  const provider = (process.env.STORAGE_PROVIDER?.trim() || 'local') as 'local' | 's3' | 'cloudinary';
  const maxSizeMB = Number(process.env.MAX_UPLOAD_SIZE_MB || '15');
  return {
    provider,
    localDir: process.env.LOCAL_STORAGE_DIR?.trim() || './storage/uploads',
    maxSizeBytes: (Number.isFinite(maxSizeMB) && maxSizeMB > 0 ? maxSizeMB : 15) * 1024 * 1024,
    maxSizeMB: Number.isFinite(maxSizeMB) && maxSizeMB > 0 ? maxSizeMB : 15,
    s3: {
      bucket: process.env.S3_BUCKET?.trim() || '',
      region: process.env.S3_REGION?.trim() || 'ap-southeast-1',
      endpoint: process.env.S3_ENDPOINT?.trim() || '',
      accessKeyId: process.env.S3_ACCESS_KEY_ID?.trim() || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY?.trim() || '',
    },
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',
      apiKey: process.env.CLOUDINARY_API_KEY?.trim() || '',
      apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || '',
    },
  };
}

export function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET environment variable must be set to a strong string (at least 32 characters).');
    }
    return new TextEncoder().encode('dev-only-accountech-ai-insecure-secret-change-me');
  }
  return new TextEncoder().encode(secret);
}

export function getRateLimitConfig() {
  return {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
    maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || '60'),
    aiMaxRequests: Number(process.env.RATE_LIMIT_AI_MAX_REQUESTS || '20'),
  };
}

export function getPublicSystemStatus() {
  const storage = getStorageConfig();
  return {
    mongoConfigured: isMongoConfigured(),
    aiConfigured: isAIConfigured(),
    aiModel: isAIConfigured() ? getAIConfig().model : null,
    embeddingModel: isAIConfigured() ? getAIConfig().embeddingModel : null,
    storageProvider: storage.provider,
    maxUploadSizeMB: storage.maxSizeMB,
  };
}
