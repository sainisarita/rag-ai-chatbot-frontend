import { ChatOpenAI } from "@langchain/openai";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { OPENAI_API_KEY } from '../config/database.js';

export class ChatService {
  static async generateAnswer(retriever, question) {
    try {
      const promptTemplate = ChatPromptTemplate.fromTemplate(
        `You are a helpful assistant for Sarita's portfolio. Based only on the context below, answer the question briefly and professionally. 
        Do not make up any information. If the question is not related to the context, politely redirect to ask about Sarita's experience and skills.

        Context: 
        {context}

        Question: {question}
        
        Answer:`
      );

      const model = new ChatOpenAI({
        model: "gpt-3.5-turbo",
        apiKey: OPENAI_API_KEY,
        temperature: 0.7,
      });

      const chain = promptTemplate.pipe(model).pipe(new StringOutputParser());
      const docs = await retriever.invoke(question);
      const context = docs.map(doc => doc.pageContent).join("\n");
      
      const answer = await chain.invoke({
        context,
        question,
      });
      
      return answer;
    } catch (error) {
      throw new Error(`Error generating answer: ${error.message}`);
    }
  }

  static async processChatMessage(retriever, message) {
    try {
      const answer = await this.generateAnswer(retriever, message);
      return {
        success: true,
        message: answer,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`Error processing chat message: ${error.message}`);
    }
  }
} 