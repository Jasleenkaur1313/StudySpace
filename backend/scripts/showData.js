// Run:  npm run show-data
// Prints everything saved in MongoDB, collection by collection.
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import Upload from '../models/Upload.js';
import Task from '../models/Task.js';
import Session from '../models/Session.js';
import Chat from '../models/Chat.js';

await mongoose.connect(process.env.MONGO_URI);
const show = async (title, query) => {
  const rows = await query;
  console.log(`\n===== ${title} (${rows.length}) =====`);
  rows.forEach((r) => console.log(r));
};
await show('USERS (password is hashed)', User.find().select('name email password saved').lean());
await show('SUBJECTS', Subject.find().select('slug name short').lean());
await show('RESOURCES', Resource.find().populate('subject', 'short').select('title type subject').lean());
await show('UPLOADS', Upload.find().select('title fileName status user subject').lean());
await show('TASKS', Task.find().lean());
await show('PRACTICE SESSIONS', Session.find().select('sourceTitle mode correct total user').lean());
await show('CHATS', Chat.find().lean());
await mongoose.disconnect();
