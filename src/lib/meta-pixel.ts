type PixelParams = Record<string, string | number | Array<string | { id: string; quantity: number; item_price?: number }> | undefined>;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[][]; loaded?: boolean; version?: string; push?: (...args: unknown[]) => void };
    _fbq?: Window["fbq"];
  }
}

let activePixelId = "";
const initializedPixels = new Set<string>();

function loadPixelLibrary() {
  if (window.fbq) return;

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else (fbq.queue ??= []).push(args);
  }) as NonNullable<Window["fbq"]>;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

export function configureMetaPixel(pixelId: string) {
  activePixelId = pixelId.trim();
  if (!/^\d+$/.test(activePixelId)) return;

  loadPixelLibrary();
  if (initializedPixels.has(activePixelId)) return;

  window.fbq?.("init", activePixelId);
  initializedPixels.add(activePixelId);
  trackMetaEvent("PageView");
}

export function trackMetaEvent(event: string, params?: PixelParams) {
  if (!activePixelId || !/^\d+$/.test(activePixelId)) return;
  window.fbq?.("trackSingle", activePixelId, event, params);
}
