import type { RegionCode } from '../data/reportData';
import type { CompanyProfitRealityRow } from '../data/blackBoxRealityData';
import { formatTrNumber } from './surplusMath';

export type ProfitRealitySortKey =
  | 'default'
  | 'cfo-ratio-desc'
  | 'cash-tax-asc'
  | 'exec-share-desc'
  | 'related-party-desc';

/**
 * Formats a verified numerical amount with its original reporting currency unit.
 * Never invents values; uses explicit Turkish tabular formatting.
 */
export function formatCompanyUnitAmount(
  value: number,
  unit: CompanyProfitRealityRow['currencyUnit']
): string {
  const decimals = unit === 'Mn TL' ? 1 : 0;
  return `${formatTrNumber(value, decimals)} ${unit}`;
}

/**
 * Formats an optional TMS 29 monetary gain/loss impact strictly for TR companies.
 * Returns "Uygulanmaz" for non-TMS-29 EU companies.
 */
export function formatTms29Impact(value: number | null): string {
  if (value === null) return 'Uygulanmaz';
  const sign = value > 0 ? '+' : '';
  return `${sign}${formatTrNumber(value, 1)} Mn TL`;
}

/**
 * Filters and sorts the 13 verified company rows for Section 07 Tab 2 ("Net Kâr Gerçek Kâr mı?").
 * Null / loss metrics are deterministically placed at the bottom of directional sorts
 * so undisclosed or loss companies never distort ranking order.
 */
export function filterAndSortProfitReality(
  rows: CompanyProfitRealityRow[],
  region: 'ALL' | RegionCode,
  sortBy: ProfitRealitySortKey
): CompanyProfitRealityRow[] {
  const filtered = region === 'ALL' ? [...rows] : rows.filter((r) => r.region === region);

  if (sortBy === 'default') {
    return filtered;
  }

  return filtered.sort((a, b) => {
    if (sortBy === 'cfo-ratio-desc') {
      const av = a.cfoToNetRatio ?? -Infinity;
      const bv = b.cfoToNetRatio ?? -Infinity;
      return bv - av;
    }
    if (sortBy === 'cash-tax-asc') {
      const av = a.cashTaxRatePct ?? Infinity;
      const bv = b.cashTaxRatePct ?? Infinity;
      return av - bv;
    }
    if (sortBy === 'exec-share-desc') {
      return b.execShareOfPayrollPct - a.execShareOfPayrollPct;
    }
    // related-party-desc
    const av = a.relatedPartyPctOfNet ?? -Infinity;
    const bv = b.relatedPartyPctOfNet ?? -Infinity;
    return bv - av;
  });
}

/**
 * Computes verified aggregate counts for the Section 07 Tab 2 summary strip
 * directly from the 13-company dataset (zero hardcoded mismatch).
 */
export function summarizeProfitReality(rows: CompanyProfitRealityRow[]): {
  totalCompanies: number;
  trCount: number;
  euCount: number;
  lossWithPositiveCfoCount: number;
  payoutAboveFcfCount: number;
  trBelowStatutoryTaxCount: number;
  ceoUndisclosedCount: number;
} {
  let trCount = 0;
  let euCount = 0;
  let lossWithPositiveCfoCount = 0;
  let payoutAboveFcfCount = 0;
  let trBelowStatutoryTaxCount = 0;
  let ceoUndisclosedCount = 0;

  for (const row of rows) {
    if (row.region === 'TR') trCount += 1;
    else euCount += 1;

    if (row.netIncome < 0 && row.cfo > 0) {
      lossWithPositiveCfoCount += 1;
    }
    if (row.shareholderPayout > row.fcf) {
      payoutAboveFcfCount += 1;
    }
    if (
      row.region === 'TR' &&
      row.cashTaxRatePct !== null &&
      row.statutoryTaxRatePct !== null &&
      row.cashTaxRatePct < row.statutoryTaxRatePct
    ) {
      trBelowStatutoryTaxCount += 1;
    }
    if (row.ceoToAvgRatio === null) {
      ceoUndisclosedCount += 1;
    }
  }

  return {
    totalCompanies: rows.length,
    trCount,
    euCount,
    lossWithPositiveCfoCount,
    payoutAboveFcfCount,
    trBelowStatutoryTaxCount,
    ceoUndisclosedCount,
  };
}
