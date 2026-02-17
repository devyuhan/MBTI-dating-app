import { Request, Response } from 'express';
import Photo from '../models/Photo';
import { deleteImage } from '../config/cloudinary';

const MAX_PHOTOS = 6;

interface PhotoOrder {
  id: string;
  order_index: number;
}

interface ReorderBody {
  photoOrders: PhotoOrder[];
}

interface MulterFile {
  filename: string;
  path: string;
}

/**
 * Upload a photo
 */
export const uploadPhoto = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const file = req.file as MulterFile | undefined;
    if (!file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    // Check if user already has max photos
    const photoCount = await Photo.countUserPhotos(userId);
    if (photoCount >= MAX_PHOTOS) {
      // Delete the uploaded file from Cloudinary
      await deleteImage(file.filename);
      res.status(400).json({ error: `Maximum ${MAX_PHOTOS} photos allowed` });
      return;
    }

    // Check if this is the first photo (should be primary)
    const isPrimary = photoCount === 0;

    // Save photo to database
    const photo = await Photo.create({
      user_id: userId,
      url: file.path,
      public_id: file.filename,
      order_index: photoCount,
      is_primary: isPrimary
    });

    res.status(201).json({
      message: 'Photo uploaded successfully',
      photo
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

/**
 * Get all user photos
 */
export const getPhotos = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const photos = await Photo.getUserPhotos(userId);

    res.json({ photos });
  } catch (error) {
    console.error('Get photos error:', error);
    res.status(500).json({ error: 'Failed to get photos' });
  }
};

/**
 * Delete a photo
 */
export const deletePhoto = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { photoId } = req.params as { photoId: string };

    // Check if photo belongs to user
    const belongsToUser = await Photo.belongsToUser(photoId, userId);
    if (!belongsToUser) {
      res.status(403).json({ error: 'Photo does not belong to you' });
      return;
    }

    // Get photo info
    const photo = await Photo.findById(photoId);
    if (!photo) {
      res.status(404).json({ error: 'Photo not found' });
      return;
    }

    // Delete from Cloudinary
    if (photo.public_id) {
      await deleteImage(photo.public_id);
    }

    // Delete from database
    await Photo.delete(photoId);

    // If this was the primary photo, set another as primary
    if (photo.is_primary) {
      const remainingPhotos = await Photo.getUserPhotos(userId);
      if (remainingPhotos.length > 0) {
        await Photo.setPrimary(userId, remainingPhotos[0].id);
      }
    }

    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
};

/**
 * Set photo as primary
 */
export const setPrimaryPhoto = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { photoId } = req.params as { photoId: string };

    // Check if photo belongs to user
    const belongsToUser = await Photo.belongsToUser(photoId, userId);
    if (!belongsToUser) {
      res.status(403).json({ error: 'Photo does not belong to you' });
      return;
    }

    const photo = await Photo.setPrimary(userId, photoId);

    if (!photo) {
      res.status(404).json({ error: 'Photo not found' });
      return;
    }

    res.json({
      message: 'Primary photo updated successfully',
      photo
    });
  } catch (error) {
    console.error('Set primary photo error:', error);
    res.status(500).json({ error: 'Failed to set primary photo' });
  }
};

/**
 * Reorder photos
 */
export const reorderPhotos = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { photoOrders } = req.body as ReorderBody;

    // Validate input
    if (!Array.isArray(photoOrders)) {
      res.status(400).json({ error: 'photoOrders must be an array' });
      return;
    }

    // Validate each order object
    for (const order of photoOrders) {
      if (!order.id || typeof order.order_index !== 'number') {
        res.status(400).json({ error: 'Invalid photo order format' });
        return;
      }

      // Check if photo belongs to user
      const belongsToUser = await Photo.belongsToUser(order.id, userId);
      if (!belongsToUser) {
        res.status(403).json({ error: 'One or more photos do not belong to you' });
        return;
      }
    }

    const photos = await Photo.reorder(userId, photoOrders);

    res.json({
      message: 'Photos reordered successfully',
      photos
    });
  } catch (error) {
    console.error('Reorder photos error:', error);
    res.status(500).json({ error: 'Failed to reorder photos' });
  }
};
