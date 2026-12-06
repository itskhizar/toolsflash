export interface LoanInput {
  principal: number;
  annualInterestRate: number; // e.g. 6.5 for 6.5%
  tenureMonths: number;
  extraMonthlyPayment?: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface LoanSummary {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  actualMonths: number;
  interestSaved: number;
  monthsSaved: number;
  principalRatioPercent: number;
  interestRatioPercent: number;
  schedule: AmortizationRow[];
}

export function calculateLoanEmi(input: LoanInput): LoanSummary {
  const P = Math.max(0, input.principal);
  const annualRate = Math.max(0, input.annualInterestRate);
  const n = Math.max(1, Math.round(input.tenureMonths));
  const extra = Math.max(0, input.extraMonthlyPayment ?? 0);

  const r = annualRate / 12 / 100;
  const baseEmi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const baseTotalInterest = Math.max(0, baseEmi * n - P);

  let balance = P;
  let totalInterest = 0;
  let totalPayment = 0;
  const schedule: AmortizationRow[] = [];

  for (let m = 1; m <= n && balance > 0.005; m++) {
    const interest = balance * r;
    const scheduledPayment = baseEmi + extra;
    let principalPaid = scheduledPayment - interest;
    if (principalPaid > balance) {
      principalPaid = balance;
    }
    const payment = principalPaid + interest;
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    totalPayment += payment;

    schedule.push({
      month: m,
      payment,
      principalPaid,
      interestPaid: interest,
      remainingBalance: balance,
    });
  }

  const actualMonths = schedule.length;
  const interestSaved = Math.max(0, baseTotalInterest - totalInterest);
  const monthsSaved = Math.max(0, n - actualMonths);
  const principalRatioPercent = totalPayment > 0 ? Math.round((P / totalPayment) * 100) : 100;
  const interestRatioPercent = 100 - principalRatioPercent;

  return {
    monthlyEmi: baseEmi,
    totalInterest,
    totalPayment,
    actualMonths,
    interestSaved,
    monthsSaved,
    principalRatioPercent,
    interestRatioPercent,
    schedule,
  };
}

export function scheduleToCsv(schedule: AmortizationRow[]): string {
  const header = 'Month,Payment,Principal,Interest,Remaining Balance';
  const rows = schedule.map(
    (r) =>
      `${r.month},${r.payment.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.remainingBalance.toFixed(2)}`
  );
  return [header, ...rows].join('\n');
}
