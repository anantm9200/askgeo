// Pure financial math used by the new calculators. No React, easy to test.

export const emi = (principal, annualRate, months) => {
  const r = annualRate / 12 / 100;
  if (!months) return 0;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
};

export const amortisationByYear = (principal, annualRate, years) => {
  const months = Math.round(years * 12);
  const r = annualRate / 12 / 100;
  const pay = emi(principal, annualRate, months);
  let balance = principal;
  const rows = [];
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const princ = Math.min(pay - interest, balance);
    balance = Math.max(0, balance - princ);
    const yi = Math.ceil(m / 12) - 1;
    if (!rows[yi]) rows[yi] = { year: yi + 1, principal: 0, interest: 0, balance: 0 };
    rows[yi].principal += princ;
    rows[yi].interest += interest;
    rows[yi].balance = balance;
  }
  return { emi: pay, rows, totalPaid: pay * months, totalInterest: pay * months - principal };
};

export const sipFutureValue = (monthly, annualRate, months) => {
  const r = annualRate / 12 / 100;
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r);
};

export const sipForTarget = (target, annualRate, months) => {
  const r = annualRate / 12 / 100;
  if (!months || target <= 0) return 0;
  if (r === 0) return target / months;
  return (target * r) / (Math.pow(1 + r, months) - 1);
};

export const swp = (corpus, withdrawal, annualRate, years) => {
  const r = annualRate / 12 / 100;
  const months = Math.round(years * 12);
  let balance = corpus;
  let withdrawn = 0;
  let exhaustedAt = null;
  for (let m = 1; m <= months; m++) {
    balance *= 1 + r;
    const w = Math.min(withdrawal, balance);
    balance -= w;
    withdrawn += w;
    if (balance <= 0.5 && exhaustedAt === null) {
      exhaustedAt = m;
      balance = 0;
      break;
    }
  }
  // Largest withdrawal that exactly depletes the corpus over the period.
  const sustainable = r === 0 ? corpus / months : (corpus * r) / (1 - Math.pow(1 + r, -months));
  return { finalBalance: balance, totalWithdrawn: withdrawn, exhaustedAt, sustainable };
};

export const fdMaturity = (principal, annualRate, years, perYear = 4) =>
  principal * Math.pow(1 + annualRate / 100 / perYear, perYear * years);

// Indian bank RD convention: quarterly compounding on each instalment.
export const rdMaturity = (monthly, annualRate, months) => {
  let total = 0;
  for (let i = 1; i <= months; i++) {
    const monthsInvested = months - i + 1;
    total += monthly * Math.pow(1 + annualRate / 400, monthsInvested / 3);
  }
  return total;
};

// Yearly deposit at the start of each year, annual compounding.
export const ppfMaturity = (yearly, annualRate, years) => {
  const r = annualRate / 100;
  if (r === 0) return yearly * years;
  return yearly * ((Math.pow(1 + r, years) - 1) / r) * (1 + r);
};

export const nps = ({ age, monthly, annualReturn, annuityPct, annuityRate }) => {
  const months = Math.max(0, (60 - age) * 12);
  const corpus = sipFutureValue(monthly, annualReturn, months);
  const annuityCorpus = corpus * (annuityPct / 100);
  return {
    months,
    invested: monthly * months,
    corpus,
    lumpsum: corpus - annuityCorpus,
    annuityCorpus,
    pension: (annuityCorpus * (annuityRate / 100)) / 12,
  };
};

export const cagr = (start, end, years) => {
  if (start <= 0 || years <= 0) return 0;
  return (Math.pow(end / start, 1 / years) - 1) * 100;
};

export const inflate = (amount, rate, years) => amount * Math.pow(1 + rate / 100, years);
export const deflate = (amount, rate, years) => amount / Math.pow(1 + rate / 100, years);

export const retirementPlan = ({
  currentAge, retireAge, lifeExpectancy, monthlyExpenses, inflation, preReturn, postReturn, savings,
}) => {
  const yearsToRetire = Math.max(0, retireAge - currentAge);
  const retirementYears = Math.max(1, lifeExpectancy - retireAge);
  const annualExpAtRetirement = monthlyExpenses * 12 * Math.pow(1 + inflation / 100, yearsToRetire);
  const real = (1 + postReturn / 100) / (1 + inflation / 100) - 1;
  // Expenses drawn at the start of each retirement year, growing with inflation.
  const factor = Math.abs(real) < 1e-9
    ? retirementYears
    : ((1 - Math.pow(1 + real, -retirementYears)) / real) * (1 + real);
  const corpus = annualExpAtRetirement * factor;
  const savingsFv = savings * Math.pow(1 + preReturn / 100, yearsToRetire);
  const gap = Math.max(0, corpus - savingsFv);
  const sip = sipForTarget(gap, preReturn, yearsToRetire * 12);
  return { yearsToRetire, retirementYears, annualExpAtRetirement, corpus, savingsFv, gap, sip };
};
