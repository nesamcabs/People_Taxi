import { describe, expect, it } from 'vitest';
import type { TripRecord } from '@core/types';
import { isFindingRide } from './findingRide';

const booked = new Date('2026-11-30T10:00:00+05:30');
const ride = (over: Partial<TripRecord> = {}) =>
  ({ id: 'r1', tripType: 'One Way', service: 'Local', distanceKm: 8, status: 'Pending', phase: 'awaiting_review', createdAt: booked, scheduledAt: new Date(booked.getTime() + 5 * 60_000), ...over }) as TripRecord;
const soon = booked.getTime() + 60_000;

describe('a Ride now still being found', () => {
  it('is one until a driver accepts it', () => {
    for (const phase of ['awaiting_review', 'arranging', 'partner_confirmed'] as const) expect(isFindingRide(ride({ phase }), soon)).toBe(true);
    for (const phase of ['driver_assigned', 'driver_en_route', 'driver_arrived', 'in_trip'] as const) expect(isFindingRide(ride({ phase, status: 'Assigned' }), soon)).toBe(false);
  });

  it('is not a cancelled, scheduled or outstation booking', () => {
    expect(isFindingRide(ride({ status: 'Cancelled', phase: 'cancelled' }), soon)).toBe(false);
    expect(isFindingRide(ride({ scheduledAt: new Date(booked.getTime() + 3 * 3600_000) }), soon)).toBe(false);
    expect(isFindingRide(ride({ service: 'Outstation', distanceKm: 120 }), soon)).toBe(false);
  });

  it('is listed with the bookings again when left open long past its pickup', () => {
    expect(isFindingRide(ride(), booked.getTime() + 3 * 3600_000)).toBe(false);
  });
});
