import mongoose from 'mongoose';
import Subject from './Subject.js';

const resourceSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true }, // REFERENCE to a Subject
  unit: String,
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['notes', 'pdf', 'book', 'practice', 'link'], required: true },
  source: { type: String, enum: ['Verified Source', 'Syllabus Mapped', 'External Resource'], required: true },
  url: { type: String, required: true },
  added: { type: Date, default: Date.now },
  notes: { type: String, default: '', select: false }, // practice notes written by the AI the first time (saved so we don't ask again)
}, { toJSON: { virtuals: true } });

// Compound index: makes "find resources of one subject and one type" fast.
resourceSchema.index({ subject: 1, type: 1 });

// Static method: Resource.search(...) builds the query from the filters sent by the frontend.
resourceSchema.statics.search = async function ({ q, subject, type, source, sort, ids, limit }) {
  const filter = {};
  if (ids) filter._id = { $in: ids };
  if (type && type !== 'all') filter.type = type;
  if (source && source !== 'all') filter.source = source;
  if (subject && subject !== 'all') filter.subject = (await Subject.findOne({ slug: subject }))?._id ?? null;
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); // text typed by user, made safe
    const subjects = await Subject.find({ name: regex }).select('_id');
    filter.$or = [{ title: regex }, { subject: { $in: subjects.map((s) => s._id) } }];
  }
  return this.find(filter).sort(sort === 'title' ? { title: 1 } : { added: -1 }).limit(Number(limit) || 0).populate('subject', 'slug name short');
};

export default mongoose.model('Resource', resourceSchema);
