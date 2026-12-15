import 'dotenv/config';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import dataRoutes from './routes/dataRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import Chat from './models/Chat.js';
import { seedIfEmpty } from './seed/seedData.js';

fs.mkdirSync('uploads', { recursive: true });

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true })); // lets the React app talk to this server (with cookies)
app.use(express.json({ limit: '5mb' }));  // lets us read JSON sent by the React app
app.use(cookieParser());                  // lets us read the JWT cookie
app.use('/uploads', express.static('uploads'));
app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);
app.use(errorHandler);

await mongoose.connect(process.env.MONGO_URI);
console.log('MongoDB connected');
await seedIfEmpty();
await Chat.syncIndexes(); 
app.listen(process.env.PORT, () => console.log(`Server running on http://localhost:${process.env.PORT}`));
