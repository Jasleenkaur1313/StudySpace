import mongoose from 'mongoose';

// Many chats per user (like the "Recent chats" list). The messages are embedded in each chat.
const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Earlier chat', maxlength: 60 },
  messages: [{ role: { type: String, enum: ['user', 'model'] }, text: String }],
}, { timestamps: true, toJSON: { virtuals: true } });

chatSchema.index({ user: 1, updatedAt: -1 }); // fast "my recent chats"

export default mongoose.model('Chat', chatSchema);
