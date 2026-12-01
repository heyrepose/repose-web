import type { ApiErrorBody, ApiSuccess } from "@repose/api-types";
import { useAuthModal } from "./auth-modal";
import { useAuthStore } from "./auth-store";
import { useStaffSession, type StaffProfile } from "./staff-session";

const API_BASE =
  process.env.API_BASE_URL ?? "http://localhost:4000/api/v1";

/**
 * Base URL for requests made by the Next.js server. In Docker `API_BASE_URL` is the relative
 * proxy path, which Node's fetch cannot resolve, so the server calls the API directly.
 * `INTERNAL_API_URL` is never sent to the browser; unset (local dev, Vercel) uses `API_BASE`.
 */
const SERVER_API_BASE = process.env.INTERNAL_API_URL || API_BASE;

export class ApiError extends Error {
  statusCode: number;
  errorCode: string;
  details?: Record<string, unknown>;

  constructor(body: ApiErrorBody["error"]) {
    super(body.message);
    this.name = "ApiError";
    this.statusCode = body.statusCode;
    this.errorCode = body.errorCode;
    this.details = body.details;
  }
}

/** User-facing toast copy; in development includes status, errorCode, and details. */
export function getErrorToastMessage(
  error: unknown,
  fallback: string,
): string {
  const isDev = process.env.NODE_ENV === "development";

  if (error instanceof ApiError) {
    if (!isDev) return error.message;
    const lines = [error.message, `${error.statusCode} · ${error.errorCode}`];
    if (error.details && Object.keys(error.details).length > 0) {
      try {
        lines.push(JSON.stringify(error.details, null, 2));
      } catch {
        // ignore non-serializable details
      }
    }
    return lines.join("\n");
  }

  if (isDev && error instanceof Error) {
    return `${fallback}\n${error.name}: ${error.message}`;
  }

  return fallback;
}

export function getApiBaseUrl(): string {
  return API_BASE;
}

let refreshPromise: Promise<boolean> | null = null;

async function doRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (!res.ok) {
      // Only an auth rejection means the session is gone. A 5xx / 429 / offline blip
      // must not sign the user out.
      if (res.status === 401 || res.status === 403) {
        useAuthStore.getState().clearSession();
      }
      return false;
    }
    const json = (await res.json()) as ApiSuccess<{
      accessToken: string;
      user?: AuthUserShape;
    }>;
    const { accessToken, user } = json.data;
    const current = useAuthStore.getState();
    useAuthStore.getState().setSession({
      accessToken,
      user: user ?? current.user,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Exchanges the httpOnly refresh cookie for a new access token (kept in memory only).
 *
 * Refresh tokens rotate and reuse is treated as theft, so two tabs refreshing at the same
 * moment would sign the user out everywhere. The Web Lock serialises refreshes across tabs:
 * the second tab waits, then sends the cookie the first tab just received.
 */
export function refreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.locks) {
        return await navigator.locks.request("repose-refresh", doRefresh);
      }
      return await doRefresh();
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ───────────── Staff (admin panel) session ─────────────

/** Admin requests carry the employee's sign-in, never the shop's. */
const isStaffPath = (path: string) => /^\/?admin(\/|\?|$)/.test(path);

const tokenFor = (path: string) =>
  isStaffPath(path)
    ? useStaffSession.getState().accessToken
    : useAuthStore.getState().accessToken;

const refreshFor = (path: string) =>
  isStaffPath(path) ? refreshStaffSession() : refreshSession();

async function doStaffRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/admin/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        useStaffSession.getState().clear();
      }
      return false;
    }
    const json = (await res.json()) as ApiSuccess<{
      accessToken: string;
      staff: StaffProfile;
    }>;
    useStaffSession.getState().setSession(json.data);
    return true;
  } catch {
    return false;
  }
}

let staffRefreshPromise: Promise<boolean> | null = null;

/** One refresh at a time, across tabs too: reusing a token ends all sessions. */
export function refreshStaffSession(): Promise<boolean> {
  if (staffRefreshPromise) return staffRefreshPromise;
  staffRefreshPromise = (async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.locks) {
        return await navigator.locks.request(
          "repose-staff-refresh",
          doStaffRefresh,
        );
      }
      return await doStaffRefresh();
    } finally {
      staffRefreshPromise = null;
    }
  })();
  return staffRefreshPromise;
}

