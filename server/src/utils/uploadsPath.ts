import path from 'path';
import os from 'os';

// Vercel's serverless filesystem is read-only except /tmp, and /tmp does not
// persist between invocations. Local dev keeps writing to server/uploads.
export const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '../../uploads');
