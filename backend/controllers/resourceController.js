import Resource from '../models/Resource.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { askAI } from '../utils/ai.js';

// Library list. Filters come from the URL, e.g. /api/resources?q=sql&type=notes
export async function list(req, res) {
  const filters = { ...req.query };
  if (req.query.saved === 'true') filters.ids = (await User.findById(req.userId)).saved; // only bookmarked ones
  res.json(await Resource.search(filters));
}

// Bookmark / un-bookmark a resource
export async function toggleSave(req, res) {
  if (!(await Resource.findById(req.params.id))) throw new AppError(404, 'Resource not found.');
  const user = await User.findById(req.userId);
  const has = user.saved.some((id) => id.equals(req.params.id));
  user.saved = has ? user.saved.filter((id) => !id.equals(req.params.id)) : [...user.saved, req.params.id];
  await user.save();
  res.json({ saved: user.saved });
}

// Library items are only links, so for practice the AI writes short notes about the topic.
// They are saved in MongoDB on the resource, so the AI is asked only once per resource.
export async function notes(req, res) {
  const resource = await Resource.findById(req.params.id).select('+notes').populate('subject', 'name');
  if (!resource) throw new AppError(404, 'Resource not found.');
  if (!resource.notes) {
    resource.notes = await askAI([{ role: 'user', text:
      `Write beginner study notes about "${resource.title}" for the subject ${resource.subject?.name}. `
      + 'Write 12 to 16 short plain sentences. Most sentences must be definitions like "A stack is ..." or "Hashing means ...". '
      + 'No markdown, no bullet points, no headings.' }]);
    await resource.save();
  }
  res.json({ text: resource.notes });
}
