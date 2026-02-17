import { Request, Response, NextFunction } from 'express';
import { upload } from '../config/cloudinary';

/**
 * Middleware for single image upload
 */
export const uploadSingle = upload.single('photo');

/**
 * Middleware for multiple image uploads (max 6)
 */
export const uploadMultiple = upload.array('photos', 6);

/**
 * Error handler for multer errors
 */
export function handleUploadError(
  err: Error & { code?: string },
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'File size too large. Maximum size is 5MB' });
      return;
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      res.status(400).json({ error: 'Too many files. Maximum is 6 photos' });
      return;
    }
    res.status(400).json({ error: err.message || 'File upload error' });
    return;
  }
  next();
}
