import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { API_BASE } from "@/utils/constants";
import { decryptPayload, encryptPayload, isEncryptedEnvelope } from "./apiCrypto";

/**
 * Sent as `X-Api-Encrypted` (Axios canonicalizes header names).
 * Value `1` tells the backend to return `{ payload }` for JSON responses (e.g. GET with query params).
 */
export const API_ENCRYPTED_HEADER_NAME = "x-api-encrypted" as const;

export const API_ENCRYPTED_HEADER_VALUE = "1" as const;

/**
 * Routes that skip encrypted wire mode (binary / multipart uploads).
 */
const SKIP_ENCRYPT_MODE_URL_SUBSTRINGS: readonly string[] = ["/upload"];

export const httpClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
});

function isMultipartContentType(config: InternalAxiosRequestConfig): boolean {
  const raw = config.headers?.["Content-Type"] ?? config.headers?.["content-type"];
  if (typeof raw !== "string") {
    return false;
  }
  return raw.toLowerCase().includes("multipart");
}

function shouldUseEncryptedWireMode(config: InternalAxiosRequestConfig): boolean {
  const url = config.url ?? "";
  if (SKIP_ENCRYPT_MODE_URL_SUBSTRINGS.some((fragment) => url.includes(fragment))) {
    return false;
  }
  if (isMultipartContentType(config)) {
    return false;
  }
  return true;
}

function attachEncryptedResponseHeader(config: InternalAxiosRequestConfig): void {
  if (!shouldUseEncryptedWireMode(config)) {
    return;
  }
  config.headers[API_ENCRYPTED_HEADER_NAME] = API_ENCRYPTED_HEADER_VALUE;
}

function shouldEncryptJsonBody(config: InternalAxiosRequestConfig): boolean {
  const method = (config.method ?? "get").toLowerCase();
  if (!["post", "put", "patch"].includes(method)) {
    return false;
  }
  const data = config.data;
  if (data === undefined || data === null) {
    return false;
  }
  if (data instanceof FormData) {
    return false;
  }
  if (typeof Blob !== "undefined" && data instanceof Blob) {
    return false;
  }
  if (data instanceof ArrayBuffer) {
    return false;
  }
  if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(data)) {
    return false;
  }
  if (isMultipartContentType(config)) {
    return false;
  }
  return typeof data === "object";
}

function encryptedRequestInterceptor(
  config: InternalAxiosRequestConfig
): InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig> {
  attachEncryptedResponseHeader(config);

  if (!shouldEncryptJsonBody(config)) {
    return config;
  }
  try {
    config.data = encryptPayload(config.data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Encryption failed";
    return Promise.reject(new Error(`Request encryption error: ${msg}`));
  }
  return config;
}

function decryptResponseInterceptor(
  response: AxiosResponse
): AxiosResponse | Promise<AxiosResponse> {
  if (isEncryptedEnvelope(response.data)) {
    try {
      response.data = decryptPayload(response.data.payload);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to decrypt response";
      return Promise.reject(new Error(`Response decryption error: ${msg}`));
    }
  }
  return response;
}

export function tryDecryptErrorResponse(error: unknown): void {
  if (!axios.isAxiosError(error)) {
    return;
  }
  const responseData: unknown = error.response?.data;
  if (!isEncryptedEnvelope(responseData)) {
    return;
  }
  try {
    const decrypted = decryptPayload(responseData.payload);
    if (error.response) {
      error.response.data = decrypted;
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to decrypt error response";
    if (error.response) {
      error.response.data = { message: msg };
    }
  }
}

/**
 * Register after auth on the request chain (auth → encrypted request).
 * Register before the app’s `response.data` unwrap on the response chain so decrypt sees `AxiosResponse`.
 */
export function registerEncryptionInterceptors(client: AxiosInstance): void {
  client.interceptors.request.use(encryptedRequestInterceptor);
  client.interceptors.response.use(decryptResponseInterceptor);
}

/*
 * Examples (encrypted wire mode: header on every JSON call; body encrypted for POST/PUT/PATCH only):
 *
 * GET with query params — header asks backend for `{ payload }` on the response; interceptor decrypts.
 *   await httpClient.get("/lab/lab-results-list", { params: { page: 1, limit: 10 } });
 *
 * POST — JSON body becomes `{ payload: "iv:cipher" }`, same header for encrypted response.
 *   await httpClient.post("/auth/login", { email, password, fcmToken: "", user_type: "CONCIERGE_PATIENT" });
 */
