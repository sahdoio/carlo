/** Port for the current time, so use cases that depend on it can be tested. */
export interface Clock {
  now(): Date;
}

export const CLOCK = Symbol('Clock');
