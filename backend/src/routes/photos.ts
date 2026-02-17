import { Router } from 'express';
import * as photoController from '../controllers/photoController';
import { authenticate } from '../middleware/auth';
import { uploadSingle, handleUploadError } from '../middleware/upload';

const router = Router();

// All photo routes require authentication
router.use(authenticate);

// Upload a photo
router.post('/upload', uploadSingle, handleUploadError, photoController.uploadPhoto);

// Get all user photos
router.get('/', photoController.getPhotos);

// Delete a photo
router.delete('/:photoId', photoController.deletePhoto);

// Set photo as primary
router.put('/:photoId/primary', photoController.setPrimaryPhoto);

// Reorder photos
router.put('/reorder', photoController.reorderPhotos);

export default router;
