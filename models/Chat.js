import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession', required: true },
  message: { type: String, required: true },
  isUser: { type: Boolean, required: true }, // true for user message, false for bot
}, { timestamps: true });

const Chat = mongoose.model('Chat', chatSchema);

export default Chat; 