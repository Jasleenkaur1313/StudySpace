import mongoose from 'mongoose';

const uploadSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who owns this upload
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null }, // one of the app's subjects...
  customSubject: { type: String, trim: true, maxlength: [40, 'Subject name is too long (max 40).'], default: '' }, // ...or the student's own subject name
  unit: { type: String, default: '' },
  title: { type: String, required: [true, 'Give this resource a title.'], trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 500 },
  link: { type: String, default: '' },
  fileName: { type: String, required: true },   // original name, e.g. notes.pdf
  storedName: { type: String, required: true }, // name saved on the server disk
  fileType: String,
  size: Number,
  status: { type: String, enum: ['ready', 'no-text', 'unsupported', 'error'], default: 'ready' },
  pages: Number,
  text: { type: String, default: '' },          // text read from the file (used for practice + chatbot)
  message: String,
  date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
}, { timestamps: true, toJSON: { virtuals: true } });

// Middleware: runs before saving. An upload must have a subject OR a custom subject.
uploadSchema.pre('validate', function (next) {
  if (!this.subject && !this.customSubject) this.invalidate('subject', 'Choose a subject or write your own.');
  next();
});

// Virtuals: not stored in MongoDB, calculated when needed. They give one subject name to show on screen.
uploadSchema.virtual('subjectName').get(function () { return this.customSubject || this.subject?.name || ''; });
uploadSchema.virtual('subjectShort').get(function () { return this.customSubject || this.subject?.short || ''; });
uploadSchema.virtual('fileUrl').get(function () { return '/uploads/' + this.storedName; });

uploadSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Upload', uploadSchema);
