"use client";

import { useEffect, useRef } from "react";

import { usePathname } from "next/navigation";

import { trackAnalyticsEvent, trackPageView } from "@/features/analytics/services/track-analytics-event.client";
import { publicAnalyticsPage } from "@/features/analytics/utils/public-analytics-page";

export function AnalyticsPageTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (lastPath.current === pathname || window.location.pathname !== pathname) return;
    lastPath.current = pathname;
    trackPageView();
    const contentType = publicAnalyticsPage(pathname)?.contentType;
    if (contentType) {
      trackAnalyticsEvent("content_viewed", { content_path: pathname, content_type: contentType });
    }
  }, [pathname]);

  return null;
}
