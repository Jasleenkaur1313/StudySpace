import Chat from '../models/Chat.js';
import Upload from '../models/Upload.js';
import AppError from '../utils/AppError.js';
import { askAI } from '../utils/ai.js';

// Recent chats (without the messages), newest first.
export const list = async (req, res) => res.json(await Chat.find({ user: req.userId }).select('title updatedAt').sort({ updatedAt: -1 }));

// One chat with all its messages.
export async function one(req, res) {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.userId });
  if (!chat) throw new AppError(404, 'Chat not found.');
  res.json(chat);
}

// Student sends a question -> AI answers -> both are saved. No chatId = start a new chat.
export async function send(req, res) {
  const { text, uploadId, chatId } = req.body;
  if (typeof text !== 'string' || !text.trim()) throw new AppError(400, 'Type a question first.');

  let chat = null;
  if (chatId) {
    chat = await Chat.findOne({ _id: chatId, user: req.userId });
    if (!chat) throw new AppError(404, 'Chat not found.');
  } else {
    chat = new Chat({ user: req.userId, title: text.trim().slice(0, 40) }); // the first question becomes the title
  }
  const upload = uploadId ? await Upload.findOne({ _id: uploadId, user: req.userId }) : null;
  const past = chat.messages.slice(-12).map((m) => ({ role: m.role, text: m.text }));

  const reply = await askAI([...past, { role: 'user', text }], upload);
  chat.messages.push({ role: 'user', text }, { role: 'model', text: reply });
  await chat.save();
  res.json({ reply, chat: { id: chat.id, title: chat.title, updatedAt: chat.updatedAt } });
}

export async function remove(req, res) {
  if (!(await Chat.findOneAndDelete({ _id: req.params.id, user: req.userId }))) throw new AppError(404, 'Chat not found.');
  res.json({ message: 'Chat deleted.' });
}
