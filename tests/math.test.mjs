import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/calculators/math.js';

const near = (a, b, tol = 1) => assert.ok(Math.abs(a - b) <= tol, `${a} !≈ ${b}`);

test('EMI matches standard formula (₹10L, 10%, 10y = ₹13,215)', () => {
  near(m.emi(1000000, 10, 120), 13215.07, 0.1);
  const a = m.amortisationByYear(1000000, 10, 10);
  near(a.rows.at(-1).balance, 0, 1);
  near(a.rows.reduce((s, r) => s + r.principal, 0), 1000000, 1);
});
test('SIP FV end-of-month (₹10k, 12%, 10y ≈ ₹23.00L, same as existing SIP widget)', () => near(m.sipFutureValue(10000, 12, 120), 2300387, 5));
test('FD quarterly (₹1L, 7%, 5y ≈ ₹1,41,478)', () => near(m.fdMaturity(100000, 7, 5, 4), 141478, 2));
test('RD quarterly (₹1000/mo, 7%, 12 mo ≈ ₹12,462, bank method)', () => near(m.rdMaturity(1000, 7, 12), 12462, 10));
test('PPF (₹1.5L, 7.1%, 15y ≈ ₹40.68L)', () => near(m.ppfMaturity(150000, 7.1, 15), 4068209, 50));
test('CAGR 1L -> 2L in 5y ≈ 14.87%', () => near(m.cagr(100000, 200000, 5), 14.87, 0.01));
test('Inflation 1L @6% 10y ≈ 1.79L', () => near(m.inflate(100000, 6, 10), 179085, 2));
test('SWP sustainable withdrawal exhausts corpus exactly', () => {
  const r = m.swp(1000000, 0, 8, 10);
  const r2 = m.swp(1000000, r.sustainable, 8, 10);
  near(r2.finalBalance, 0, 5);
  const r3 = m.swp(1000000, 50000, 8, 10);
  assert.ok(r3.exhaustedAt && r3.exhaustedAt < 24);
});
test('NPS annuity split', () => {
  const r = m.nps({ age: 30, monthly: 10000, annualReturn: 10, annuityPct: 40, annuityRate: 6 });
  near(r.lumpsum + r.annuityCorpus, r.corpus, 1);
  near(r.pension, r.annuityCorpus * 0.06 / 12, 1);
});
test('Retirement: zero gap when savings already enough', () => {
  const r = m.retirementPlan({ currentAge: 30, retireAge: 60, lifeExpectancy: 85, monthlyExpenses: 10000, inflation: 6, preReturn: 12, postReturn: 8, savings: 50000000 });
  assert.equal(r.sip, 0);
  const r2 = m.retirementPlan({ currentAge: 30, retireAge: 60, lifeExpectancy: 85, monthlyExpenses: 50000, inflation: 6, preReturn: 12, postReturn: 8, savings: 0 });
  near(m.sipFutureValue(r2.sip, 12, 360), r2.corpus, 50);
});
