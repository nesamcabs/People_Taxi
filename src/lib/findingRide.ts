// "Ride now" while no driver has accepted it yet. Until one does, it is still being found: it is not listed as an
// upcoming booking, and the Local / Rental sheet shows its search instead of a new booking.
import type { TripRecord } from '@core/types';
import { isLocalBooking } from '@core/utils/localTrip';
import { wasScheduled } from '@/lib/schedule';

/** A pickup within this long of booking is "Ride now" (unless the rider chose that time themselves). */
const RIDE_NOW_WINDOW_MS = 45 * 60 * 1000;
/** A search left open this long past its pickup is listed with the bookings again, so it can never be lost from sight. */
const STALE_AFTER_MS = 2 * 60 * 60 * 1000;
const SEARCHING: TripRecord['phase'][] = ['awaiting_review', 'arranging', 'partner_confirmed'];

/** Ride now: a Local / Rental ride booked for the earliest pickup. */
export function isRideNow(t: TripRecord): boolean {
  return isLocalBooking(t) && !wasScheduled(t.id) && !!t.scheduledAt && !!t.createdAt && t.scheduledAt.getTime() - t.createdAt.getTime() <= RIDE_NOW_WINDOW_MS;
}

export function isFindingRide(t: TripRecord, now = Date.now()): boolean {
  if (t.status === 'Cancelled' || t.status === 'Rejected' || t.status === 'Completed') return false;
  return SEARCHING.includes(t.phase) && isRideNow(t) && now - t.scheduledAt!.getTime() < STALE_AFTER_MS;
}
