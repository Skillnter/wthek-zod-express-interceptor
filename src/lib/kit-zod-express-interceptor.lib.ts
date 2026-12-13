import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from "express";
import { fromZodError } from "@wthek/zod-transformer";
import type { IKitZodTransformerOptions } from "../interfaces";

/**
 * Express error middleware that turns Zod validation errors into `http-error-kit`
 * errors and passes them on. Any other error is passed on unchanged. It never sends a
 * response itself: put an error handler such as `KitExpressMiddleware()` after it.
 *
 * Recognises errors from Zod 3, Zod 4 and Zod Mini (see `@wthek/zod-transformer`).
 *
 * @param {IKitZodTransformerOptions} [options] Optional message and status.
 * @returns {ErrorRequestHandler} An Express error-handling middleware function.
 *
 * @example
 * ```typescript
 * import express from "express";
 * import { KitZodExpressInterceptor } from "@wthek/zod-express-interceptor";
 * import { KitExpressMiddleware } from "@wthek/express-middleware";
 *
 * const app = express();
 *
 * // Intercept Zod errors first, converting them to KitHttpErrors
 * app.use(KitZodExpressInterceptor());
 *
 * // Then format and send all errors
 * app.use(KitExpressMiddleware());
 * ```
 */
export function KitZodExpressInterceptor(
  options?: IKitZodTransformerOptions,
): ErrorRequestHandler {
  return (
    error: unknown,
    _req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    next(fromZodError(error, options) ?? error);
  };
}
