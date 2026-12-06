/** Test data for the Dynamic Elements module. Verified against the live app (docs/APP-ANALYSIS.md). */

/**
 * Timings the app uses on purpose. Timeouts in tests are derived from these — never sleeps.
 * The margin covers network and rendering on a slow CI machine.
 */
export const TIMINGS = {
  delayedElementMs: 3_000,
  slowElementMs: 7_000,
  toastLifetimeMs: 3_000,
  marginMs: 3_000,
} as const;

export const APPEAR_DISAPPEAR = {
  delayed: 'Element appeared!',
  slow: 'Finally loaded after 7 seconds',
  spinner: 'Loading...',
  loaded: 'Loading complete!',
  toast: '✓ Draft saved',
  toBeRemoved: 'This element will disappear.',
  toBeHidden: 'This element will be hidden.',
} as const;

export const ACTIONABILITY = {
  orderSubmitted: 'Order submitted',
  reportExported: 'Report exported',
  offerClaimed: 'Offer claimed',
  termsAccepted: 'Terms accepted',
} as const;

export const PROGRESS = {
  completed: 'Completed',
  stoppedAt: (percent: number) => `Stopped at ${percent}%`,
  /** The brief: stop it at 70 % or more. It moves 5 % per 200 ms, so the click may land a step or two later. */
  stopFrom: 70,
  stopBy: 95,
} as const;
