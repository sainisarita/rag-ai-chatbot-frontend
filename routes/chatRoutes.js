import express from 'express';
import { ChatController } from '../controllers/chatController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Health check endpoint
router.get('/health', ChatController.healthCheck);

// Chat endpoints
router.post('/chat', authMiddleware, ChatController.chatMessage);
router.get('/chat/sessions', authMiddleware, ChatController.getSessions);
router.get('/chat/sessions/:sessionId/messages', authMiddleware, ChatController.getSessionMessages);
router.post('/chat/sessions', authMiddleware, ChatController.createSession);
router.delete('/chat/sessions/:sessionId', authMiddleware, ChatController.deleteSession);

export default router; 