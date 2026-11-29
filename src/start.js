import { createStart } from "@tanstack/react-start";

// Base44 error-capture middlewares removed: we now use simple local storage instead of Base44 backend.
// No custom middlewares are needed for the basic game to function.
export const startInstance = createStart(() => ({
  requestMiddleware: [],
  functionMiddleware: [],
}));
