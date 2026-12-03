import type { ErrorRequestHandler } from "express";

export class HttpError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : "Unexpected server error";
  if (statusCode >= 500) {
    console.error("Request failed", error);
  }
  response.status(statusCode).json({ error: message });
};
