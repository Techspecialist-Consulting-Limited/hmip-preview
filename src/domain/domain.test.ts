import { describe, expect, it } from 'vitest';
import { loanProgrammes } from '../data/loanProgrammes';
import { validateRegistration } from './account';
import { listingService } from '../services/listingService';
import { formatNairaShort, parseAmount } from './format';
import { HOMES } from './listing';
import { affordability, loanFromRepayment, monthlyRepayment, REPAYMENT_SHARE, repaymentTotals } from './loans';

const [nhf, mreif] = loanProgrammes as [(typeof loanProgrammes)[0], (typeof loanProgrammes)[0]];

describe('loan maths', () => {
  it('matches the standard annuity figure', () => {
    // ₦10m at 6% over 20 years
    expect(monthlyRepayment(10_000_000, 0.06, 20)).toBeCloseTo(71_643.11, 1);
  });
  it('is reversible', () => {
    expect(loanFromRepayment(monthlyRepayment(25e6, 0.0975, 15), 0.0975, 15)).toBeCloseTo(25e6, 0);
  });
});

describe('repayment totals', () => {
  it('splits what is repaid into the loan and its interest', () => {
    const t = repaymentTotals(10_000_000, 0.06, 20);
    expect(t.total).toBeCloseTo(t.monthly * 240, 4);
    expect(t.interest).toBeCloseTo(t.total - 10_000_000, 4);
    expect(t.interest).toBeGreaterThan(0);
  });
  it('has no interest at a zero rate', () => {
    expect(repaymentTotals(1_200_000, 0, 10).interest).toBeCloseTo(0, 6);
  });
});

describe('affordability', () => {
  it('assumes no deposit when savings are not given', () => {
    const r = affordability(450_000, nhf);
    expect(r.withSavings).toBeUndefined();
    expect(r.monthlyAtBorrow).toBeCloseTo(450_000 * REPAYMENT_SHARE, 0);
    expect(r.reachDeposit / r.reachPrice).toBeCloseTo(nhf.minDepositShare, 6);
  });
  it('lets small savings limit the price, and reports the shortfall', () => {
    const r = affordability(450_000, nhf, 1_000_000);
    expect(r.withSavings!.price).toBeCloseTo(10_000_000, 0);
    expect(r.withSavings!.loan).toBeCloseTo(9_000_000, 0);
    expect(r.withSavings!.shortfall).toBeCloseTo(r.reachDeposit - 1_000_000, 0);
  });
  it('adds larger savings on top of the full loan', () => {
    const r = affordability(450_000, nhf, 20e6);
    expect(r.withSavings!.price).toBeCloseTo(r.borrow + 20e6, 0);
    expect(r.withSavings!.shortfall).toBe(0);
  });
  it('flags savings too small for the smallest loan', () => {
    const r = affordability(1_000_000, mreif, 500_000);
    expect(r.withSavings!.status).toBe('deposit-too-small');
    expect(r.withSavings!.smallestDeposit).toBeCloseTo(1_111_111, 0);
  });
  it('caps borrowing at the programme maximum', () => {
    const r = affordability(5_000_000, nhf);
    expect(r.borrow).toBe(nhf.maxLoan);
    expect(r.cappedByProgramme).toBe(true);
  });
  it('flags incomes below the programme minimum', () => {
    expect(affordability(100_000, mreif).status).toBe('below-minimum');
    expect(affordability(0, nhf).status).toBe('below-minimum');
  });
  it('never exceeds the programme term', () => {
    expect(affordability(450_000, mreif, 0, 35).borrow).toBeCloseTo(affordability(450_000, mreif, 0, 20).borrow, 6);
  });
});

