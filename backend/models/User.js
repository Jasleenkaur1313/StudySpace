import mongoose from 'mongoose';

// A "model" = the shape of one user saved in MongoDB.
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required.'], trim: true, minlength: [2, 'Name is too short.'], maxlength: 50 },
  email: { type: String, required: [true, 'Email is required.'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Email is not valid.'] },
  password: { type: String, required: true }, // this will hold the HASHED password, never the real one
  saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }], // bookmarked resources (referencing)
}, { timestamps: true });

export default mongoose.model('User', userSchema);
