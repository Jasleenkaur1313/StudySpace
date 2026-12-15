import fs from 'fs';
import path from 'path';
import Upload from '../models/Upload.js';
import Session from '../models/Session.js';
import AppError from '../utils/AppError.js';

const FIELDS = ['title', 'subject', 'customSubject', 'unit', 'description', 'link', 'status', 'text', 'pages', 'message'];
const pick = (body) => {
  const data = Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
  if (data.subject === '') data.subject = null; // empty = "no app subject, I wrote my own"
  return data;
};
const show = (q) => q.populate('subject', 'slug name short');

export const list = async (req, res) => res.json(await show(Upload.find({ user: req.userId }).sort({ createdAt: -1 })));

// The file itself was already saved by multer (see routes). Here we save its details in MongoDB.
export async function create(req, res) {
  if (!req.file) throw new AppError(400, 'Choose a file first.');
  try {
    const upload = await Upload.create({
      ...pick(req.body), user: req.userId,
      fileName: req.file.originalname, storedName: req.file.filename, size: req.file.size,
      fileType: path.extname(req.file.originalname).slice(1).toUpperCase(),
    });
    res.status(201).json(await show(Upload.findById(upload._id)));
  } catch (err) {
    fs.unlink(req.file.path, () => {}); // validation failed, so delete the saved file
    throw err;
  }
}

export async function update(req, res) {
  const upload = await Upload.findOne({ _id: req.params.id, user: req.userId });
  if (!upload) throw new AppError(404, 'Upload not found.');
  upload.set(pick(req.body));
  await upload.save(); // save() runs the validation + middleware
  res.json(await show(Upload.findById(upload._id)));
}

export async function remove(req, res) {
  const upload = await Upload.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!upload) throw new AppError(404, 'Upload not found.');
  fs.unlink(path.join('uploads', upload.storedName), () => {});
  await Session.updateMany({ upload: upload._id }, { upload: null }); // keep practice history, just remove the link
  res.json({ message: 'Deleted.' });
}
