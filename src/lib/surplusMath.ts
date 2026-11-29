import type { AuditedCompany, MacroSector, RegionCode } from '../data/reportData';

export interface WorkdaySplitResult {
  laborSharePct: number;
  capitalSharePct: number;
  selfMinutes: number;
  bossMinutes: number;
  selfHoursFormatted: string;
  bossHoursFormatted: string;
  bossStartTime: string;
  surplusPerUnitWage: number; // How many EUR/TL of capital surplus per 1 EUR/TL paid to worker
  shorterWeekDaysIfHalfSurplusReturned: number;
  shorterDayHoursIfHalfSurplusReturned: number;
  estimatedAnnualSurplusPerWorker: number | null;
}

/**
 * Computes labor vs capital share from Payroll / Surplus (FAVÖK or GOS) ratio.
 * Since Value Added ≈ Payroll + Gross Operating Surplus:
 *   Labor Share = Ratio / (Ratio + 1)
 *   Capital Share = 1 / (Ratio + 1)
 */
export function computeSharesFromRatio(payrollToSurplusRatio: number): {
  laborSharePct: number;
  capitalSharePct: number;
} {
  if (!Number.isFinite(payrollToSurplusRatio) || payrollToSurplusRatio <= 0) {
    return { laborSharePct: 100, capitalSharePct: 0 };
  }
  const laborShare = payrollToSurplusRatio / (payrollToSurplusRatio + 1);
  const laborSharePct = Math.round(laborShare * 1000) / 10;
  const capitalSharePct = Math.round((100 - laborSharePct) * 10) / 10;
  return { laborSharePct, capitalSharePct };
}

export function formatDurationTurkish(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours === 0) return `${minutes} dk`;
  if (minutes === 0) return `${hours} sa`;
  return `${hours} sa ${minutes} dk`;
}

