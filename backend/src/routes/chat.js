import express from 'express';
import { ChatController } from '../controllers/chatController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, ChatController.getChats);
router.get('/:chatId', authMiddleware, ChatController.getChat);
router.post('/private', authMiddleware, ChatController.createPrivateChat);
router.post('/channel', authMiddleware, ChatController.createChannel);

export default router;
