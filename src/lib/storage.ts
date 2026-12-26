import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { getStorageConfig } from '@/lib/env';
import { AppError } from '@/lib/security';

export interface StoredFileResult {
  storageKey: string;
  provider: 'local' | 's3' | 'cloudinary';
  url?: string;
}

function resolveSafeLocalPath(storageKey: string): string {
  const cfg = getStorageConfig();
  const root = path.resolve(process.cwd(), cfg.localDir);
  const target = path.resolve(root, storageKey);
  if (!target.startsWith(root + path.sep) && target !== root) {
    throw new AppError('Invalid storage path.', 400, 'INVALID_PATH');
  }
  return target;
}

export async function savePrivateFile(
  buffer: Buffer,
  storageKey: string,
  mimeType: string
): Promise<StoredFileResult> {
  const cfg = getStorageConfig();

  if (cfg.provider === 'cloudinary' && cfg.cloudinary.cloudName && cfg.cloudinary.apiKey && cfg.cloudinary.apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `accountech/${storageKey.replace(/\.[^.]+$/, '')}`;
    const toSign = `public_id=${publicId}&timestamp=${timestamp}&type=authenticated${cfg.cloudinary.apiSecret}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const formData = new FormData();
    formData.append('file', new Blob([new Uint8Array(buffer)], { type: mimeType }), path.basename(storageKey));
    formData.append('api_key', cfg.cloudinary.apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('public_id', publicId);
    formData.append('type', 'authenticated');
    formData.append('signature', signature);

    const resourceType = mimeType.startsWith('image/') ? 'image' : 'raw';
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cfg.cloudinary.cloudName}/${resourceType}/upload`,
      { method: 'POST', body: formData }
    );
    if (!res.ok) {
      throw new AppError('Cloudinary upload failed. Verify your Cloudinary credentials.', 502, 'STORAGE_ERROR');
    }
    const json = (await res.json()) as { public_id: string; secure_url: string };
    return { storageKey: json.public_id, provider: 'cloudinary', url: json.secure_url };
  }

  // Default: secure private local disk storage served ONLY through authenticated API routes
  const filePath = resolveSafeLocalPath(storageKey);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
  return { storageKey, provider: 'local' };
}

export async function readPrivateFile(storageKey: string, provider: 'local' | 's3' | 'cloudinary' = 'local'): Promise<Buffer> {
  if (provider === 'local') {
    const filePath = resolveSafeLocalPath(storageKey);
    try {
      return await fs.readFile(filePath);
    } catch {
      throw new AppError('Stored document file not found.', 404, 'FILE_NOT_FOUND');
    }
  }
  throw new AppError(
    `Direct server retrieval for provider "${provider}" requires signed cloud credentials. Switch STORAGE_PROVIDER=local or configure the cloud download adapter.`,
    501,
    'STORAGE_PROVIDER_NOT_IMPLEMENTED'
  );
}

export async function deletePrivateFile(storageKey: string, provider: 'local' | 's3' | 'cloudinary' = 'local'): Promise<void> {
  if (provider === 'local') {
    try {
      const filePath = resolveSafeLocalPath(storageKey);
      await fs.unlink(filePath);
    } catch {
      // Ignore missing files on cleanup
    }
  }
}
