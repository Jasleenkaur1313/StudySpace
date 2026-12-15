import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/; // 8+ chars, a-z, A-Z, 0-9, symbol
const EMAIL_RULE = /^\S+@\S+\.\S+$/;

// Makes a JWT token that says "this is user X". It expires in 7 days.
const makeToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// What we send back to the frontend (never include the password).
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, saved: user.saved });

// Saves the JWT in an httpOnly cookie (JavaScript in the browser cannot read it, so it is safer).
function sendToken(res, user, status, remember = true) {
  res.cookie('token', makeToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    ...(remember ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}), // no maxAge = cookie ends when the browser closes
  });
  res.status(status).json({ user: publicUser(user) });
}

// SIGN UP
export async function register(req, res) {
  const { name, email, password } = req.body;
  if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) throw new AppError(400, 'Name, email and password are required.');
  if (name.trim().length < 2) throw new AppError(400, 'Name must have at least 2 characters.');
  if (!EMAIL_RULE.test(email)) throw new AppError(400, 'Enter a valid email address.');
  if (!PASSWORD_RULE.test(password)) throw new AppError(400, 'Password needs 8+ characters with a capital letter, a small letter, a number and a symbol.');

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new AppError(400, 'This email is already registered.');

  const hashedPassword = await bcrypt.hash(password, 10); // HASHING happens here
  const user = await User.create({ name, email, password: hashedPassword });
  sendToken(res, user, 201);
}

// LOGIN
export async function login(req, res) {
  const { email, password, remember } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw new AppError(400, 'Email and password are required.');

  const user = await User.findOne({ email: email.toLowerCase() });
  const ok = user && (await bcrypt.compare(password, user.password)); // compares typed password with the hash
  if (!ok) throw new AppError(400, 'Wrong email or password.');

  sendToken(res, user, 200, remember !== false);
}

// LOGOUT
export function logout(req, res) {
  res.clearCookie('token');
  res.json({ message: 'Logged out.' });
}

// WHO AM I (only works with a valid token)
export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(404, 'User not found.');
  res.json({ user: publicUser(user) });
}
