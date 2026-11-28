/** Same-origin Route Handlers by default. Browser-only: Server Components use `@/server/queries`. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export interface ApiErrorDetail {
  path: string;
  message: string;
}

/** Mirrors the server's `{ error: { message, code?, details? } }` response. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details: ApiErrorDetail[] = [],
  ) {
    super(message);
  }

  /** Field errors keyed by path (e.g. "body.email" -> "email"), handy for forms. */
  get fieldErrors(): Record<string, string> {
    return Object.fromEntries(this.details.map((d) => [d.path.replace(/^(body|query|params)\./, ""), d.message]));
  }
}

export interface ApiRequestOptions extends RequestInit {
  skipCache?: boolean;
}

// In-memory client-side cache and in-flight request deduplication
const apiCache = new Map<string, { data: any; timestamp: number }>();
const inFlightRequests = new Map<string, Promise<any>>();
const CLIENT_CACHE_TTL_MS = 25_000; // 25 seconds fresh cache

export function invalidateApiCache(pathPrefix?: string) {
  if (!pathPrefix) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (key.includes(pathPrefix)) {
      apiCache.delete(key);
    }
  }
}

/** Thin fetch wrapper for the /api Route Handlers. Sends the httpOnly auth cookie with smart caching & deduplication. */
export async function api<T>(path: string, init: ApiRequestOptions = {}): Promise<T> {
  const method = (init.method || "GET").toUpperCase();
  const isGet = method === "GET";

  // Invalidate cache on mutations
  if (!isGet) {
    invalidateApiCache();
  }

  // Check client cache for GET requests
  if (isGet && !init.skipCache) {
    const cached = apiCache.get(path);
    if (cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
      return cached.data as T;
    }

    // Deduplicate concurrent in-flight requests for the exact same GET path
    if (inFlightRequests.has(path)) {
      return inFlightRequests.get(path)! as Promise<T>;
    }
  }

  const fetchPromise = (async () => {
    try {
      const res = await fetch(`${API_URL}${path}`, {
        cache: "no-store",
        ...init,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
          ...init.headers,
        },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = body?.error;
        throw new ApiError(res.status, err?.message ?? res.statusText, err?.code, err?.details ?? []);
      }

      if (isGet) {
        apiCache.set(path, { data: body, timestamp: Date.now() });
      }
      return body as T;
    } finally {
      if (isGet) {
        inFlightRequests.delete(path);
      }
    }
  })();

  if (isGet) {
    inFlightRequests.set(path, fetchPromise);
  }

  return fetchPromise;
}
