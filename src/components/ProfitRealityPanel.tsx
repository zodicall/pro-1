import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, FileText } from 'lucide-react';
import type { RegionCode } from '../data/reportData';
import {
  AUDIT_REGULATOR_FINDINGS,
  COMPANY_PROFIT_REALITY,
  PROFIT_REALITY_CARDS,
  type ProfitRealityLens,
} from '../data/blackBoxRealityData';
import {
  filterAndSortProfitReality,
  formatCompanyUnitAmount,
  formatTms29Impact,
  summarizeProfitReality,
  type ProfitRealitySortKey,
} from '../lib/blackBoxHelpers';

const LENS_OPTIONS: { id: ProfitRealityLens; label: string }[] = [
  { id: 'all', label: 'Tümü (4 Boyut)' },
  { id: 'cash', label: '1. Nakit & Temettü' },
  { id: 'tax', label: '2. Fiili Vergi' },
  { id: 'exec', label: '3. CEO & Yönetici' },
  { id: 'related', label: '4. Grup İçi Sızıntı' },
];

export function ProfitRealityPanel() {
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [lens, setLens] = useState<ProfitRealityLens>('all');
  const [sortBy, setSortBy] = useState<ProfitRealitySortKey>('default');
  const [expandedCompanyId, setExpandedCompanyId] = useState<string>('ulker');
  const [showRegulatorDetails, setShowRegulatorDetails] = useState<boolean>(false);

  const summary = useMemo(() => summarizeProfitReality(COMPANY_PROFIT_REALITY), []);
  const visibleRows = useMemo(
    () => filterAndSortProfitReality(COMPANY_PROFIT_REALITY, region, sortBy),
    [region, sortBy]
  );

  const handleFocusLens = (targetLens: Exclude<ProfitRealityLens, 'all'>) => {
    setLens(targetLens);
    if (targetLens === 'cash') setSortBy('cfo-ratio-desc');
    else if (targetLens === 'tax') setSortBy('cash-tax-asc');
    else if (targetLens === 'exec') setSortBy('exec-share-desc');
    else if (targetLens === 'related') setSortBy('related-party-desc');

    const tableEl = document.getElementById('kara-kutu-karsilastirma-tablosu');
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div data-testid="profit-reality-panel" className="space-y-8">
      {/* Compact Verified Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-6 border-b border-[#302D2A]">
        <div className="bg-[#201E1C] border border-[#302D2A] p-4">
          <p className="font-poster text-2xl sm:text-3xl font-bold text-[#D47A72] tabular-nums">
            {summary.lossWithPositiveCfoCount} / 3 Zarar
          </p>
          <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
            Net zarar yazan 3 devin tamamı (Bayer, Bosch, Vestel) pozitif işletme nakdi üretti
          </p>
        </div>
        <div className="bg-[#201E1C] border border-[#302D2A] p-4">
          <p className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] tabular-nums">
            {summary.trBelowStatutoryTaxCount} / 4 TR Dev
          </p>
          <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
            Kâr eden 4 Türk devinin tamamı %25 yasal oranın altında nakit vergi (%3,98–%20,08) ödedi
          </p>
        </div>
        <div className="bg-[#201E1C] border border-[#302D2A] p-4">
          <p className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] tabular-nums">
            {summary.ceoUndisclosedCount} / 13 Şirket
          </p>
          <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
            5 Türk devinin tamamı ve Bosch (GmbH) bireysel CEO ücretini açıklamıyor
          </p>
        </div>
        <div className="bg-[#201E1C] border border-[#302D2A] p-4">
          <p className="font-poster text-2xl sm:text-3xl font-bold text-[#D47A72] tabular-nums">
            {summary.payoutAboveFcfCount} Dev Şirket
          </p>
          <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
            Tüpraş, TotalEnergies, BASF, BMW ve VW serbest nakit akışının üstünde hissedar ödemesi yaptı
          </p>
        </div>
      </div>

      {/* 4 Core Summary Cards */}
      <div
        data-testid="profit-reality-cards"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {PROFIT_REALITY_CARDS.map((card) => {
          const isFocused = lens === card.id;
          return (
            <article
              key={card.id}
              className={`bg-[#201E1C] border p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                isFocused ? 'border-[#9E2A2B]' : 'border-[#302D2A]'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-3 mb-3 border-b border-[#302D2A]">
                  <div>
                    <p className="text-xs font-mono text-[#D47A72] font-medium mb-1">
                      {card.number} · Doğrulanmış 2025 Bulgusu
                    </p>
                    <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight">
                      {card.title}
                    </h3>
                  </div>
                  <p className="font-poster text-xl sm:text-2xl font-bold text-[#D47A72] tabular-nums whitespace-nowrap shrink-0">
                    {card.headlineMetric}
                  </p>
                </div>

                <p className="text-xs font-mono text-[#F3EFE7] mb-2.5 leading-relaxed">
                  {card.headlineSub}
                </p>

                <p className="text-sm text-[#C4BEB3] leading-relaxed mb-3.5">
                  {card.summary}
                </p>

                <ul className="space-y-2 text-xs text-[#C4BEB3] leading-relaxed mb-5">
                  {card.bullets.map((item, idx) => (
                    <li key={idx} className="pl-3.5 relative">
                      <span
                        className="absolute left-0 top-0 text-[#D47A72] font-mono"
                        aria-hidden="true"
                      >
                        —
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3.5 border-t border-[#302D2A] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleFocusLens(card.id)}
                  className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    isFocused
                      ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                      : 'bg-[#171615] border-[#4A4640] text-[#F3EFE7] hover:border-[#F3EFE7]'
                  }`}
                >
                  {card.actionLabel}
                </button>
                <a
                  href={card.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-[#969086] hover:text-[#F3EFE7] underline underline-offset-2 inline-flex items-center gap-1"
                >
                  <span>{card.sourceLabel}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Unified 13-Company Comparison Table */}
      <div
        id="kara-kutu-karsilastirma-tablosu"
        className="scroll-mt-20 bg-[#201E1C] border border-[#302D2A] p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-5 border-b border-[#302D2A]">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#D47A72] font-medium mb-1">
              13 Dev Şirket · Birincil 2025 KAP / IFRS Tabloları
            </p>
            <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] leading-tight">
              Tek Tabloda 4 Gerçek: Nakit, Fiili Vergi, CEO Payı ve Grup İçi Sızıntı
            </h3>
            <p className="text-xs sm:text-sm text-[#C4BEB3] mt-1.5 leading-relaxed">
              Tüm tutarlar şirketlerin kendi raporlama para birimindedir (Türkiye: 31.12.2025 TMS 29
              satın alma gücüyle Mn TL; Avrupa: Mn €; TotalEnergies: Mn $). Detaylı dipnot ve resmi
              PDF bağlantısı için istediğin şirketin satırına tıkla.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="profit-reality-sort" className="text-xs font-mono text-[#C4BEB3]">
              Sırala:
            </label>
            <select
              id="profit-reality-sort"
              data-testid="profit-reality-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProfitRealitySortKey)}
              className="px-3 py-2 text-xs font-medium bg-[#171615] border border-[#4A4640] text-[#F3EFE7] focus:outline-none focus:border-[#D47A72]"
            >
              <option value="default">Bölgeye Göre (5 TR + 8 AB)</option>
              <option value="cfo-ratio-desc">Nakit Dönüşümü (CFO / Kâr Yüksek)</option>
              <option value="cash-tax-asc">Fiili Nakit Vergi Oranı (En Düşük)</option>
              <option value="exec-share-desc">Üst Yönetim Bordro Payı (En Yüksek)</option>
              <option value="related-party-desc">İlişkili Taraf / Net Kâr (En Yüksek)</option>
            </select>
          </div>
        </div>

        {/* Filter Bar: Lens Selector + Region Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tablo görünüm odağı">
            {LENS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={lens === opt.id}
                onClick={() => setLens(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  lens === opt.id
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                    : 'bg-[#171615] border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="13 şirket bölge filtresi">
            {(
              [
                { id: 'ALL', label: `Hepsi (${summary.totalCompanies})` },
                { id: 'TR', label: `Türkiye (${summary.trCount})` },
                { id: 'EU', label: `Avrupa (${summary.euCount})` },
              ] as const
            ).map((reg) => (
              <button
                key={reg.id}
                type="button"
                aria-pressed={region === reg.id}
                onClick={() => setRegion(reg.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  region === reg.id
                    ? 'bg-[#F3EFE7] border-[#F3EFE7] text-[#171615]'
                    : 'bg-[#171615] border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>
        </div>

        <p className="lg:hidden text-[11px] font-mono text-[#969086] mb-2">
          ← Tüm sütunlar için tabloyu yatay kaydırabilir veya yukarıdan tek boyut seçebilirsin →
        </p>

        {/* Responsive Scrollable Data Table */}
        <div className="overflow-x-auto border border-[#302D2A] bg-[#171615]">
          <table
            data-testid="profit-reality-table"
            className="w-full min-w-[820px] lg:min-w-0 text-left border-collapse text-xs"
          >
            <thead>
              <tr className="border-b border-[#9E2A2B] bg-[#1D1B19] font-mono text-[11px] text-[#C4BEB3]">
                <th scope="col" className="py-3 px-3 font-medium">
                  Şirket
                </th>

                {lens === 'all' && (
                  <>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Net Kâr / Nakit
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      CFO/Kâr · Tem.
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Fiili Vergi
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      CEO · Üst Yön.
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      İlişkili Taraf
                    </th>
                  </>
                )}

                {lens === 'cash' && (
                  <>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Net Kâr
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      İşletme Nakdi (CFO)
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Serbest Nakit (FCF)
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Temettü + Geri Alım
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      CFO/Kâr · TMS 29
                    </th>
                  </>
                )}

                {lens === 'tax' && (
                  <>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Vergi Öncesi (EBT)
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Nakit Ödenen Vergi
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Yasal Oran
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Fiili Nakit Oranı
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Muhasebe ETR
                    </th>
                  </>
                )}

                {lens === 'exec' && (
                  <>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Ort. Çalışan
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      CEO Paketi
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      CEO / Çalışan
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Üst Yön. Toplam
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Bordro Payı
                    </th>
                  </>
                )}

                {lens === 'related' && (
                  <>
                    <th scope="col" className="py-3 px-2.5 font-medium">
                      Hakim Ortak / Grup İçi İşlem
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      2025 Tutarı
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Ana Ort. Net Kârı
                    </th>
                    <th scope="col" className="py-3 px-2.5 font-medium text-right">
                      Net Kâra Oranı
                    </th>
                  </>
                )}

                <th scope="col" className="py-3 px-2.5 font-medium text-right whitespace-nowrap">
                  Dipnot
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#2B2825]">
              {visibleRows.map((row) => {
                const isExpanded = expandedCompanyId === row.id;
                const colCount = lens === 'related' ? 6 : 7;

                return (
                  <Fragment key={row.id}>
                    <tr
                      className={`transition-colors hover:bg-[#24211E] ${
                        isExpanded ? 'bg-[#24211E]' : ''
                      }`}
                    >
                      <td className="py-3 px-3 align-top">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedCompanyId(isExpanded ? '' : row.id)}
                          className="text-left group"
                        >
                          <span className="font-poster text-[15px] font-bold text-[#F3EFE7] group-hover:text-[#D47A72] transition-colors block leading-tight">
                            {row.name}
                          </span>
                          <span className="text-[10.5px] font-mono text-[#969086] block mt-0.5">
                            {row.tickerOrCountry} · {row.currencyUnit}
                          </span>
                        </button>
                      </td>

                      {/* ALL LENS */}
                      {lens === 'all' && (
                        <>
                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                            <span
                              className={
                                row.netIncome < 0
                                  ? 'text-[#D47A72] font-semibold block whitespace-nowrap'
                                  : 'text-[#F3EFE7] font-semibold block whitespace-nowrap'
                              }
                            >
                              {formatCompanyUnitAmount(row.netIncome, row.currencyUnit)}
                            </span>
                            <span className="text-[10.5px] text-[#969086] block mt-0.5 whitespace-nowrap">
                              CFO: {formatCompanyUnitAmount(row.cfo, row.currencyUnit)}
                            </span>
                          </td>

                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                            <span
                              className={
                                row.cfoToNetRatio !== null && row.cfoToNetRatio >= 3
                                  ? 'text-[#D47A72] font-semibold block whitespace-nowrap'
                                  : 'text-[#F3EFE7] font-semibold block whitespace-nowrap'
                              }
                            >
                              {row.cfoToNetLabel}
                            </span>
                            <span className="text-[10.5px] text-[#969086] block mt-0.5">
                              Tem.: {row.payoutToPayrollLabel}
                            </span>
                          </td>

                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                            <span
                              className={
                                row.cashTaxRatePct !== null &&
                                row.statutoryTaxRatePct !== null &&
                                row.cashTaxRatePct < row.statutoryTaxRatePct
                                  ? 'text-[#D47A72] font-semibold block whitespace-nowrap'
                                  : 'text-[#F3EFE7] font-semibold block whitespace-nowrap'
                              }
                            >
                              {row.cashTaxRateLabel}
                            </span>
                            <span className="text-[10.5px] text-[#969086] block mt-0.5">
                              Yasal {row.statutoryTaxLabel} · ETR {row.accountingEtrLabel}
                            </span>
                          </td>

                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                            <span
                              className={
                                row.ceoToAvgRatio === null
                                  ? 'text-[#969086] block'
                                  : 'text-[#F3EFE7] font-semibold block'
                              }
                            >
                              {row.ceoToAvgLabel}
                            </span>
                            <span
                              className={
                                row.execShareOfPayrollPct >= 1
                                  ? 'text-[10.5px] text-[#D47A72] font-medium block mt-0.5'
                                  : 'text-[10.5px] text-[#969086] block mt-0.5'
                              }
                            >
                              Üst Yön.: {row.execShareOfPayrollLabel}
                            </span>
                          </td>

                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                            <span
                              className={
                                row.relatedPartyType === 'holding' &&
                                (row.relatedPartyPctOfNet ?? 0) >= 10
                                  ? 'text-[#D47A72] font-semibold block whitespace-nowrap'
                                  : 'text-[#F3EFE7] font-semibold block whitespace-nowrap'
                              }
                            >
                              {row.relatedPartyPctLabel}
                            </span>
                            <span className="text-[10.5px] text-[#969086] block mt-0.5 whitespace-nowrap">
                              {row.relatedPartyAmountLabel}
                            </span>
                          </td>
                        </>
                      )}

                      {/* CASH LENS */}
                      {lens === 'cash' && (
                        <>
                          <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.netIncome < 0
                                  ? 'text-[#D47A72] font-semibold'
                                  : 'text-[#F3EFE7] font-semibold'
                              }
                            >
                              {formatCompanyUnitAmount(row.netIncome, row.currencyUnit)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                            {formatCompanyUnitAmount(row.cfo, row.currencyUnit)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.fcf < 0 ? 'text-[#D47A72] font-semibold' : 'text-[#C4BEB3]'
                              }
                            >
                              {formatCompanyUnitAmount(row.fcf, row.currencyUnit)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span className="text-[#F3EFE7] font-semibold block">
                              {formatCompanyUnitAmount(row.shareholderPayout, row.currencyUnit)}
                            </span>
                            <span className="text-[11px] text-[#969086]">
                              Bordro: {row.payoutToPayrollLabel}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span className="text-[#D47A72] font-semibold block">
                              {row.cfoToNetLabel}
                            </span>
                            <span className="text-[11px] text-[#969086]">
                              TMS 29: {formatTms29Impact(row.tms29Impact)}
                            </span>
                          </td>
                        </>
                      )}

                      {/* TAX LENS */}
                      {lens === 'tax' && (
                        <>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                            {formatCompanyUnitAmount(row.ebt, row.currencyUnit)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                            {formatCompanyUnitAmount(row.cashTaxPaid, row.currencyUnit)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                            {row.statutoryTaxLabel}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.cashTaxRatePct !== null &&
                                row.statutoryTaxRatePct !== null &&
                                row.cashTaxRatePct < row.statutoryTaxRatePct
                                  ? 'text-[#D47A72] font-semibold'
                                  : 'text-[#F3EFE7] font-semibold'
                              }
                            >
                              {row.cashTaxRateLabel}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                            {row.accountingEtrLabel}
                          </td>
                        </>
                      )}

                      {/* EXEC LENS */}
                      {lens === 'exec' && (
                        <>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                            {row.avgEmployeeCostLabel}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                            {row.ceoPayLabel}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.ceoToAvgRatio !== null && row.ceoToAvgRatio >= 100
                                  ? 'text-[#D47A72] font-semibold'
                                  : row.ceoToAvgRatio === null
                                    ? 'text-[#969086]'
                                    : 'text-[#F3EFE7] font-semibold'
                              }
                            >
                              {row.ceoToAvgLabel}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                            {row.execTotalPackageLabel}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.execShareOfPayrollPct >= 1
                                  ? 'text-[#D47A72] font-semibold'
                                  : 'text-[#F3EFE7]'
                              }
                            >
                              {row.execShareOfPayrollLabel}
                            </span>
                          </td>
                        </>
                      )}

                      {/* RELATED PARTY LENS */}
                      {lens === 'related' && (
                        <>
                          <td className="py-3 px-3 text-left text-[#C4BEB3] align-top max-w-[300px]">
                            {row.relatedPartySummary}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                            {row.relatedPartyAmountLabel}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                            {formatCompanyUnitAmount(row.netIncomeParent, row.currencyUnit)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums align-top whitespace-nowrap">
                            <span
                              className={
                                row.relatedPartyType === 'holding' &&
                                (row.relatedPartyPctOfNet ?? 0) >= 10
                                  ? 'text-[#D47A72] font-semibold'
                                  : 'text-[#F3EFE7] font-semibold'
                              }
                            >
                              {row.relatedPartyPctLabel}
                            </span>
                          </td>
                        </>
                      )}

                      <td className="py-3 px-3 text-right align-top whitespace-nowrap">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`${row.name} dipnot detayını ${isExpanded ? 'kapat' : 'aç'}`}
                          onClick={() => setExpandedCompanyId(isExpanded ? '' : row.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono border border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7] transition-colors"
                        >
                          <span>{isExpanded ? 'Kapat' : 'Aç'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded Verified Footnote Drawer */}
                    {isExpanded && (
                      <tr data-testid={`profit-reality-detail-${row.id}`} className="bg-[#201E1C]">
                        <td colSpan={colCount} className="px-4 sm:px-5 py-4 border-t border-[#302D2A]">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs leading-relaxed">
                            <div className="space-y-1">
                              <p className="font-mono font-semibold text-[#D47A72]">
                                01 · Nakit & Hissedar
                              </p>
                              <p className="text-[#C4BEB3]">{row.cashNote}</p>
                              <p className="font-mono text-[11px] text-[#969086] pt-1">
                                CapEx: {formatCompanyUnitAmount(row.capex, row.currencyUnit)} · FCF:{' '}
                                {formatCompanyUnitAmount(row.fcf, row.currencyUnit)}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-mono font-semibold text-[#D47A72]">
                                02 · Fiili Vergi (TFRS–VUK)
                              </p>
                              <p className="text-[#C4BEB3]">{row.taxNote}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-mono font-semibold text-[#D47A72]">
                                03 · CEO & Üst Yönetim
                              </p>
                              <p className="text-[#C4BEB3]">{row.execNote}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-mono font-semibold text-[#D47A72]">
                                04 · İlişkili Taraf (TMS 24)
                              </p>
                              <p className="text-[#C4BEB3]">{row.relatedPartyNote}</p>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#302D2A] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#969086]">
                            <span>Dipnot Referansı: {row.officialReportRef}</span>
                            <a
                              href={row.officialReportUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#F3EFE7] hover:text-[#D47A72] underline underline-offset-2 inline-flex items-center gap-1"
                            >
                              <span>{row.officialReportTitle}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] font-mono text-[#969086] leading-relaxed">
          Not: * işaretli zarar şirketlerinde ilişkili taraf oranı, mutlak ana ortaklık zarar
          büyüklüğüne oran olarak verilmiştir. BASF nakit vergisi işletme net ödemesidir (946 Mn €;
          yatırım vergisi dahil net %49,45). TotalEnergies’te Note 10.2 personel gideri (9.973 Mn $)
          doğrulanmış olmakla birlikte IFRS 2 mutabakatı açık olmadığı için Hissedar/Bordro oranı
          “Veri Yok” bırakılmıştır.
        </p>
      </div>

      {/* Collapsible Regulatory & Audit Limits Panel */}
      <div className="bg-[#201E1C] border border-[#302D2A]">
        <button
          type="button"
          aria-expanded={showRegulatorDetails}
          onClick={() => setShowRegulatorDetails((prev) => !prev)}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#262320] transition-colors"
        >
          <div>
            <p className="text-xs font-mono text-[#D47A72] font-medium">
              Bağımsız Denetimin Hukuki Sınırı & Küresel Vergi Gözetimi
            </p>
            <p className="font-poster text-xl font-bold text-[#F3EFE7]">
              “Olumlu denetim görüşü” neyi onaylar, neyi onaylamaz? (KGK, PCAOB, FRC, ESMA, Wirecard & Carillion)
            </p>
          </div>
          <span className="text-[#C4BEB3] shrink-0" aria-hidden="true">
            {showRegulatorDetails ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </span>
        </button>

        {showRegulatorDetails && (
          <div className="px-5 pb-6 pt-4 border-t border-[#302D2A] space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#C4BEB3] leading-relaxed">
              <div className="bg-[#171615] border border-[#302D2A] p-4 space-y-2">
                <p className="font-mono font-semibold text-[#F3EFE7]">
                  ISA 200 / BDS 320: “Makul Güvence” ≠ %100 Kesinlik
                </p>
                <p>
                  Olumlu görüş, tabloların muhasebe çerçevesine önemli yönleriyle uygun olduğunu
                  söyler; ancak <strong className="text-[#F3EFE7]">mutlak garanti değildir</strong>{' '}
                  ve ilişkili taraf faturalarının şirket için “en avantajlı” fiyatla yapıldığını
                  onaylamaz. %5 önemlilik eşiğinde 10 Mr € vergi öncesi kârlı bir grupta{' '}
                  <strong className="text-[#D47A72]">500 Mn €</strong> altındaki münferit hatalar
                  denetim görüşünü değiştirmeyebilir.
                </p>
              </div>
              <div className="bg-[#171615] border border-[#302D2A] p-4 space-y-2">
                <p className="font-mono font-semibold text-[#F3EFE7]">
                  Belgelenmiş 2 Avrupa Vakası: Wirecard & Carillion
                </p>
                <p>
                  <strong className="text-[#F3EFE7]">Wirecard AG (Almanya):</strong> 2016–2018’de
                  olumlu görüş aldı, Haziran 2020’de 1,9 Mr € kayıp nakitle iflas etti (APAS: 500
                  bin € ceza ve 2 yıl PIE yasağı).{' '}
                  <strong className="text-[#F3EFE7]">Carillion (UK):</strong> KPMG’nin olumlu
                  görüşünden aylar sonra £1,045 Mr sözleşme karşılığıyla battı (FRC: £30 Mn /
                  uzlaşma £21 Mn ceza, ortağa 10 yıl ihraç).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {AUDIT_REGULATOR_FINDINGS.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#171615] border border-[#302D2A] p-4 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[11px] font-mono text-[#969086]">
                      {item.authority} · {item.period}
                    </p>
                    <p className="font-poster text-xl font-bold text-[#D47A72] tabular-nums mt-1 mb-2">
                      {item.metric}
                    </p>
                    <p className="text-xs text-[#C4BEB3] leading-relaxed mb-3">{item.detail}</p>
                  </div>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono text-[#F3EFE7] hover:text-[#D47A72] underline underline-offset-2 inline-flex items-center gap-1"
                  >
                    <span>{item.sourceLabel}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#302D2A] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#C4BEB3]">
                Tüm 15 sayfalık bütünleşik 2025 raporu (Ücretlendirme + Fiili Vergi + İlişkili
                Taraf + Nakit Akışı) tek PDF dosyasında arşivlendi.
              </p>
              <a
                href="/assets/aistudio/2025_Mali_Y_l__13_Dev__irket_B_t_nle_ik_Finansal_Analiz_Raporu_d5cd5a4f.pdf"
                download="2025-13-Dev-Sirket-Butunlesik-Finansal-Analiz-Raporu.pdf"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#F3EFE7] text-[#F3EFE7] hover:bg-[#9E2A2B] hover:border-[#9E2A2B] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                15 Sayfalık Bütünleşik Raporu İndir (PDF)
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
