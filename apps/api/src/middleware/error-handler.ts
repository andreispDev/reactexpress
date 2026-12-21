import type { ApiError } from '@app/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let status = 500;
  let body: ApiError['error'] = {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong',
  };

  if (err instanceof AppError) {
    status = err.statusCode;
    body = { code: err.code, message: err.message, details: err.details };
  } else if (err instanceof ZodError) {
    status = 400;
    body = { code: 'VALIDATION_ERROR', message: 'Invalid request', details: err.issues };
  } else if (isHttpError(err)) {
    // Errors thrown by body-parser etc. (malformed JSON, payload too large).
    status = err.status;
    body = { code: err.type ?? 'BAD_REQUEST', message: err.expose ? err.message : 'Bad request' };
  }

  if (status >= 500) {
    req.log.error({ err }, 'Unhandled error');
  } else {
    req.log.warn({ code: body.code }, body.message);
  }

  res.status(status).json({ error: { ...body, requestId: String(req.id) } } satisfies ApiError);
};

function isHttpError(
  err: unknown,
): err is { status: number; expose?: boolean; message: string; type?: string } {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof err.status === 'number' &&
    err.status >= 400 &&
    err.status < 500
  );
}
