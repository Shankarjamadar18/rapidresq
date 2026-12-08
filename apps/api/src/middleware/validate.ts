import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

type ValidatedRequest = {
  body?: unknown;
  query?: unknown;
  params?: unknown;
};

const isValidatedRequest = (value: unknown): value is ValidatedRequest =>
  typeof value === 'object' && value !== null;

const isQuery = (value: unknown): value is Request['query'] =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isParams = (value: unknown): value is Request['params'] =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((item) => typeof item === 'string');

export const validate =
  (schema: z.ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      if (!isValidatedRequest(validated)) {
        next();
        return;
      }

      if (validated.body !== undefined) {
        req.body = validated.body;
      }

      if (isQuery(validated.query)) {
        req.query = validated.query;
      }

      if (isParams(validated.params)) {
        req.params = validated.params;
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.issues,
        });

        return;
      }

      next(error);
    }
  };
