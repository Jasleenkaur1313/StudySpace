import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';

// Put this before any route you want to lock. It reads the JWT from the cookie (or the Authorization header).
export default function protect(req, res, next) {
  const token = req.cookies.token || (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    next(new AppError(401, 'Please login first.'));
  }
}
