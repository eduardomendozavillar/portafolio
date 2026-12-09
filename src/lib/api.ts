import { HONEYPOT_FIELD } from "./honeypot";
import type { ApiResponse } from "../types/api";
import type { ContactMessage } from "../types/contact";

/**
 * Typed client helpers for the API routes. `cache: "no-store"` is the client
 * default in Next 15+ and is set explicitly so every call sees fresh data.
 *
 * S8: `fetchProjects` lived here until GET /api/projects was removed — it
 * answered with an empty array, so the client rendered a spinner for nothing.
 */

/**
 * POST /api/contact — returns the ApiResponse envelope (incl. 429/400).
 * The optional honeypot field is transmitted so the server can drop bots;
 * it is stripped by the zod schema and never persisted.
 */
export async function submitContact(
  message: ContactMessage & { [HONEYPOT_FIELD]?: string },
): Promise<ApiResponse> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
    cache: "no-store",
  });
  if (!response.ok && response.status === 500) {
    throw new Error(`POST /api/contact failed with status ${response.status}`);
  }
  return (await response.json()) as ApiResponse;
}