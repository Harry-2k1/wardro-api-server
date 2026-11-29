export class ApiError extends Error {
  constructor(status, message, { code, details } = {}) {
    super(message);
    this.status = status;
    this.code = code || defaultCode(status);
    this.details = details;
  }

  static badRequest(message = 'Bad request', opts) {
    return new ApiError(400, message, opts);
  }
  static unauthorized(message = 'Authentication required', opts) {
    return new ApiError(401, message, opts);
  }
  static forbidden(message = 'You do not have access to this resource', opts) {
    return new ApiError(403, message, opts);
  }
  static notFound(message = 'Not found', opts) {
    return new ApiError(404, message, opts);
  }
  static conflict(message = 'Conflict', opts) {
    return new ApiError(409, message, opts);
  }
  static tooMany(message = 'Too many requests', opts) {
    return new ApiError(429, message, opts);
  }
}

function defaultCode(status) {
  return (
    {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'UNPROCESSABLE',
      429: 'RATE_LIMITED',
    }[status] || 'INTERNAL_ERROR'
  );
}
