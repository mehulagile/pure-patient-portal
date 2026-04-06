/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/12.11.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.11.0/firebase-messaging-compat.js");

const SW_VERSION = "fcm-sw-v2";

firebase.initializeApp({
  apiKey: "AIzaSyBR3--n-YXFoww7idZAmQawL_VkUCjru4I",
  authDomain: "pureai-d8a57.firebaseapp.com",
  projectId: "pureai-d8a57",
  storageBucket: "pureai-d8a57.firebasestorage.app",
  messagingSenderId: "250629514126",
  appId: "1:250629514126:web:58c187cc744fedc80efadf",
});

const messaging = firebase.messaging();

async function notifyOpenClients(payload) {
  try {
    const clientsList = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    clientsList.forEach((client) => {
      client.postMessage({
        type: "FCM_BACKGROUND_MESSAGE",
        payload: {
          notification: payload?.notification || {},
          data: payload?.data || {},
          messageId: payload?.messageId || "",
        },
      });
    });
  } catch (error) {
    console.error("[FCM-SW] Failed to notify clients:", error);
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "PING_SW") {
    console.info("[FCM-SW] Alive:", SW_VERSION);
  }
});

self.addEventListener("install", () => {
  console.info("[FCM-SW] Install:", SW_VERSION);
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.info("[FCM-SW] Activate:", SW_VERSION);
  event.waitUntil(self.clients.claim());
});

messaging.onBackgroundMessage((payload) => {
  console.info("[FCM-SW] Background payload received:", payload);
  const notificationTitle =
    payload.notification?.title ||
    payload.data?.title ||
    "New notification";
  const notificationOptions = {
    body: payload.notification?.body || payload.data?.body || "",
    icon: "/pure-logo.svg",
    badge: "/pure-logo.svg",
    requireInteraction: true,
    data: payload.data || {},
  };

  self.registration
    .showNotification(notificationTitle, notificationOptions)
    .then(() => {
      console.info("[FCM-SW] Notification displayed from onBackgroundMessage.");
      void notifyOpenClients(payload);
    })
    .catch((error) => {
      console.error("[FCM-SW] showNotification failed:", error);
    });
});

self.addEventListener("push", (event) => {
  if (!event.data) {
    console.warn("[FCM-SW] Push event without payload.");
    return;
  }

  let payload = null;
  try {
    payload = event.data.json();
  } catch (error) {
    console.warn("[FCM-SW] Push payload is not JSON:", error);
    return;
  }

  console.info("[FCM-SW] Raw push payload:", payload);

  const title =
    payload?.notification?.title ||
    payload?.data?.title ||
    "New notification";
  const body =
    payload?.notification?.body ||
    payload?.data?.body ||
    "";

  event.waitUntil(
    self.registration
      .showNotification(title, {
        body,
        icon: "/pure-logo.svg",
        badge: "/pure-logo.svg",
        requireInteraction: true,
        data: payload?.data || {},
      })
      .then(() => notifyOpenClients(payload))
  );
});
