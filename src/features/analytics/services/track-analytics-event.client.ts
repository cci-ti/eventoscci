"use client";

import type { AnalyticsEventName, AnalyticsParameterValue } from "@/features/analytics/types/analytics.types";
import { buildSafeAnalyticsEvent } from "@/features/analytics/utils/analytics-event";
import { analyticsPageFields, publicAnalyticsPage } from "@/features/analytics/utils/public-analytics-page";

export function trackPageView() {
  sendPublicEvent("page_view", {});
}

function sendPublicEvent(name: AnalyticsEventName | "page_view", parameters: Record<string, AnalyticsParameterValue>) {
  if (typeof window === "undefined") return;
  const page = publicAnalyticsPage(window.location.pathname);
  if (!page) return;
  if ("content_path" in parameters) parameters.content_path = page.path;
  const frame = document.querySelector<HTMLIFrameElement>("#cci-analytics");
  frame?.contentWindow?.gtag?.("event", name, {
    ...parameters,
    ...analyticsPageFields(window.location.origin, page.path),
  });
}

export function trackAnalyticsEvent(
  name: AnalyticsEventName,
  parameters: Record<string, AnalyticsParameterValue>,
): void {
  const event = buildSafeAnalyticsEvent(name, parameters);
  // Public slugs already identify the activity without sending database IDs.
  delete event.parameters.activity_id;
  sendPublicEvent(event.name, event.parameters);
}
