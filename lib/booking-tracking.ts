import { trackEvent, trackMeta, markTrackedOnce } from "./analytics";

const BOOKING_KEY = "fiscalio_booking_tracked";

export interface BookingContext {
  page?: string;
  placement?: string;
  signupSource?: string;
}

export function trackBookingOnce(
  source: string,
  bookingUid: string,
  { page = "demo-resico", placement, signupSource }: BookingContext = {},
): void {
  if (markTrackedOnce(BOOKING_KEY)) return;
  trackEvent("demo_booked", {
    page,
    source,
    booking_uid: bookingUid,
    ...(placement && { placement }),
    ...(signupSource && { signup_source: signupSource }),
  });
  trackMeta("Schedule", { content_name: "demo-resico" }, bookingUid);
}
