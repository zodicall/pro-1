import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLifetimeTheft,
  calculateSurplusPerSecond,
  calculateWorkdaySplit,
  computeSharesFromRatio,
  filterAndSortCompanies,
  filterAndSortMacroSectors,
  formatClockTime,
  formatDurationTurkish,
} from './surplusMath';
import { AUDITED_COMPANIES, MACRO_SECTORS } from '../data/reportData';

test('computeSharesFromRatio accurately splits Inditex 0.52x into labor vs capital share', () => {
  const { laborSharePct, capitalSharePct } = computeSharesFromRatio(0.52);
  // 0.52 / 1.52 = 34.2105% -> 34.2% labor, 65.8% capital
  assert.equal(laborSharePct, 34.2);
  assert.equal(capitalSharePct, 65.8);
});

test('computeSharesFromRatio accurately splits TR Manufacturing 0.97x', () => {
  const { laborSharePct, capitalSharePct } = computeSharesFromRatio(0.97);
  // 0.97 / 1.97 = 49.238% -> 49.2% labor, 50.8% capital
  assert.equal(laborSharePct, 49.2);
  assert.equal(capitalSharePct, 50.8);
});

test('formatClockTime handles standard offsets and midnight wrap-around', () => {
  assert.equal(formatClockTime('09:00', 164), '11:44');
  assert.equal(formatClockTime('22:30', 150), '01:00');
  assert.equal(formatClockTime('08:30', 0), '08:30');
});

test('formatDurationTurkish formats hours and minutes cleanly', () => {
  assert.equal(formatDurationTurkish(164), '2 sa 44 dk');
  assert.equal(formatDurationTurkish(45), '45 dk');
  assert.equal(formatDurationTurkish(120), '2 sa');
});

test('calculateWorkdaySplit computes exact boss-clock and shorter workweek for Inditex', () => {
  const result = calculateWorkdaySplit({
    payrollToSurplusRatio: 0.52,
    shiftHours: 8,
    startTime: '09:00',
    annualWageInput: 500000,
  });

  // 8 hours = 480 min; 34.2% = 164 min -> 2 sa 44 dk; boss = 316 min -> 5 sa 16 dk
  assert.equal(result.selfMinutes, 164);
  assert.equal(result.bossMinutes, 316);
  assert.equal(result.bossStartTime, '11:44');
  assert.equal(result.surplusPerUnitWage, 1.92);
  // Reduced fraction = (34.2 + 65.8 * 0.5) / 100 = 0.671 -> 5 * 0.671 = 3.355 -> 3.4 days
  assert.equal(result.shorterWeekDaysIfHalfSurplusReturned, 3.4);
  assert.equal(result.estimatedAnnualSurplusPerWorker, 960000);
});

test('calculateLifetimeTheft translates 35-year Inditex career into 23 stolen years', () => {
  const life = calculateLifetimeTheft({
    payrollToSurplusRatio: 0.52,
    shiftHours: 8,
    careerYears: 35,
  });
  // 35 * 34.2% = 11.97 -> 12.0 self years; 23.0 stolen years
  assert.equal(life.selfYears, 12.0);
  assert.equal(life.stolenYears, 23.0);
  assert.equal(life.selfYearBlocks + life.stolenYearBlocks, 35);
  assert.equal(life.annualStolenHours, 1316); // 8 * 0.658 * 250 = 1316
});

test('calculateSurplusPerSecond accurately converts 2025 TÜİK annual GOS billions', () => {
  // TR Genel GOS 2025: 10,843.45 Bn TL -> 343,843 TL/sec
  assert.equal(calculateSurplusPerSecond(10843.45), 343844);
  // TR İmalat GOS 2025: 3,740.99 Bn TL -> 118,626 TL/sec
  assert.equal(calculateSurplusPerSecond(3740.99), 118626);
});

test('filterAndSortMacroSectors filters by region and sorts by capital share descending', () => {
  const trOnly = filterAndSortMacroSectors(MACRO_SECTORS, 'TR', 'capital-desc');
  assert.ok(trOnly.length > 0);
  assert.ok(trOnly.every((s) => s.region === 'TR'));
  assert.equal(trOnly[0].id, 'tr-20'); // TR Kimya has highest capital share (63.0%)
});

test('filterAndSortCompanies searches Turkish names and places Inditex first by surplus extraction', () => {
  const euSorted = filterAndSortCompanies(AUDITED_COMPANIES, 'EU', '', 'surplus-desc');
  assert.equal(euSorted[0].id, 'inditex');

  const searchTup = filterAndSortCompanies(AUDITED_COMPANIES, 'ALL', 'tüpraş', 'surplus-desc');
  assert.equal(searchTup.length, 1);
  assert.equal(searchTup[0].id, 'tupras');
});
