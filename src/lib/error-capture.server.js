// Simple error capture server module (Base44 error-capture.server removed).
// Provides no-op error recording functions so the app can run without Base44.
import { getRequest, getResponseStatus } from "@tanstack/react-start/server";

export const recordFunctionError = () => {};
export const recordRequestError = () => {};
export const recordRouteError = () => {};
export const recordErrorResponse = () => {};
