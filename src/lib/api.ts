import { TokensResponse } from "@/types/auth";
import {
  API_BASE_URL,
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  LOGIN_PATH,
  REFRESH_ENDPOINT,
  ERROR_MESSAGES,
} from "./constants";
const CONTENT_TYPE_HEADER = "Content-Type";
const APP_JSON = "application/json";
const AUTH_HEADER = "Authorization";
const BEARER_PREFIX = "Bearer ";
const EXPIRED_DATE_STRING = "Thu, 01 Jan 1970 00:00:00 GMT";
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000;
const COOKIE_PATH = "path=/";
const HTTP_UNAUTHORIZED = 401;
const HTTP_NO_CONTENT = 204;
const DEFAULT_COOKIE_DAYS = 7;

export const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
};

export const setCookie = (name: string, value: string, days = DEFAULT_COOKIE_DAYS) => {
  if (typeof document === "undefined") return;
  const date = new Date();
  date.setTime(date.getTime() + days * MILLISECONDS_IN_DAY);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${date.toUTCString()};${COOKIE_PATH}`;
};

const deleteCookie = (name: string) => {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=;expires=${EXPIRED_DATE_STRING};${COOKIE_PATH}`;
};

const clearTokens = () => {
  deleteCookie(ACCESS_TOKEN_KEY);
  deleteCookie(REFRESH_TOKEN_KEY);
};

export const logout = () => {
  clearTokens();
  if (typeof window !== "undefined") {
    window.location.href = LOGIN_PATH;
  }
};

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
}

const inflightRequests = new Map<string, Promise<any>>();

const executeRequest = async <T>(endpoint: string, options: FetchOptions = {}): Promise<T> => {
  const { requireAuth = true, headers, ...customOptions } = options;
  
  let accessToken = getCookie(ACCESS_TOKEN_KEY);

  const buildOptions = (token: string | null): RequestInit => {
    const fetchHeaders = new Headers(headers);
    if (!fetchHeaders.has(CONTENT_TYPE_HEADER) && !(customOptions.body instanceof FormData)) {
      fetchHeaders.set(CONTENT_TYPE_HEADER, APP_JSON);
    }
    if (requireAuth && token) {
      fetchHeaders.set(AUTH_HEADER, `${BEARER_PREFIX}${token}`);
    }
    return {
      ...customOptions,
      headers: fetchHeaders,
    };
  };

  const url = `${API_BASE_URL}${endpoint}`;
  let response = await fetch(url, buildOptions(accessToken));

  if (response.status === HTTP_UNAUTHORIZED && requireAuth) {
    const refreshToken = getCookie(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      clearTokens();
      window.location.href = LOGIN_PATH;
      throw new Error("No refresh token");
    }

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}${REFRESH_ENDPOINT}`, {
          method: "POST",
          headers: { [CONTENT_TYPE_HEADER]: APP_JSON },
          body: JSON.stringify({ refreshToken }),
        });

        if (!refreshResponse.ok) {
          throw new Error("Refresh failed");
        }

        const data = (await refreshResponse.json()) as TokensResponse;
        setCookie(ACCESS_TOKEN_KEY, data.accessToken);
        setCookie(REFRESH_TOKEN_KEY, data.refreshToken);
        
        accessToken = data.accessToken;
        isRefreshing = false;
        onRefreshed(data.accessToken);
      } catch (error) {
        isRefreshing = false;
        clearTokens();
        window.location.href = LOGIN_PATH;
        throw error;
      }
    } else {
      accessToken = await new Promise<string>((resolve) => {
        subscribeTokenRefresh(resolve);
      });
    }
    response = await fetch(url, buildOptions(accessToken));
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || `${ERROR_MESSAGES.REQUEST_FAILED} ${response.status}`);
  }

  if (response.status === HTTP_NO_CONTENT) {
    return {} as T;
  }

  return response.json() as Promise<T>;
};

export const apiClient = async <T>(endpoint: string, options: FetchOptions = {}): Promise<T> => {
  const isGet = !options.method || options.method.toUpperCase() === "GET";

  if (isGet) {
    const cacheKey = `${endpoint}:${options.requireAuth !== false}`;
    if (inflightRequests.has(cacheKey)) {
      return inflightRequests.get(cacheKey)!;
    }
    const promise = executeRequest<T>(endpoint, options).finally(() => {
      inflightRequests.delete(cacheKey);
    });
    inflightRequests.set(cacheKey, promise);
    return promise;
  }

  return executeRequest<T>(endpoint, options);
};
