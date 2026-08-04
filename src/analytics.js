const key = import.meta.env.VITE_POSTHOG_KEY;
const host = import.meta.env.VITE_POSTHOG_HOST;

if (import.meta.env.DEV && (!key || !host)) {
  throw new Error(
    `${!key ? "VITE_POSTHOG_KEY" : "VITE_POSTHOG_HOST"} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${!key ? "VITE_POSTHOG_KEY" : "VITE_POSTHOG_HOST"} is configured`,
  );
}

const enabled = Boolean(key && host) && import.meta.env.PROD;

let client = null;
let loading = null;
const pending = [];

export function startAnalytics() {
  if (!enabled || loading) return;
  loading = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        defaults: "2026-06-25",
        capture_exceptions: true,
      });
      client = posthog;
      for (const [event, properties] of pending) posthog.capture(event, properties);
      pending.length = 0;
    })
    .catch(() => {});
}

export function track(event, properties) {
  if (!enabled) return;
  if (client) client.capture(event, properties);
  else pending.push([event, properties]);
}
