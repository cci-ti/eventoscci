import { trackAnalyticsEvent } from "@/features/analytics/services/track-analytics-event.client";
import type { ActivityRegistrationContext } from "@/features/registrations/types/registration.types";

type Stage = "validation" | "server" | "network";

export function createRegistrationTracker(
  activity: Pick<ActivityRegistrationContext, "type" | "isFree">,
  flow: "individual" | "group",
  dispatch = trackAnalyticsEvent,
) {
  function send(...args: Parameters<typeof trackAnalyticsEvent>) {
    // Optional analytics must never interrupt validation or navigation.
    try { dispatch(...args); } catch { /* Analytics unavailable. */ }
  }
  let started = false;
  let completed = false;
  let attempting = false;
  const fields = { activity_type: activity.type, is_free: activity.isFree, registration_flow: flow };
  function start() {
    if (started) return;
    started = true;
    send("registration_started", fields);
  }
  return {
    start,
    attempt() {
      start();
      if (completed || attempting) return;
      attempting = true;
      send("registration_attempted", fields);
    },
    reject(stage: Stage) {
      if (!attempting) return;
      attempting = false;
      send("registration_rejected", { ...fields, rejection_stage: stage });
    },
    complete(registrationType: "general" | "member", profile?: "professional" | "student") {
      if (completed || !attempting) return;
      completed = true;
      attempting = false;
      send("registration_completed", { ...fields, registration_type: registrationType,
        ...(profile ? { participant_profile: profile } : {}) });
    },
  };
}
