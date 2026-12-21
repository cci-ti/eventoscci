"use client";

import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";

import { AnalyticsPageTracker } from "@/features/analytics/components/GoogleAnalytics/AnalyticsPageTracker";
import type { GoogleAnalyticsProps } from "@/features/analytics/types/analytics.types";
import { publicAnalyticsPage } from "@/features/analytics/utils/public-analytics-page";

export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  const path = usePathname();
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId) || !publicAnalyticsPage(path)) return null;
  return <PublicTracker measurementId={measurementId} />;
}

// Keep the tag out of the application's document. Its automatic history and
// form listeners cannot observe client-side navigation into private pages.
function PublicTracker({ measurementId }: { measurementId: string }) {
  const [ready, setReady] = useState(false);
  // The server-rendered frame may finish loading before React attaches onLoad.
  const checkFrame = useCallback((frame: HTMLIFrameElement | null) => {
    if (frame?.contentWindow?.gtag) setReady(true);
  }, []);
  return (
    <>
      <iframe
        hidden
        id="cci-analytics"
        ref={checkFrame}
        onLoad={(event) => checkFrame(event.currentTarget)}
        referrerPolicy="no-referrer"
        title="Analítica de páginas públicas"
        srcDoc={`<!doctype html><base href="/"><meta name="referrer" content="no-referrer"><script>
          window.dataLayer=[];
          function gtag(){dataLayer.push(arguments)}
          gtag('js',new Date());
          gtag('config','${measurementId}',{send_page_view:false,page_referrer:'',page_location:window.origin+'/'});
          const script=document.createElement('script');
          script.src='https://www.googletagmanager.com/gtag/js?id=${measurementId}';
          document.head.appendChild(script);
        </script>`}
      />
      {ready ? <AnalyticsPageTracker /> : null}
    </>
  );
}
