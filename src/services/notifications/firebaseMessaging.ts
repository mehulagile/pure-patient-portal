import { FirebaseApp, FirebaseOptions, getApp, getApps, initializeApp } from "firebase/app";
import {
  GetTokenOptions,
  MessagePayload,
  Messaging,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from "firebase/messaging";

type NotificationPermissionState = NotificationPermission | "unsupported";

const SW_PATH = "/firebase-messaging-sw.js";

let cachedMessaging: Messaging | null = null;
let cachedApp: FirebaseApp | null = null;

function getEnvValue(value: string | undefined, key: string): string {
  if (!value) {
    throw new Error(`Missing Firebase environment variable: ${key}`);
  }
  return value;
}

function getFirebaseAppOptions(): FirebaseOptions {
  return {
    apiKey: getEnvValue(import.meta.env.VITE_FIREBASE_API_KEY, "VITE_FIREBASE_API_KEY"),
    authDomain: getEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, "VITE_FIREBASE_AUTH_DOMAIN"),
    projectId: getEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID, "VITE_FIREBASE_PROJECT_ID"),
    storageBucket: getEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, "VITE_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: getEnvValue(
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      "VITE_FIREBASE_MESSAGING_SENDER_ID"
    ),
    appId: getEnvValue(import.meta.env.VITE_FIREBASE_APP_ID, "VITE_FIREBASE_APP_ID"),
  };
}

function getWebPushVapidKey(): string {
  return getEnvValue(import.meta.env.VITE_FIREBASE_VAPID_KEY, "VITE_FIREBASE_VAPID_KEY");
}

function getFirebaseApp(): FirebaseApp {
  if (cachedApp) {
    return cachedApp;
  }

  const options = getFirebaseAppOptions();
  const app = getApps().length > 0 ? getApp() : initializeApp(options);
  cachedApp = app;
  return app;
}

async function getMessagingInstance(): Promise<Messaging> {
  if (cachedMessaging) {
    return cachedMessaging;
  }

  const supported = await isSupported();
  if (!supported) {
    throw new Error("Firebase messaging is not supported in this browser.");
  }

  const app = getFirebaseApp();
  cachedMessaging = getMessaging(app);
  return cachedMessaging;
}

async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration> {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Service workers are not supported in this browser.");
  }

  const registration = await navigator.serviceWorker.register(SW_PATH, {
    scope: "/",
    updateViaCache: "none",
  });

  await navigator.serviceWorker.ready;

  return registration;
}

async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!("Notification" in window)) {
    return "unsupported";
  }

  if (Notification.permission === "granted") {
    return "granted";
  }

  if (Notification.permission === "denied") {
    return "denied";
  }

  return Notification.requestPermission();
}

function logUnknownError(prefix: string, error: unknown): void {
  if (error instanceof Error) {
    console.error(prefix, error.message);
    return;
  }
  console.error(prefix, error);
}

export async function initializeFirebaseNotifications(): Promise<void> {
  await getMessagingInstance();
  await getServiceWorkerRegistration();
}

export async function getFirebaseFcmToken(): Promise<string | null> {
  const permission = await requestNotificationPermission();
  if (permission !== "granted") {
    return null;
  }

  const vapidKey = getWebPushVapidKey();
  const messaging = await getMessagingInstance();

  let serviceWorkerRegistration: ServiceWorkerRegistration;
  try {
    serviceWorkerRegistration = await getServiceWorkerRegistration();
  } catch (error: unknown) {
    logUnknownError("[FCM] Service worker registration failed:", error);
    throw error;
  }

  const tokenOptions: GetTokenOptions = {
    vapidKey,
    serviceWorkerRegistration,
  };

  try {
    const token = await getToken(messaging, tokenOptions);
    return token || null;
  } catch (error: unknown) {
    logUnknownError("[FCM] getToken failed:", error);
    throw error;
  }
}

export async function onFirebaseForegroundMessage(
  callback: (payload: MessagePayload) => void
): Promise<() => void> {
  const messaging = await getMessagingInstance();
  return onMessage(messaging, callback);
}

export async function logFcmDiagnostics(): Promise<void> {
  const supported = await isSupported();
  const swApi = "serviceWorker" in navigator;
  let permission: NotificationPermissionState = "unsupported";
  if ("Notification" in window) {
    permission = Notification.permission as NotificationPermissionState;
  }

  console.info("[FCM] Diagnostics:", {
    messagingSupported: supported,
    serviceWorkerApi: swApi,
    notificationPermission: permission,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "n/a",
  });

  if (!supported || !swApi) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration("/");
    console.info("[FCM] Service worker registration:", {
      scope: registration?.scope,
      active: Boolean(registration?.active),
      waiting: Boolean(registration?.waiting),
      installing: Boolean(registration?.installing),
    });
  } catch (error: unknown) {
    logUnknownError("[FCM] getRegistration failed:", error);
  }
}
