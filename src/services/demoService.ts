/**
 * The demonstration accounts live in the sample data (data/dev/demo.ts), so they exist in development
 * and in a presentation build from the first visit. Loading them again clears everything saved on this
 * device first, so the starting point is always the same.
 */
import { DEMO_PASSWORD, DEMO_PEOPLE } from '../data/dev/demo';
import { db, ServiceError } from './db';
import { reviewService } from './reviewService';

export { DEMO_PASSWORD, DEMO_PEOPLE };

export const demoService = {
  async load(): Promise<void> {
    if (!__DEMO__) throw new ServiceError('Demonstration accounts are not part of this build.');
    await reviewService.reset();
    db.read();
  },
};
