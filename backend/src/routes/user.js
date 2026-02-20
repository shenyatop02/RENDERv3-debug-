import express from 'express';
import { UserController } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/search', authMiddleware, UserController.searchUsers);
router.get('/:userId', authMiddleware, UserController.getProfile);
router.put('/avatar', authMiddleware, UserController.updateAvatar);

export default router;
