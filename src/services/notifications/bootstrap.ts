import {
  getFirebaseFcmToken,
  initializeFirebaseNotifications,
  logFcmDiagnostics,
  onFirebaseForegroundMessage,
} from "./firebaseMessaging";
import toast from "react-hot-toast";

let unsubscribeForegroundListener: (() => void) | null = null;
let foregroundListenerPromise: Promise<void> | null = null;
let isSwMessageListenerAttached = false;
const seenNotificationIds = new Set<string>();

interface SwNotificationPayload {
  notification?: {
    title?: string;
    body?: string;
  };
  data?: Record<string, string>;
  messageId?: string;
}

interface SwNotificationMessage {
  type: "FCM_BACKGROUND_MESSAGE";
  payload: SwNotificationPayload;
}

function getNotificationId(payload: SwNotificationPayload): string {
  if (payload.messageId) {
    return payload.messageId;
  }

  const title = payload.notification?.title ?? payload.data?.title ?? "";
  const body = payload.notification?.body ?? payload.data?.body ?? "";
  return `${title}:${body}`;
}

function showInAppNotification(title: string, body: string): void {
  toast.success(`${title}${body ? ` - ${body}` : ""}`, {
    id: `fcm-toast-${title}-${body}`,
    duration: 5000,
  });
}

function showBrowserNotification(title: string, body: string): void {
  if (!("Notification" in window)) {
    return;
  }
  if (Notification.permission !== "granted") {
    return;
  }

  void new Notification(title, { body, icon: "/pure-logo.svg" });
}

function attachServiceWorkerMessageListener(): void {
  if (isSwMessageListenerAttached || !("serviceWorker" in navigator)) {
    return;
  }

  navigator.serviceWorker.addEventListener("message", (event: MessageEvent<SwNotificationMessage>) => {
    if (event.data?.type !== "FCM_BACKGROUND_MESSAGE") {
      return;
    }

    const payload = event.data.payload;
    const notificationId = getNotificationId(payload);
    if (seenNotificationIds.has(notificationId)) {
      return;
    }
    seenNotificationIds.add(notificationId);

    const title = payload.notification?.title ?? payload.data?.title ?? "New notification";
    const body = payload.notification?.body ?? payload.data?.body ?? "";
    showInAppNotification(title, body);
    console.info("[FCM] In-app popup shown for background push:", payload);
  });

  isSwMessageListenerAttached = true;
}

export async function startForegroundNotificationListener(): Promise<void> {
  if (foregroundListenerPromise) {
    return foregroundListenerPromise;
  }

  foregroundListenerPromise = (async () => {
    await logFcmDiagnostics();
    await initializeFirebaseNotifications();
    attachServiceWorkerMessageListener();

    if (unsubscribeForegroundListener) {
      return;
    }

    const unsubscribe = await onFirebaseForegroundMessage((payload) => {
      console.info("[FCM] Foreground payload received:", payload);
      const title = payload.notification?.title ?? payload.data?.title ?? "New notification";
      const body = payload.notification?.body ?? payload.data?.body ?? "";
      showBrowserNotification(title, body);
      showInAppNotification(title, body);
    });
    unsubscribeForegroundListener = unsubscribe;
    console.info("[FCM] Foreground onMessage listener registered.");

    window.addEventListener(
      "beforeunload",
      () => {
        if (unsubscribeForegroundListener) {
          unsubscribeForegroundListener();
          unsubscribeForegroundListener = null;
        }
        foregroundListenerPromise = null;
      },
      { once: true }
    );
  })();

  return foregroundListenerPromise;
}

export async function bootstrapNotifications(): Promise<string | null> {
  await startForegroundNotificationListener();

  return getFirebaseFcmToken();
}
