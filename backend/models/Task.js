import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: [true, 'Give the task a name.'], trim: true, maxlength: 100 },
  kind: { type: String, enum: ['Exam', 'Assignment', 'Revision'], default: 'Assignment' },
  due: { type: String, required: [true, 'Choose a due date.'], match: [/^\d{4}-\d{2}-\d{2}$/, 'Due date is not valid.'] },
  priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  done: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true } });

export default mongoose.model('Task', taskSchema);
