import { DocumentService } from '../services/documentService.js';

export class InitializeController {
  static async initializeData(req, res) {
    try {
      console.log('Initializing data...');
      
      // Step 1: Load and split documents
      const docs = await DocumentService.loadAndSplitDocs();
      console.log('Documents loaded and split');

      // Step 2: Store in Pinecone
      await DocumentService.storeInPinecone(docs);
      console.log('Documents stored in Pinecone');

      // Step 3: Create retriever
      const retriever = await DocumentService.createRetriever();
      req.app.locals.retriever = retriever;
      console.log('Retriever created and stored in app.locals');

      res.json({ 
        success: true, 
        message: 'Data initialized successfully' 
      });

    } catch (error) {
      console.error('Error initializing data:', error);
      res.status(500).json({ 
        error: 'Failed to initialize data',
        message: error.message 
      });
    }
  }

  static async initializeRetriever(req, res) {
    try {
      console.log('Initializing retriever...');
      
      const retriever = await DocumentService.createRetriever();
      req.app.locals.retriever = retriever;
      
      console.log('Retriever initialized successfully!');
      
      res.json({ 
        success: true, 
        message: 'Retriever initialized successfully' 
      });

    } catch (error) {
      console.error('Error initializing retriever:', error);
      res.status(500).json({ 
        error: 'Failed to initialize retriever',
        message: error.message 
      });
    }
  }
} 