import { SITE } from '@/lib/site';

const storageKey = 'cookiePrefs';
const changedEvent = 'cookie-preferences-changed';
const disableKey = `ga-disable-${SITE.ga4Id}` as const;
const analyticsConsent = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'granted',
};

type AnalyticsWindow = Window & {
  [disableKey]?: boolean;
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
};

let tag: HTMLScriptElement | undefined;

export function readAnalyticsPreference(): boolean | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null')?.analytics;
    return typeof value === 'boolean' ? value : null;
  } catch {
    return null;
  }
}

function syncAnalytics(allowed: boolean) {
  const analyticsWindow: AnalyticsWindow = window;
  analyticsWindow[disableKey] = !allowed;

  if (!allowed) {
    if (tag) {
      tag.remove();
      // End the document containing the loaded tag after disabling measurement.
      window.location.reload();
    }
    return;
  }
  if (tag) return;

  const dataLayer = (analyticsWindow.dataLayer ??= []);
  const gtag = (analyticsWindow.gtag = function (..._args: unknown[]) {
    dataLayer.push(arguments);
  });
  gtag('consent', 'default', analyticsConsent);
  gtag('js', new Date());
  gtag('config', SITE.ga4Id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${SITE.ga4Id}`;
  document.head.append(tag);
}

export function saveAnalyticsPreference(allowed: boolean): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ analytics: allowed, marketing: false }));
  } catch {
    if (!allowed) {
      const analyticsWindow: AnalyticsWindow = window;
      analyticsWindow[disableKey] = true;
      tag?.remove();
    }
    return false;
  }

  window.dispatchEvent(new Event(changedEvent));
  return true;
}

export function subscribeToAnalyticsPreference(onChange: (choice: boolean | null) => void) {
  function update() {
    const preference = readAnalyticsPreference();
    syncAnalytics(preference === true);
    onChange(preference);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) update();
  }

  update();
  window.addEventListener(changedEvent, update);
  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', update);
  return () => {
    window.removeEventListener(changedEvent, update);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', update);
  };
}
