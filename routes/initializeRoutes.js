import express from 'express';
import { InitializeController } from '../controllers/initializeController.js';

const router = express.Router();

// Initialize data endpoint (for setting up Pinecone)
router.post('/initialize', InitializeController.initializeData);

// Initialize retriever endpoint
router.post('/retriever', InitializeController.initializeRetriever);

export default router; 