export async function staffSignOut(): Promise<void> {
  try {
    await fetch(`${API_BASE}/admin/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Offline: still sign out locally.
  }
  useStaffSession.getState().clear();
}

/** Revokes the refresh token server-side (and clears its cookie), then clears local state. */
export async function signOut(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
  } catch {
    // Offline: still sign out locally; the refresh token expires on its own.
  }
  useAuthModal.setState({ signingOut: true });
  useAuthStore.getState().clearSession();
}

type AuthUserShape = {
  id: string;
  fullName?: string;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string;
  avatarUrl?: string | null;
};

export type ApiFetchOptions = RequestInit & {
  /** Skip attaching Authorization header */
  skipAuth?: boolean;
  /** Already retried after refresh */
  _retried?: boolean;
};

export async function apiFetch<T>(
  path: string,
  init: ApiFetchOptions = {},
): Promise<T> {
  const { skipAuth, _retried, headers: initHeaders, ...rest } = init;
  const headers = new Headers(initHeaders);

  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = tokenFor(path);
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    credentials: "include",
    headers,
  });

  if (res.status === 401 && !skipAuth && !_retried) {
    const refreshed = await refreshFor(path);
    if (refreshed) {
      return apiFetch<T>(path, { ...init, _retried: true });
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const json = (await res.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiErrorBody
    | null;

  if (!res.ok) {
    const err =
      json && "error" in json
        ? json.error
        : {
            statusCode: res.status,
            message: res.statusText || "Request failed",
            errorCode: "UNKNOWN",
          };
    throw new ApiError(err);
  }

  if (json && "data" in json) {
    return json.data as T;
  }

  return json as T;
}

/** Like apiFetch but also returns `meta` (search facets, cursors, unreadCount). */
export async function apiFetchWithMeta<T>(
  path: string,
  init: ApiFetchOptions = {},
): Promise<{ data: T; meta?: import("@repose/api-types").ApiMeta }> {
  const { skipAuth, _retried, headers: initHeaders, ...rest } = init;
  const headers = new Headers(initHeaders);

  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = tokenFor(path);
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    credentials: "include",
    headers,
  });

  if (res.status === 401 && !skipAuth && !_retried) {
    const refreshed = await refreshFor(path);
    if (refreshed) {
      return apiFetchWithMeta<T>(path, { ...init, _retried: true });
    }
  }

  const json = (await res.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiErrorBody
    | null;

  if (!res.ok) {
    const err =
      json && "error" in json
        ? json.error
        : {
            statusCode: res.status,
            message: res.statusText || "Request failed",
            errorCode: "UNKNOWN",
          };
    throw new ApiError(err);
  }

  if (json && "data" in json) {
    return { data: json.data as T, meta: json.meta };
  }

  return { data: json as T };
}

/** Server-side fetch (no auth store). Returns data or null on failure. */
export async function serverFetch<T>(
  path: string,
  init?: RequestInit & { next?: NextFetchRequestConfig; cache?: RequestCache },
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(
      `${SERVER_API_BASE}${path.startsWith("/") ? path : `/${path}`}`,
      {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...init?.headers,
        },
      },
    );
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as ApiSuccess<T>;
    return { data: json.data, error: null };
  } catch (e) {
    return {
      data: null,
      error: e instanceof Error ? e.message : "Network error",
    };
  }
}

/** Server-side fetch that also returns response `meta`. */
export async function serverFetchWithMeta<T>(
  path: string,
  init?: RequestInit & { next?: NextFetchRequestConfig; cache?: RequestCache },
): Promise<{
  data: T | null;
  meta: import("@repose/api-types").ApiMeta | null;
  error: string | null;
}> {
  try {
    const res = await fetch(
      `${SERVER_API_BASE}${path.startsWith("/") ? path : `/${path}`}`,
      {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...init?.headers,
        },
      },
    );
    if (!res.ok) {
      return { data: null, meta: null, error: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as ApiSuccess<T>;
    return { data: json.data, meta: json.meta ?? null, error: null };
  } catch (e) {
    return {
      data: null,
      meta: null,
      error: e instanceof Error ? e.message : "Network error",
    };
  }
}
