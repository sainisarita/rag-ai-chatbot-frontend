import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PineconeStore } from "@langchain/pinecone";
import { pineconeIndex, embeddings } from '../config/database.js';

export class DocumentService {
  static async loadAndSplitDocs(pdfPath = './SaritaResume.pdf') {
    try {
      const loader = new PDFLoader(pdfPath);
      const docs = await loader.load();
      
      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
      });
      
      const splitDocs = await splitter.splitDocuments(docs);
      return splitDocs;
    } catch (error) {
      throw new Error(`Error loading documents: ${error.message}`);
    }
  }

  static async storeInPinecone(docs) {
    try {
      await PineconeStore.fromDocuments(docs, embeddings, {
        pineconeIndex,
        maxConcurrency: 5,
      });
      return true;
    } catch (error) {
      throw new Error(`Error storing documents: ${error.message}`);
    }
  }

  static async createRetriever() {
    try {
      const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex,
      });

      return vectorStore.asRetriever({
        k: 3,
      });
    } catch (error) {
      throw new Error(`Error creating retriever: ${error.message}`);
    }
  }
} 