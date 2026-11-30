import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { FadeIn, GeoButton, LeadCaptureModal, formatCurrency, generateReport } from '../App.jsx';
import {
  amortisationByYear, swp, fdMaturity, rdMaturity, ppfMaturity, nps, cagr,
  inflate, deflate, retirementPlan,
} from './math.js';

// ---------- Shared building blocks (same visual language as the original widgets) ----------

const Slider = ({ label, display, min, max, step, value, onChange, accent = false, delay = 100 }) => (
  <FadeIn delay={delay} direction="left">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 mb-3">
      <label className="text-xs font-medium tracking-widest text-zinc-500 uppercase">{label}</label>
      <div className={accent
        ? 'text-xl sm:text-2xl font-light text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 w-full sm:w-auto shadow-sm'
        : 'text-xl sm:text-2xl font-light text-zinc-900 bg-white px-4 py-2 rounded-xl border border-zinc-200 w-full sm:w-auto shadow-sm'}
      >
        {display}
      </div>
    </div>
    <input
      type="range" min={min} max={max} step={step} value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
    />
  </FadeIn>
);

const Toggle = ({ options, value, onChange }) => (
  <FadeIn delay={75} direction="left">
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all duration-300 border ${
            value === o.id
              ? 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-600/20'
              : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  </FadeIn>
);

const ResultPanel = ({ stats, primaryLabel, primaryValue, onDownload, note }) => (
  <div className="lg:col-span-5 relative min-w-0">
    <FadeIn delay={400} direction="zoom" className="bg-zinc-950 text-white p-8 lg:p-10 rounded-[2rem] h-full flex flex-col justify-between relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-[250px] h-[250px] bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/30 to-transparent rounded-full blur-[50px] pointer-events-none"></div>
      <div className="space-y-6 relative z-10 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-white/5 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
            <p className="text-[10px] sm:text-xs font-medium tracking-widest text-zinc-400 uppercase mb-1">{s.label}</p>
            <p className={`text-xl sm:text-2xl font-light [overflow-wrap:anywhere] ${s.success ? 'text-emerald-400' : ''}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <div className="pt-8 border-t border-zinc-800 relative z-10">
        <p className="text-[10px] sm:text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">{primaryLabel}</p>
        <p className="text-4xl sm:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-light text-white tracking-tight leading-none mb-4 [overflow-wrap:anywhere]">{primaryValue}</p>
        {note && <p className="text-xs text-zinc-400 font-light mb-6 leading-relaxed">{note}</p>}
        <GeoButton onClick={onDownload} className="relative z-10 mt-4" wFull icon={Download}>
          Download Strategy Report
        </GeoButton>
      </div>
    </FadeIn>
  </div>
);

// Wraps layout + lead capture + PDF report generation.
const CalcShell = ({ children, panel, report }) => {
  const [open, setOpen] = useState(false);
  const onComplete = (leadData) => {
    setOpen(false);
    generateReport(report(), leadData).catch((err) => {
      console.error('Report failed:', err);
    });
  };
  return (
    <>
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 animate-in fade-in zoom-in-95 duration-500 text-left">
        <div className="lg:col-span-7 space-y-6 lg:space-y-8 min-w-0">{children}</div>
        {panel(() => setOpen(true))}
      </div>
      <LeadCaptureModal isOpen={open} onClose={() => setOpen(false)} onDownloadComplete={onComplete} />
    </>
  );
};

const pct = (v, d = 2) => `${Number(v).toFixed(d)}%`;
const yrs = (v) => `${v} ${v === 1 ? 'Year' : 'Years'}`;
const monthsLabel = (m) => {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', mo ? `${mo} mo` : ''].filter(Boolean).join(' ') || '0 mo';
};

const InfoCard = ({ title, children }) => (
  <FadeIn delay={350} direction="up">
    <div className="bg-white border border-emerald-100 rounded-2xl p-6 mt-2 shadow-xl shadow-emerald-100/50">
      <h4 className="text-xs font-semibold tracking-widest uppercase text-emerald-600 mb-4">{title}</h4>
      {children}
    </div>
  </FadeIn>
);

// ---------- EMI ----------
export const EmiCalculatorWidget = () => {
  const [loan, setLoan] = useState(3000000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const { emi, rows, totalPaid, totalInterest } = amortisationByYear(loan, rate, years);
  const interestShare = totalPaid ? (totalInterest / totalPaid) * 100 : 0;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Loan EMI Report',
        mainHeading: 'EMI & Amortisation Summary',
        summaryText: `A loan of ${formatCurrency(loan)} at ${rate}% p.a. for ${years} years.`,
        primaryMetric: { label: 'Monthly EMI', value: formatCurrency(emi) },
        secondaryMetrics: [
          { label: 'Total Interest', value: formatCurrency(totalInterest) },
          { label: 'Total Repayment', value: formatCurrency(totalPaid), success: true },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Monthly EMI"
          primaryValue={formatCurrency(emi)}
          stats={[
            { label: 'Total Interest', value: formatCurrency(totalInterest) },
            { label: 'Total Repayment', value: formatCurrency(totalPaid) },
            { label: 'Interest Share of Repayment', value: pct(interestShare, 1), success: true },
          ]}
        />
      )}
    >
      <Slider label="Loan Amount" display={formatCurrency(loan)} min={100000} max={50000000} step={100000} value={loan} onChange={setLoan} />
      <Slider label="Interest Rate (p.a)" display={`${rate}%`} min={5} max={20} step={0.05} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Loan Tenure" display={yrs(years)} min={1} max={30} step={1} value={years} onChange={setYears} delay={300} />
      <InfoCard title="Year-by-Year Amortisation">
        <div className="max-h-72 overflow-auto -mx-2">
          <table className="w-full text-xs sm:text-sm">
            <thead className="sticky top-0 bg-white">
              <tr className="text-[10px] uppercase tracking-widest text-zinc-500">
                <th className="text-left font-medium p-2">Year</th>
                <th className="text-right font-medium p-2">Principal</th>
                <th className="text-right font-medium p-2">Interest</th>
                <th className="text-right font-medium p-2">Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-t border-zinc-100 hover:bg-zinc-50">
                  <td className="p-2 text-zinc-900 font-medium">{r.year}</td>
                  <td className="p-2 text-right text-emerald-600">{formatCurrency(r.principal)}</td>
                  <td className="p-2 text-right text-zinc-600">{formatCurrency(r.interest)}</td>
                  <td className="p-2 text-right text-zinc-900">{formatCurrency(r.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InfoCard>
    </CalcShell>
  );
};

// ---------- SWP ----------
export const SwpCalculatorWidget = () => {
  const [corpus, setCorpus] = useState(5000000);
  const [withdrawal, setWithdrawal] = useState(30000);
  const [rate, setRate] = useState(9);
  const [years, setYears] = useState(20);
  const res = swp(corpus, withdrawal, rate, years);
  const lasts = res.exhaustedAt ? monthsLabel(res.exhaustedAt) : `Beyond ${years} years`;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Systematic Withdrawal Plan',
        mainHeading: 'Retirement Income Blueprint',
        summaryText: `Withdrawing ${formatCurrency(withdrawal)} every month from a corpus of ${formatCurrency(corpus)} earning ${rate}% p.a. over ${years} years.`,
        primaryMetric: { label: 'Balance at End of Period', value: formatCurrency(res.finalBalance) },
        secondaryMetrics: [
          { label: 'Total Withdrawn', value: formatCurrency(res.totalWithdrawn) },
          { label: 'Corpus Lasts', value: lasts },
          { label: 'Max Sustainable Monthly Withdrawal', value: formatCurrency(res.sustainable), success: true },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Balance at End of Period"
          primaryValue={formatCurrency(res.finalBalance)}
          note={res.exhaustedAt ? `At this withdrawal rate the corpus runs out after ${lasts}.` : null}
          stats={[
            { label: 'Total Withdrawn', value: formatCurrency(res.totalWithdrawn) },
            { label: 'Corpus Lasts', value: lasts },
            { label: `Max Withdrawal to Last ${years} Yrs`, value: `${formatCurrency(res.sustainable)}/mo`, success: true },
          ]}
        />
      )}
    >
      <Slider label="Total Investment (Corpus)" display={formatCurrency(corpus)} min={100000} max={100000000} step={100000} value={corpus} onChange={setCorpus} />
      <Slider label="Monthly Withdrawal" display={formatCurrency(withdrawal)} min={1000} max={1000000} step={1000} value={withdrawal} onChange={setWithdrawal} delay={150} />
      <Slider label="Expected Return (p.a)" display={`${rate}%`} min={1} max={20} step={0.5} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Withdrawal Period" display={yrs(years)} min={1} max={40} step={1} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- FD ----------
const FD_FREQ = [
  { id: 12, label: 'Monthly' },
  { id: 4, label: 'Quarterly' },
  { id: 2, label: 'Half-Yearly' },
  { id: 1, label: 'Yearly' },
];
export const FdCalculatorWidget = () => {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(5);
  const [freq, setFreq] = useState(4);
  const maturity = fdMaturity(principal, rate, years, freq);
  const interest = maturity - principal;
  const effective = (Math.pow(1 + rate / 100 / freq, freq) - 1) * 100;
  const freqLabel = FD_FREQ.find((f) => f.id === freq)?.label;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Fixed Deposit Report',
        mainHeading: 'FD Maturity Projection',
        summaryText: `A deposit of ${formatCurrency(principal)} at ${rate}% p.a. for ${years} years, compounded ${freqLabel.toLowerCase()}.`,
        primaryMetric: { label: 'Maturity Value', value: formatCurrency(maturity) },
        secondaryMetrics: [
          { label: 'Interest Earned', value: formatCurrency(interest), success: true },
          { label: 'Effective Annual Yield', value: pct(effective) },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Maturity Value"
          primaryValue={formatCurrency(maturity)}
          stats={[
            { label: 'Amount Deposited', value: formatCurrency(principal) },
            { label: 'Interest Earned', value: `+${formatCurrency(interest)}`, success: true },
            { label: 'Effective Annual Yield', value: pct(effective) },
          ]}
        />
      )}
    >
      <Toggle options={FD_FREQ} value={freq} onChange={setFreq} />
      <Slider label="Deposit Amount" display={formatCurrency(principal)} min={10000} max={50000000} step={10000} value={principal} onChange={setPrincipal} />
      <Slider label="Interest Rate (p.a)" display={`${rate}%`} min={3} max={10} step={0.05} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Tenure" display={yrs(years)} min={0.5} max={10} step={0.5} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- RD ----------
export const RdCalculatorWidget = () => {
  const [monthly, setMonthly] = useState(10000);
  const [rate, setRate] = useState(6.8);
  const [years, setYears] = useState(5);
  const months = Math.round(years * 12);
  const maturity = rdMaturity(monthly, rate, months);
  const invested = monthly * months;
  const interest = maturity - invested;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Recurring Deposit Report',
        mainHeading: 'RD Maturity Projection',
        summaryText: `Depositing ${formatCurrency(monthly)} every month at ${rate}% p.a. for ${years} years (quarterly compounding).`,
        primaryMetric: { label: 'Maturity Value', value: formatCurrency(maturity) },
        secondaryMetrics: [
          { label: 'Total Deposited', value: formatCurrency(invested) },
          { label: 'Interest Earned', value: formatCurrency(interest), success: true },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Maturity Value"
          primaryValue={formatCurrency(maturity)}
          stats={[
            { label: 'Total Deposited', value: formatCurrency(invested) },
            { label: 'Interest Earned', value: `+${formatCurrency(interest)}`, success: true },
          ]}
        />
      )}
    >
      <Slider label="Monthly Deposit" display={formatCurrency(monthly)} min={500} max={500000} step={500} value={monthly} onChange={setMonthly} />
      <Slider label="Interest Rate (p.a)" display={`${rate}%`} min={3} max={10} step={0.05} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Tenure" display={yrs(years)} min={0.5} max={10} step={0.5} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- PPF ----------
export const PpfCalculatorWidget = () => {
  const [yearly, setYearly] = useState(150000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(15);
  const maturity = ppfMaturity(yearly, rate, years);
  const invested = yearly * years;
  const interest = maturity - invested;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'PPF Projection Report',
        mainHeading: 'Public Provident Fund Maturity',
        summaryText: `Yearly PPF deposit of ${formatCurrency(yearly)} at ${rate}% p.a. for ${years} years.`,
        primaryMetric: { label: 'Maturity Value', value: formatCurrency(maturity) },
        secondaryMetrics: [
          { label: 'Total Deposited', value: formatCurrency(invested) },
          { label: 'Tax-Free Interest', value: formatCurrency(interest), success: true },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Maturity Value"
          primaryValue={formatCurrency(maturity)}
          note="Rate is reviewed quarterly by the Government of India. Deposits are assumed at the start of each financial year."
          stats={[
            { label: 'Total Deposited', value: formatCurrency(invested) },
            { label: 'Tax-Free Interest', value: `+${formatCurrency(interest)}`, success: true },
          ]}
        />
      )}
    >
      <Slider label="Yearly Deposit" display={formatCurrency(yearly)} min={500} max={150000} step={500} value={yearly} onChange={setYearly} />
      <Slider label="PPF Interest Rate" display={`${rate}%`} min={6} max={9} step={0.1} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Tenure (15 + 5-yr extensions)" display={yrs(years)} min={15} max={50} step={5} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- NPS ----------
export const NpsCalculatorWidget = () => {
  const [age, setAge] = useState(30);
  const [monthly, setMonthly] = useState(10000);
  const [ret, setRet] = useState(10);
  const [annuityPct, setAnnuityPct] = useState(40);
  const [annuityRate, setAnnuityRate] = useState(6);
  const res = nps({ age, monthly, annualReturn: ret, annuityPct, annuityRate });

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'NPS Pension Report',
        mainHeading: 'National Pension System Projection',
        summaryText: `Contributing ${formatCurrency(monthly)} per month from age ${age} to 60 at ${ret}% p.a., with ${annuityPct}% annuitised at ${annuityRate}%.`,
        primaryMetric: { label: 'Estimated Monthly Pension', value: formatCurrency(res.pension) },
        secondaryMetrics: [
          { label: 'Corpus at 60', value: formatCurrency(res.corpus) },
          { label: 'Lumpsum Withdrawal', value: formatCurrency(res.lumpsum), success: true },
          { label: 'Total Contribution', value: formatCurrency(res.invested) },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Estimated Monthly Pension"
          primaryValue={formatCurrency(res.pension)}
          stats={[
            { label: 'Total Contribution', value: formatCurrency(res.invested) },
            { label: 'Corpus at 60', value: formatCurrency(res.corpus) },
            { label: 'Lumpsum Withdrawal', value: formatCurrency(res.lumpsum), success: true },
          ]}
        />
      )}
    >
      <Slider label="Current Age" display={`${age} Years`} min={18} max={59} step={1} value={age} onChange={setAge} />
      <Slider label="Monthly Contribution" display={formatCurrency(monthly)} min={500} max={200000} step={500} value={monthly} onChange={setMonthly} delay={150} />
      <Slider label="Expected Return (p.a)" display={`${ret}%`} min={6} max={14} step={0.5} value={ret} onChange={setRet} accent delay={200} />
      <Slider label="Annuity Share (min 40%)" display={`${annuityPct}%`} min={40} max={100} step={5} value={annuityPct} onChange={setAnnuityPct} delay={250} />
      <Slider label="Annuity Rate (p.a)" display={`${annuityRate}%`} min={4} max={9} step={0.25} value={annuityRate} onChange={setAnnuityRate} delay={300} />
    </CalcShell>
  );
};

// ---------- CAGR ----------
export const CagrCalculatorWidget = () => {
  const [start, setStart] = useState(100000);
  const [end, setEnd] = useState(250000);
  const [years, setYears] = useState(5);
  const growth = cagr(start, end, years);
  const absolute = start > 0 ? ((end - start) / start) * 100 : 0;

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'CAGR Analysis',
        mainHeading: 'Compound Annual Growth Rate',
        summaryText: `An investment that moved from ${formatCurrency(start)} to ${formatCurrency(end)} over ${years} years.`,
        primaryMetric: { label: 'CAGR', value: pct(growth) },
        secondaryMetrics: [
          { label: 'Absolute Return', value: pct(absolute) },
          { label: 'Gain', value: formatCurrency(end - start), success: end >= start },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="CAGR"
          primaryValue={pct(growth)}
          stats={[
            { label: 'Absolute Return', value: pct(absolute) },
            { label: end >= start ? 'Total Gain' : 'Total Loss', value: formatCurrency(Math.abs(end - start)), success: end >= start },
          ]}
        />
      )}
    >
      <Slider label="Initial Value" display={formatCurrency(start)} min={1000} max={50000000} step={1000} value={start} onChange={setStart} />
      <Slider label="Final Value" display={formatCurrency(end)} min={1000} max={200000000} step={1000} value={end} onChange={setEnd} delay={200} />
      <Slider label="Holding Period" display={yrs(years)} min={1} max={40} step={1} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- Inflation ----------
export const InflationCalculatorWidget = () => {
  const [amount, setAmount] = useState(1000000);
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(10);
  const future = inflate(amount, rate, years);
  const power = deflate(amount, rate, years);

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Inflation Impact Report',
        mainHeading: 'Future Cost & Purchasing Power',
        summaryText: `What ${formatCurrency(amount)} today means after ${years} years at ${rate}% inflation.`,
        primaryMetric: { label: 'Future Cost', value: formatCurrency(future) },
        secondaryMetrics: [
          { label: 'Purchasing Power of Today\'s Amount', value: formatCurrency(power) },
          { label: 'Purchasing Power Lost', value: pct(((amount - power) / amount) * 100, 1) },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel={`Cost After ${yrs(years)}`}
          primaryValue={formatCurrency(future)}
          stats={[
            { label: 'Cost Today', value: formatCurrency(amount) },
            { label: 'Today\'s Money Will Be Worth', value: formatCurrency(power) },
            { label: 'Purchasing Power Lost', value: pct(((amount - power) / amount) * 100, 1), success: true },
          ]}
        />
      )}
    >
      <Slider label="Cost / Amount Today" display={formatCurrency(amount)} min={1000} max={100000000} step={1000} value={amount} onChange={setAmount} />
      <Slider label="Expected Inflation (p.a)" display={`${rate}%`} min={2} max={15} step={0.5} value={rate} onChange={setRate} accent delay={200} />
      <Slider label="Time Period" display={yrs(years)} min={1} max={50} step={1} value={years} onChange={setYears} delay={300} />
    </CalcShell>
  );
};

// ---------- Retirement ----------
export const RetirementCalculatorWidget = () => {
  const [currentAge, setCurrentAge] = useState(30);
  const [retireAge, setRetireAge] = useState(60);
  const [lifeExpectancy, setLifeExpectancy] = useState(85);
  const [monthlyExpenses, setMonthlyExpenses] = useState(50000);
  const [inflation, setInflation] = useState(6);
  const [preReturn, setPreReturn] = useState(12);
  const [postReturn, setPostReturn] = useState(8);
  const [savings, setSavings] = useState(500000);

  const safeRetire = Math.max(retireAge, currentAge + 1);
  const safeLife = Math.max(lifeExpectancy, safeRetire + 1);
  const res = retirementPlan({
    currentAge, retireAge: safeRetire, lifeExpectancy: safeLife, monthlyExpenses, inflation, preReturn, postReturn, savings,
  });

  return (
    <CalcShell
      report={() => ({
        reportTitle: 'Retirement Plan',
        mainHeading: 'Retirement Corpus Blueprint',
        summaryText: `Retiring at ${safeRetire} (now ${currentAge}) with monthly expenses of ${formatCurrency(monthlyExpenses)} today, ${inflation}% inflation, planning to age ${safeLife}.`,
        primaryMetric: { label: 'Required Monthly SIP', value: formatCurrency(res.sip) },
        secondaryMetrics: [
          { label: 'Retirement Corpus Needed', value: formatCurrency(res.corpus) },
          { label: 'Monthly Expense at Retirement', value: formatCurrency(res.annualExpAtRetirement / 12) },
          { label: 'Existing Savings Will Grow To', value: formatCurrency(res.savingsFv), success: true },
        ],
      })}
      panel={(onDownload) => (
        <ResultPanel
          onDownload={onDownload}
          primaryLabel="Monthly SIP Required"
          primaryValue={formatCurrency(res.sip)}
          note={res.gap === 0 ? 'Your existing savings are projected to cover the full corpus.' : null}
          stats={[
            { label: 'Corpus Needed at Retirement', value: formatCurrency(res.corpus) },
            { label: 'Monthly Expense at Retirement', value: formatCurrency(res.annualExpAtRetirement / 12) },
            { label: 'Existing Savings Will Grow To', value: formatCurrency(res.savingsFv), success: true },
          ]}
        />
      )}
    >
      <Slider label="Current Age" display={`${currentAge} Years`} min={18} max={65} step={1} value={currentAge} onChange={setCurrentAge} />
      <Slider label="Retirement Age" display={`${safeRetire} Years`} min={40} max={75} step={1} value={safeRetire} onChange={setRetireAge} delay={125} />
      <Slider label="Life Expectancy" display={`${safeLife} Years`} min={60} max={100} step={1} value={safeLife} onChange={setLifeExpectancy} delay={150} />
      <Slider label="Current Monthly Expenses" display={formatCurrency(monthlyExpenses)} min={5000} max={1000000} step={1000} value={monthlyExpenses} onChange={setMonthlyExpenses} delay={175} />
      <Slider label="Expected Inflation" display={`${inflation}%`} min={3} max={10} step={0.5} value={inflation} onChange={setInflation} delay={200} />
      <Slider label="Return Before Retirement" display={`${preReturn}%`} min={5} max={16} step={0.5} value={preReturn} onChange={setPreReturn} accent delay={225} />
      <Slider label="Return After Retirement" display={`${postReturn}%`} min={4} max={12} step={0.5} value={postReturn} onChange={setPostReturn} accent delay={250} />
      <Slider label="Existing Retirement Savings" display={formatCurrency(savings)} min={0} max={50000000} step={50000} value={savings} onChange={setSavings} delay={275} />
    </CalcShell>
  );
};

const WIDGETS = {
  emi: EmiCalculatorWidget,
  swp: SwpCalculatorWidget,
  fd: FdCalculatorWidget,
  rd: RdCalculatorWidget,
  ppf: PpfCalculatorWidget,
  nps: NpsCalculatorWidget,
  cagr: CagrCalculatorWidget,
  inflation: InflationCalculatorWidget,
  retirement: RetirementCalculatorWidget,
};

// Default export used with React.lazy: renders the widget for the given id.
const MoreCalculator = ({ id }) => {
  const Widget = WIDGETS[id];
  return Widget ? <Widget /> : null;
};

export default MoreCalculator;