export function formatClockTime(startTimeHHMM: string, addMinutes: number): string {
  const parts = startTimeHHMM.split(':');
  const startH = Number(parts[0]);
  const startM = Number(parts[1]);
  const baseMinutes =
    Number.isFinite(startH) && Number.isFinite(startM)
      ? startH * 60 + startM
      : 9 * 60;
  const total = (((baseMinutes + Math.round(addMinutes)) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calculateWorkdaySplit(params: {
  payrollToSurplusRatio: number;
  shiftHours: number;
  startTime: string;
  annualWageInput?: number | null;
}): WorkdaySplitResult {
  const clampedHours = Math.min(16, Math.max(1, Number.isFinite(params.shiftHours) ? params.shiftHours : 8));
  const { laborSharePct, capitalSharePct } = computeSharesFromRatio(params.payrollToSurplusRatio);

  const totalMinutes = Math.round(clampedHours * 60);
  const selfMinutes = Math.round((totalMinutes * laborSharePct) / 100);
  const bossMinutes = Math.max(0, totalMinutes - selfMinutes);

  const surplusPerUnitWage =
    params.payrollToSurplusRatio > 0
      ? Math.round((1 / params.payrollToSurplusRatio) * 100) / 100
      : 0;

  // Anti-work shorter workweek calculation:
  // If capital keeps only 50% of its current surplus and returns the other 50% as free time
  // while keeping worker pay constant, required work fraction = laborShare + 0.5 * capitalShare?
  // No! To produce Worker Pay + 0.5 * Current Surplus:
  // Total output needed = L + 0.5 * C = (L + C) - 0.5 * C = 1 - 0.5 * (capitalSharePct / 100)
  // Wait: if worker gets same pay AND capital takes half as much surplus, total hours drop by 0.5 * capitalShare!
  // Let's make sure the math is transparent and exact:
  // Current output = 100% (L% wage + C% surplus).
  // If society cuts surplus extraction in half (taking 0.5*C instead of C), required work time = L% + 0.5*C%.
  const reducedFraction = (laborSharePct + capitalSharePct * 0.5) / 100;
  const shorterWeekDaysIfHalfSurplusReturned = Math.round(5 * reducedFraction * 10) / 10;
  const shorterDayHoursIfHalfSurplusReturned = Math.round(clampedHours * reducedFraction * 10) / 10;

  const estimatedAnnualSurplusPerWorker =
    params.annualWageInput && params.annualWageInput > 0 && surplusPerUnitWage > 0
      ? Math.round(params.annualWageInput * surplusPerUnitWage)
      : null;

  return {
    laborSharePct,
    capitalSharePct,
    selfMinutes,
    bossMinutes,
    selfHoursFormatted: formatDurationTurkish(selfMinutes),
    bossHoursFormatted: formatDurationTurkish(bossMinutes),
    bossStartTime: formatClockTime(params.startTime, selfMinutes),
    surplusPerUnitWage,
    shorterWeekDaysIfHalfSurplusReturned,
    shorterDayHoursIfHalfSurplusReturned,
    estimatedAnnualSurplusPerWorker,
  };
}

export type MacroSortKey = 'capital-desc' | 'wage-desc' | 'ratio-asc';

export function filterAndSortMacroSectors(
  sectors: MacroSector[],
  region: 'ALL' | RegionCode,
  sortBy: MacroSortKey
): MacroSector[] {
  const filtered = region === 'ALL' ? [...sectors] : sectors.filter((s) => s.region === region);

  return filtered.sort((a, b) => {
    if (sortBy === 'capital-desc') {
      return b.capitalSharePct - a.capitalSharePct;
    }
    if (sortBy === 'wage-desc') {
      return (b.avgCostEur ?? -1) - (a.avgCostEur ?? -1);
    }
    return a.payrollToGos - b.payrollToGos;
  });
}

export type CompanySortKey = 'surplus-desc' | 'payroll-desc' | 'wage-desc';

export function filterAndSortCompanies(
  companies: AuditedCompany[],
  region: 'ALL' | RegionCode,
  query: string,
  sortBy: CompanySortKey
): AuditedCompany[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  const filtered = companies.filter((c) => {
    if (region !== 'ALL' && c.region !== region) return false;
    if (!q) return true;
    return (
      c.name.toLocaleLowerCase('tr-TR').includes(q) ||
      c.sector.toLocaleLowerCase('tr-TR').includes(q) ||
      c.tickerOrCountry.toLocaleLowerCase('tr-TR').includes(q)
    );
  });

  const getPrimaryRatio = (c: AuditedCompany): number => {
    if (c.payrollToEbitda !== null) return c.payrollToEbitda;
    if (c.payrollToEbit !== null) return c.payrollToEbit;
    if (c.payrollToNet !== null) return c.payrollToNet;
    return 999; // Loss companies at the bottom when sorting by surplus extraction
  };

  return filtered.sort((a, b) => {
    if (sortBy === 'payroll-desc') {
      return b.payrollEurMn - a.payrollEurMn;
    }
    if (sortBy === 'wage-desc') {
      return (b.costPerEmployeeEur ?? -1) - (a.costPerEmployeeEur ?? -1);
    }
    return getPrimaryRatio(a) - getPrimaryRatio(b);
  });
}

export function formatTrNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatRatio(value: number | null, prefix = ''): string {
  if (value === null || !Number.isFinite(value)) return 'Negatif / Yok';
  return `${prefix}${formatTrNumber(value, 2)}x`;
}

export interface LifetimeTheftResult {
  careerYears: number;
  selfYears: number;
  stolenYears: number;
  selfYearBlocks: number;
  stolenYearBlocks: number;
  annualStolenHours: number;
  annualStolenFullDays: number; // 24-hour full days lost per year
  lifetimeStolenHours: number;
}

/**
 * Translates daily unpaid surplus share into a full human working lifetime.
 * Assumes 250 working days per year (standard 5-day week minus public holidays/leave).
 */
export function calculateLifetimeTheft(params: {
  payrollToSurplusRatio: number;
  shiftHours: number;
  careerYears: number;
}): LifetimeTheftResult {
  const safeYears = Math.min(50, Math.max(1, Math.round(params.careerYears)));
  const safeHours = Math.min(16, Math.max(1, Number.isFinite(params.shiftHours) ? params.shiftHours : 8));
  const { laborSharePct, capitalSharePct } = computeSharesFromRatio(params.payrollToSurplusRatio);

  const selfYears = Math.round(((safeYears * laborSharePct) / 100) * 10) / 10;
  const stolenYears = Math.round((safeYears - selfYears) * 10) / 10;
  const stolenYearBlocks = Math.round((safeYears * capitalSharePct) / 100);
  const selfYearBlocks = Math.max(0, safeYears - stolenYearBlocks);

  const dailyStolenHours = (safeHours * capitalSharePct) / 100;
  const annualStolenHours = Math.round(dailyStolenHours * 250);
  const annualStolenFullDays = Math.round((annualStolenHours / 24) * 10) / 10;
  const lifetimeStolenHours = annualStolenHours * safeYears;

  return {
    careerYears: safeYears,
    selfYears,
    stolenYears,
    selfYearBlocks,
    stolenYearBlocks,
    annualStolenHours,
    annualStolenFullDays,
    lifetimeStolenHours,
  };
}

const SECONDS_PER_YEAR = 365 * 24 * 3600; // 31,536,000

/**
 * Computes exact per-second surplus flow from an annual macro figure in billions.
 */
export function calculateSurplusPerSecond(annualBillions: number): number {
  if (!Number.isFinite(annualBillions) || annualBillions <= 0) return 0;
  return Math.round((annualBillions * 1_000_000_000) / SECONDS_PER_YEAR);
}