describe('registration', () => {
  const buyer = { role: 'buyer', name: 'Ada Obi', email: 'ada@example.com', phone: '0803 123 4567', password: 'long-enough' } as const;
  it('accepts a complete buyer', () => expect(validateRegistration({ ...buyer })).toEqual({}));
  it('asks sellers only for their category at registration', () => {
    expect(Object.keys(validateRegistration({ ...buyer, role: 'seller' }))).toEqual(['category']);
    expect(validateRegistration({ ...buyer, role: 'seller', category: 'Estate agent' })).toEqual({});
  });
  it('rejects bad contact details', () => {
    expect(Object.keys(validateRegistration({ ...buyer, email: 'x', phone: '123', password: 'short' }))).toEqual(['email', 'phone', 'password']);
  });
});

describe('listings', () => {
  it('shows only published listings', async () => {
    const all = await listingService.search();
    expect(all).toHaveLength(23);
    expect(await listingService.get('hm-113')).toBeUndefined();
  });
  it('combines filters and sorts', async () => {
    const found = await listingService.search({ state: 'Lagos', transaction: 'For sale', maxPrice: 80e6, sort: 'price-low' });
    expect(found.map((l) => l.id)).toEqual(['hm-119', 'hm-104', 'hm-120', 'hm-118', 'hm-105']);
  });
  it('keeps rentals, land and commercial space out of homes to buy', async () => {
    const homes = await listingService.search({ transaction: 'For sale', type: HOMES });
    expect(homes.every((l) => l.transaction === 'For sale' && (l.type === 'House' || l.type === 'Apartment'))).toBe(true);
  });
  it('filters by place, size and features together', async () => {
    const found = await listingService.search({ lga: 'Abuja Municipal', minSize: 150, amenities: ['Staff quarters'] });
    expect(found.map((l) => l.id)).toEqual(['hm-103']);
  });
  it('excludes properties without bedrooms when bedrooms are asked for', async () => {
    const found = await listingService.search({ minBedrooms: 1 });
    expect(found.some((l) => l.type === 'Land')).toBe(false);
  });
  it('searches words in any order, and by reference', async () => {
    expect((await listingService.search({ text: 'mowe bungalow' })).map((l) => l.id)).toEqual(['hm-106']);
    expect((await listingService.search({ text: 'HMIP-000116' })).map((l) => l.id)).toEqual(['hm-116']);
  });
});

describe('formatting', () => {
  it('never rounds a price up', () => expect(formatNairaShort(29_990_000)).toBe('₦29.9m'));
  it('reads typed amounts', () => {
    expect(parseAmount('₦450,000')).toBe(450_000);
    expect(parseAmount('abc')).toBe(0);
  });
});

describe('unusual input', () => {
  it('reads negative, empty and unreadable amounts as zero', () => {
    for (const text of ['-500000', '', '   ', '₦', 'abc', '--5', 'Infinity', '1e999']) expect(parseAmount(text)).toBe(0);
  });
  it('never produces a negative or non-finite repayment', () => {
    for (const [loan, years] of [[0, 20], [-5, 20], [1_000_000, 0], [1_000_000, -3], [Number.MAX_SAFE_INTEGER, 30], [1, 30]] as const) {
      const t = repaymentTotals(loan, nhf.annualRate, years);
      for (const n of [t.monthly, t.total, t.interest]) expect(Number.isFinite(n) && n >= 0).toBe(true);
    }
  });
  it('gives no borrowing power for zero or negative income', () => {
    for (const income of [0, -100_000]) expect(affordability(income, nhf).status).toBe('below-minimum');
  });
  it('keeps affordability finite for very large income and savings', () => {
    const a = affordability(1e12, nhf, 1e15);
    for (const n of [a.borrow, a.reachPrice, a.withSavings?.price ?? 0]) expect(Number.isFinite(n)).toBe(true);
    expect(a.borrow).toBeLessThanOrEqual(nhf.maxLoan);
  });
  it('shows the same price in short form for any size', () => {
    expect(formatNairaShort(999_999)).toBe('₦999,999');
    expect(formatNairaShort(1_000_000)).toBe('₦1m');
    expect(formatNairaShort(2_500_000_000)).toBe('₦2.5bn');
  });
});
