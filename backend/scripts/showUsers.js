// Run:  npm run show-users
// Prints every user in MongoDB so you can SEE the hashed password.
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

await mongoose.connect(process.env.MONGO_URI);
const users = await User.find();
console.log(users.length ? '' : 'No users yet. Sign up first.');
users.forEach((u) => console.log(`Name: ${u.name}\nEmail: ${u.email}\nHashed password: ${u.password}\n`));
await mongoose.disconnect();
