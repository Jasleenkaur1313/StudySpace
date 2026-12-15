import Task from '../models/Task.js';
import AppError from '../utils/AppError.js';

const FIELDS = ['title', 'kind', 'due', 'priority', 'done'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

export const list = async (req, res) => res.json(await Task.find({ user: req.userId }).sort({ due: 1 }));
export const create = async (req, res) => res.status(201).json(await Task.create({ ...pick(req.body), user: req.userId }));

export async function update(req, res) {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), { new: true, runValidators: true });
  if (!task) throw new AppError(404, 'Task not found.');
  res.json(task);
}

export async function remove(req, res) {
  if (!(await Task.findOneAndDelete({ _id: req.params.id, user: req.userId }))) throw new AppError(404, 'Task not found.');
  res.json({ message: 'Deleted.' });
}
