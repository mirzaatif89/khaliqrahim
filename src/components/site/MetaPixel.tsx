import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { contentQuery } from "@/lib/queries";
import { configureMetaPixel, trackMetaEvent } from "@/lib/meta-pixel";

export function MetaPixel() {
  const { data } = useSuspenseQuery(contentQuery);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const previous = useRef({ pixelId: "", path: "" });
  const pixelId = data.clinic.meta_pixel_id.trim();
  const verification = data.clinic.meta_domain_verification.trim();

  useEffect(() => {
    configureMetaPixel(pixelId);
    if (pixelId && previous.current.pixelId === pixelId && previous.current.path !== path) {
      trackMetaEvent("PageView");
    }
    previous.current = { pixelId, path };
  }, [pixelId, path]);

  useEffect(() => {
    if (!verification) return;
    const tag = document.head.querySelector<HTMLMetaElement>('meta[name="facebook-domain-verification"]') ?? document.createElement("meta");
    tag.name = "facebook-domain-verification";
    tag.content = verification;
    if (!tag.isConnected) document.head.appendChild(tag);
    return () => tag.remove();
  }, [verification]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href*="wa.me"], a[href*="whatsapp.com"], a[href^="whatsapp:"]');
      if (link) trackMetaEvent("Contact");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
