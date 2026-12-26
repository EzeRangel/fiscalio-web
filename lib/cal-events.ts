import { getCalApi } from "@calcom/embed-react";
import { markTrackedOnce, trackEvent } from "./analytics";
import { trackBookingOnce, type BookingContext } from "./booking-tracking";

export const CAL_NAMESPACE = "demo-fiscalio";
export const CAL_LINK = "ezerangel/demo-fiscalio";

const GRACIAS_PATH = "/demo-resico/gracias";
const REDIRECT_DELAY_MS = 800;
const CALENDAR_VIEW_KEY = "fiscalio_calendar_view";

interface CalContext extends BookingContext {
  calendarViewKey?: string;
}

let context: CalContext = { placement: "hero" };
let listenersRegistered = false;
let redirectScheduled = false;

export function setCalContext(next: CalContext): void {
  context = next;
}

export async function prepareCal(options: { forwardQueryParams: boolean }) {
  const cal = await getCalApi({ namespace: CAL_NAMESPACE });
  if (window.Cal) {
    window.Cal.config = {
      ...window.Cal.config,
      forwardQueryParams: options.forwardQueryParams,
    };
  }
  cal("ui", { hideEventTypeDetails: false, layout: "month_view" });

  if (listenersRegistered) return;
  listenersRegistered = true;

  cal("on", {
    action: "linkReady",
    callback: () => {
      if (markTrackedOnce(context.calendarViewKey ?? CALENDAR_VIEW_KEY)) return;
      trackEvent("calendar_view", {
        placement: context.placement,
        ...(context.signupSource && { signup_source: context.signupSource }),
      });
    },
  });

  cal("on", {
    action: "bookingSuccessfulV2",
    callback: (event) => {
      const uid = event.detail.data.uid;
      if (uid) trackBookingOnce("embed", uid, context);
      if (redirectScheduled) return;
      redirectScheduled = true;
      window.setTimeout(() => {
        if (window.location.pathname === GRACIAS_PATH) return;
        const query = uid ? `?uid=${encodeURIComponent(uid)}` : "";
        window.location.assign(`${GRACIAS_PATH}${query}`);
      }, REDIRECT_DELAY_MS);
    },
  });
}
