// Simple error capture middleware (Base44 error-capture removed).
// Provides empty middlewares so TanStack Start can run without Base44 error reporting.
import { createMiddleware } from "@tanstack/react-start";
import { isNotFound, isRedirect } from "@tanstack/react-router";

const isControlFlow = (error) => error instanceof Response || isRedirect(error) || isNotFound(error);

export const errorCaptureFunctionMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    try {
      return await next();
    } catch (error) {
      if (!isControlFlow(error)) {
        console.error("Server function error:", error);
      }
      throw error;
    }
  },
);

export const errorCaptureRequestMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, handlerType }) => {
    let result;
    try {
      result = await next();
    } catch (error) {
      if (handlerType !== "serverFn" && !isControlFlow(error)) {
        console.error("Request error:", error);
      }
      throw error;
    }
    return result;
  },
);
