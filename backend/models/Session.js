import mongoose from 'mongoose';

// One answered question, EMBEDDED inside the session.
const answerSchema = new mongoose.Schema({
  term: String, prompt: String, explanation: String, correct: Boolean, user: String,
  q: mongoose.Schema.Types.Mixed, // the full question, so "retry incorrect" works
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  upload: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', default: null }, // set when practiced from a library resource
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  customSubject: { type: String, default: '' }, // the student's own subject name (copied from the upload)
  sourceTitle: String,
  mode: { type: String, enum: ['quiz', 'flash', 'tf', 'fill', 'short', 'quick'], required: true },
  date: String,
  total: { type: Number, required: true, min: 1 },
  correct: {
    type: Number, required: true, min: 0,
    validate: { validator(v) { return v <= this.total; }, message: 'Correct answers cannot be more than total.' }, // custom validation
  },
  seconds: { type: Number, default: 0 },
  topics: [String],
  answers: [answerSchema],
  label: String,
  config: { count: Number, difficulty: String, time: Number },
}, { timestamps: true, toJSON: { virtuals: true } });

sessionSchema.virtual('subjectName').get(function () { return this.customSubject || this.subject?.name || ''; });
sessionSchema.virtual('subjectShort').get(function () { return this.customSubject || this.subject?.short || ''; });

export default mongoose.model('Session', sessionSchema);
