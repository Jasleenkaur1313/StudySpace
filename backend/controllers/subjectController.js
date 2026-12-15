import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import Session from '../models/Session.js';

// All subjects + how many resources each has + the user's progress (from practice sessions).
export async function list(req, res) {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const [subjects, counts, scores] = await Promise.all([
    Subject.find(),
    Resource.aggregate([{ $group: { _id: '$subject', n: { $sum: 1 } } }]),                                    // AGGREGATION 1
    Session.aggregate([{ $match: { user: userId } }, { $group: { _id: '$subject', correct: { $sum: '$correct' }, total: { $sum: '$total' } } }]), // AGGREGATION 2
  ]);
  const count = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  const score = Object.fromEntries(scores.map((s) => [String(s._id), s]));
  res.json(subjects.map((s) => ({
    ...s.toJSON(),
    resourceCount: count[s.id] || 0,
    progress: score[s.id] ? Math.round((score[s.id].correct / score[s.id].total) * 100) : 0,
  })));
}
