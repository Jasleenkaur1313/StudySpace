// Custom error: lets us throw an error with a status code, e.g. throw new AppError(404, 'Not found')
export default class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
