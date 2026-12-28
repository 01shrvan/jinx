import { createAuthClient } from "better-auth/react";

async function fetchOrFail(
  input: string | URL | Request,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    return new Response(null, { status: 503 });
  }
}

export const authClient = createAuthClient({
  fetchOptions: { customFetchImpl: fetchOrFail },
});
