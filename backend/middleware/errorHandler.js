// One place that turns every error into a clean JSON message for the frontend.
export default function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(' '); } // Mongoose validation
  else if (err.name === 'CastError') { status = 400; message = 'Invalid id.'; }
  else if (err.code === 11000) { status = 400; message = 'This value already exists.'; }
  else if (err.code === 'LIMIT_FILE_SIZE') { status = 400; message = 'File is larger than 25 MB.'; }

  if (status === 500) console.error(err);
  res.status(status).json({ message });
}
