import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDITED_COMPANIES } from '../data/reportData';
import {
  AUDIT_REGULATOR_FINDINGS,
  COMPANY_PROFIT_REALITY,
  PROFIT_REALITY_CARDS,
} from '../data/blackBoxRealityData';
import {
  filterAndSortProfitReality,
  formatCompanyUnitAmount,
  formatTms29Impact,
  summarizeProfitReality,
} from './blackBoxHelpers';

test('COMPANY_PROFIT_REALITY aligns 1-to-1 with all 13 AUDITED_COMPANIES IDs', () => {
  assert.equal(COMPANY_PROFIT_REALITY.length, 13);
  const auditedIds = new Set(AUDITED_COMPANIES.map((c) => c.id));
  const realityIds = new Set(COMPANY_PROFIT_REALITY.map((c) => c.id));
  assert.equal(realityIds.size, 13);
  for (const id of auditedIds) {
    assert.ok(realityIds.has(id), `Missing company id in COMPANY_PROFIT_REALITY: ${id}`);
  }
});

test('PROFIT_REALITY_CARDS contains the 4 required pillars and regulator findings exist', () => {
  assert.equal(PROFIT_REALITY_CARDS.length, 4);
  assert.deepEqual(
    PROFIT_REALITY_CARDS.map((c) => c.id),
    ['cash', 'tax', 'exec', 'related']
  );
  assert.equal(AUDIT_REGULATOR_FINDINGS.length, 4);
});

test('summarizeProfitReality matches verified 2025 cross-company facts', () => {
  const summary = summarizeProfitReality(COMPANY_PROFIT_REALITY);
  assert.equal(summary.totalCompanies, 13);
  assert.equal(summary.trCount, 5);
  assert.equal(summary.euCount, 8);
  // Vestel, Bayer, Bosch all had net loss yet positive CFO
  assert.equal(summary.lossWithPositiveCfoCount, 3);
  // Tüpraş, TotalEnergies, BMW, VW, BASF paid more to shareholders than FCF
  assert.equal(summary.payoutAboveFcfCount, 5);
  // All 4 profitable TR companies (Ford Otosan, Tüpraş, Ülker, Migros) paid < 25% cash tax
  assert.equal(summary.trBelowStatutoryTaxCount, 4);
  // 5 TR companies + Bosch (GmbH) do not disclose individual CEO pay
  assert.equal(summary.ceoUndisclosedCount, 6);
});

test('filterAndSortProfitReality sorts cash conversion, cash tax, exec share, and related party accurately', () => {
  const byCfo = filterAndSortProfitReality(COMPANY_PROFIT_REALITY, 'ALL', 'cfo-ratio-desc');
  assert.equal(byCfo[0].id, 'carrefour'); // 10.25x

  const byTaxAsc = filterAndSortProfitReality(COMPANY_PROFIT_REALITY, 'ALL', 'cash-tax-asc');
  assert.equal(byTaxAsc[0].id, 'ford-otosan'); // 3.98%
  assert.equal(byTaxAsc[1].id, 'tupras'); // 9.00%

  const byExecDesc = filterAndSortProfitReality(COMPANY_PROFIT_REALITY, 'ALL', 'exec-share-desc');
  assert.equal(byExecDesc[0].id, 'ulker'); // 4.79%
  assert.equal(byExecDesc[1].id, 'tupras'); // 4.26%

  const byRelatedDesc = filterAndSortProfitReality(COMPANY_PROFIT_REALITY, 'ALL', 'related-party-desc');
  assert.equal(byRelatedDesc[0].id, 'ulker'); // 101.98%

  const trOnly = filterAndSortProfitReality(COMPANY_PROFIT_REALITY, 'TR', 'default');
  assert.equal(trOnly.length, 5);
  assert.ok(trOnly.every((r) => r.region === 'TR'));
});

test('formatting helpers preserve exact units and TMS 29 applicability', () => {
  assert.equal(formatCompanyUnitAmount(49464.7, 'Mn TL'), '49.464,7 Mn TL');
  assert.equal(formatCompanyUnitAmount(9232, 'Mn €'), '9.232 Mn €');
  assert.equal(formatTms29Impact(21102.6), '+21.102,6 Mn TL');
  assert.equal(formatTms29Impact(-3476.1), '-3.476,1 Mn TL');
  assert.equal(formatTms29Impact(null), 'Uygulanmaz');
});
