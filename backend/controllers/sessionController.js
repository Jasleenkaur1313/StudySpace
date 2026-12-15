import Session from '../models/Session.js';
import Upload from '../models/Upload.js';
import Resource from '../models/Resource.js';
import AppError from '../utils/AppError.js';

export const list = async (req, res) => res.json(await Session.find({ user: req.userId }).sort({ createdAt: -1 }).populate('subject', 'slug name short'));

// Saves one finished practice session. It came from an upload OR from a library resource.
export async function create(req, res) {
  const { upload: uploadId, resource: resourceId, mode, date, total, correct, seconds, topics, answers, label, config } = req.body;
  let source; // what the student practiced from
  if (resourceId) {
    const r = await Resource.findById(resourceId);
    if (!r) throw new AppError(404, 'The resource for this session was not found.');
    source = { resource: r._id, subject: r.subject, sourceTitle: r.title };
  } else {
    const u = await Upload.findOne({ _id: uploadId, user: req.userId });
    if (!u) throw new AppError(404, 'The material for this session was not found.');
    source = { upload: u._id, subject: u.subject, customSubject: u.customSubject, sourceTitle: u.title };
  }
  const session = await Session.create({ ...source, user: req.userId, mode, date, total, correct, seconds, topics, answers, label, config });
  res.status(201).json(await Session.findById(session._id).populate('subject', 'slug name short'));
}
