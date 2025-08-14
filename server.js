import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chatRoutes.js';
import initializeRoutes from './routes/initializeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { DocumentService } from './services/documentService.js';
import connectDB from './config/mongoose.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize retriever on server start
async function initializeRetriever() {
  try {
    console.log('Initializing retriever...');
    const retriever = await DocumentService.createRetriever();
    app.locals.retriever = retriever;
    console.log('Retriever initialized successfully!');
  } catch (error) {
    console.error('Error initializing retriever:', error);
  }
}

// Routes
app.use('/api', chatRoutes);
app.use('/api', initializeRoutes);
app.use('/api', authRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server running on port ${PORT}`);
  
  // Initialize retriever on startup
  await initializeRetriever();
});

export default app; 