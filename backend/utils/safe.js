// Wraps an async route so any error goes to the error handler instead of crashing the server.
export default (fn) => (req, res, next) => fn(req, res, next).catch(next);
