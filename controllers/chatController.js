import { ChatService } from '../services/chatService.js';
import Chat from '../models/Chat.js';
import ChatSession from '../models/ChatSession.js';

export class ChatController {
  static async chatMessage(req, res) {
    try {
      const { message, sessionId } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }
      
      const { retriever } = req.app.locals;
      if (!retriever) {
        return res.status(503).json({ error: 'Retriever not initialized. Please try again in a moment.' });
      }

      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Create new session if sessionId not provided
      let session;
      if (!sessionId) {
        session = new ChatSession({
          user: userId,
          title: message.slice(0, 30) + '...',
          lastMessage: message
        });
        await session.save();
      } else {
        session = await ChatSession.findOne({ _id: sessionId, user: userId });
        if (!session) {
          return res.status(404).json({ error: 'Session not found' });
        }
        session.lastMessage = message;
        await session.save();
      }

      console.log('Received chat request:', message);
      
      // Save user message to DB
      await Chat.create({ 
        user: userId, 
        session: session._id, 
        message, 
        isUser: true 
      });

      const result = await ChatService.processChatMessage(retriever, message);
      console.log('Generated answer:', result.message);
      
      // Save bot response to DB
      await Chat.create({ 
        user: userId, 
        session: session._id, 
        message: result.message, 
        isUser: false 
      });

      res.json({ ...result, sessionId: session._id });
    } catch (error) {
      console.error('Error in chat endpoint:', error);
      res.status(500).json({ error: 'Internal server error', message: 'Failed to generate response' });
    }
  }

  static async getSessions(req, res) {
    try {
      const userId = req.user.id;
      const sessions = await ChatSession.find({ user: userId })
        .sort({ updatedAt: -1 })
        .select('title lastMessage createdAt updatedAt');
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch sessions' });
    }
  }

  static async getSessionMessages(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      
      // Verify session belongs to user
      const session = await ChatSession.findOne({ _id: sessionId, user: userId });
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const messages = await Chat.find({ session: sessionId, user: userId })
        .sort({ createdAt: 1 })
        .select('message isUser createdAt');
      
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  }

  static async createSession(req, res) {
    try {
      const userId = req.user.id;
      const session = new ChatSession({
        user: userId,
        title: 'New Chat',
        lastMessage: ''
      });
      await session.save();
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create session' });
    }
  }

  static async deleteSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;
      
      // Verify session belongs to user
      const session = await ChatSession.findOne({ _id: sessionId, user: userId });
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      // Delete all messages in the session
      await Chat.deleteMany({ session: sessionId, user: userId });
      
      // Delete the session
      await ChatSession.findByIdAndDelete(sessionId);
      
      res.json({ message: 'Session deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete session' });
    }
  }

  static async healthCheck(req, res) {
    try {
      const { retriever } = req.app.locals;
      
      res.json({ 
        status: 'OK', 
        message: 'Chat API is running',
        retrieverReady: retriever !== null 
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Health check failed',
        message: error.message 
      });
    }
  }
} 