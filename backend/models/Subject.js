import mongoose from 'mongoose';

// Units are EMBEDDED inside the subject (they always belong to one subject).
const unitSchema = new mongoose.Schema({ id: String, title: String, topics: [String] }, { _id: false });

const subjectSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true }, // used in the URL, e.g. /subjects/dsa
  name: { type: String, required: true },
  short: { type: String, required: true },
  icon: { type: String, required: true },
  description: String,
  units: [unitSchema],
}, { toJSON: { virtuals: true } });

export default mongoose.model('Subject', subjectSchema);
