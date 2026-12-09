/** The demonstration accounts must work from the first visit, with no reset. */
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_PASSWORD, DEMO_PEOPLE } from '../data/dev/demo';
import { enquiryStatus } from '../domain/enquiry';
import { accountService } from './accountService';
import { db } from './db';
import { enquiryService } from './enquiryService';
import { propertyService } from './propertyService';

beforeEach(() => {
  db.reset();
  accountService.signOut();
});

describe('demonstration accounts', () => {
  it('lets every demonstration person sign in with the shared password', async () => {
    for (const p of DEMO_PEOPLE) {
      expect(await accountService.signIn(p.email, DEMO_PASSWORD), p.email).toBe(true);
      accountService.signOut();
    }
  });
  it('refuses a wrong password', async () => {
    expect(await accountService.signIn(DEMO_PEOPLE[0].email, 'not-the-password')).toBe(false);
  });
  it('gives the buyer one answered and one unanswered enquiry', async () => {
    await accountService.signIn(DEMO_PEOPLE[0].email, DEMO_PASSWORD);
    const states = enquiryService.mine().map((e) => enquiryStatus(e)).sort();
    expect(states).toEqual(['Awaiting reply', 'Replied']);
  });
  it('shows the agent the enquiry to answer and lets them reply', async () => {
    await accountService.signIn('ogunleye.agent@example.com', DEMO_PASSWORD);
    const waiting = enquiryService.mine().filter((e) => enquiryStatus(e) === 'Awaiting reply');
    expect(waiting).toHaveLength(1);
    enquiryService.reply(waiting[0]!.id, 'The price is negotiable.');
    expect(enquiryStatus(enquiryService.get(waiting[0]!.id)!)).toBe('Replied');
  });
  it('gives each demonstration seller verified listings', async () => {
    await accountService.signIn('amina.owner@example.com', DEMO_PASSWORD);
    expect(accountService.current()?.verification).toBe('verified');
    expect(propertyService.mine().length).toBeGreaterThanOrEqual(2);
  });
});
