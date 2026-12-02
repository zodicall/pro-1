import { Fragment, useEffect, useMemo, useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, ExternalLink, FileText, Table2 } from 'lucide-react';
import type { RegionCode } from '../data/reportData';
import {
  AUDIT_REGULATOR_FINDINGS,
  COMPANY_PROFIT_REALITY,
  PROFIT_REALITY_CARDS,
  type CompanyProfitRealityRow,
  type ProfitRealityLens,
} from '../data/blackBoxRealityData';
import {
  computeBarPct,
  filterAndSortProfitReality,
  formatPlainBillionsOrMillions,
  summarizeProfitReality,
  unitToSymbol,
  type ProfitRealitySortKey,
} from '../lib/blackBoxHelpers';

const LENS_OPTIONS: { id: ProfitRealityLens; label: string }[] = [
  { id: 'all', label: 'Özet (4 Grafik)' },
  { id: 'cash', label: '1. Kasaya Ne Girdi?' },
  { id: 'tax', label: '2. Ne Kadar Vergi Ödedi?' },
  { id: 'exec', label: '3. Patron ve CEO Ne Aldı?' },
  { id: 'related', label: '4. Holdinge Ne Aktarıldı?' },
];

const LENS_GUIDE: Record<ProfitRealityLens, string> = {
  all: 'Her şirketin 4 gerçek göstergesi yan yana grafik çubuğu olarak çizildi. İstediğin şirkete tıklayıp açıklamasını ve resmi rapor linkini açabilirsin.',
  cash: 'Gri çubuk kâğıttaki net kârı, krem çubuk kasaya gerçekten giren parayı, kırmızı çubuk ortaklara dağıtılan kâr payını gösterir.',
  tax: 'Kırmızı çubuk yasal oranın altında ödenen vergiyi, gri çubuk yasal oranın üstünü, beyaz dikey çizgi ise yasal vergi oranını gösterir.',
  exec: 'Sol grafik CEO’nun ortalama 1 çalışanın kaç katı kazandığını, sağ grafik tüm üst yöneticilerin toplam maaş pastasından aldığı payı gösterir.',
  related: 'Kırmızı çubuk ana holdinge kesilen faturaların şirketin net kârına oranını gösterir. Ülker’de bu oran %102 ile net kârı geçti.',
};

const REGULATOR_BAR_CONFIG: Record<string, { pct: number; caption: string }> = {
  kgk: { pct: 100, caption: '72 dosyada 890 eksiklik (dosya başı 12,4)' },
  pcaob: { pct: 23, caption: '780 denetimin %23’ü hatalı' },
  frc: { pct: 19, caption: '139 denetimin 26’sı (%19) yetersiz' },
  'ceaob-esma': { pct: 86, caption: 'AB büyük şirket denetimlerinde %86 4-dev tekeli' },
};

function CardMiniChart({ cardId }: { cardId: Exclude<ProfitRealityLens, 'all'> }) {
  if (cardId === 'cash') {
    const items = [
      {
        name: 'Carrefour (10,25x)',
        profitLabel: 'Net kâr: 385 Mn €',
        cashLabel: 'Nakit: 3,95 Mr €',
        profitPct: computeBarPct(385, 3948, 8),
        cashPct: 100,
        isLoss: false,
      },
      {
        name: 'Migros (4,22x)',
        profitLabel: 'Net kâr: 6,79 Mr TL',
        cashLabel: 'Nakit: 28,7 Mr TL',
        profitPct: computeBarPct(6793.5, 28655, 10),
        cashPct: 100,
        isLoss: false,
      },
      {
        name: 'Vestel (Kâğıtta Zarar)',
        profitLabel: 'Zarar: -31,1 Mr TL',
        cashLabel: 'Nakit: +8,28 Mr TL',
        profitPct: 100,
        cashPct: 72,
        isLoss: true,
      },
    ];

    return (
      <div className="bg-[#171615] border border-[#302D2A] p-3.5 mb-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#969086]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#6E6961] inline-block" aria-hidden="true" />
            Kâğıttaki Kâr
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#EAE5DB] inline-block" aria-hidden="true" />
            Kasaya Giren Nakit
          </span>
        </div>
        {items.map((item) => (
          <div key={item.name} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-[#F3EFE7] font-semibold">{item.name}</span>
              <span className="text-[#D47A72] tabular-nums">{item.cashLabel}</span>
            </div>
            {item.isLoss ? (
              <div className="h-4 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-2 flex items-center text-[10px] font-mono text-[#D47A72]">
                {item.profitLabel}
              </div>
            ) : (
              <div className="h-2.5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                <div className="h-full bg-[#6E6961]" style={{ width: `${item.profitPct}%` }} />
              </div>
            )}
            <div className="h-3 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
              <div className="h-full bg-[#EAE5DB]" style={{ width: `${item.cashPct}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (cardId === 'tax') {
    const trTaxRows = [
      { name: 'Ford Otosan', pct: 3.98, label: '%3,98' },
      { name: 'Tüpraş', pct: 9.0, label: '%9,00' },
      { name: 'Ülker', pct: 16.82, label: '%16,82' },
      { name: 'Migros', pct: 20.08, label: '%20,08' },
    ];
    const statutoryTickPct = computeBarPct(25, 30, 0);

    return (
      <div className="bg-[#171615] border border-[#302D2A] p-3.5 mb-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#969086]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#9E2A2B] inline-block" aria-hidden="true" />
            Devlete Nakit Ödenen
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#F3EFE7]">
            <span className="w-0.5 h-3 bg-[#F3EFE7] inline-block" aria-hidden="true" />
            Yasal %25
          </span>
        </div>
        {trTaxRows.map((row) => (
          <div key={row.name} className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-[#F3EFE7]">{row.name}</span>
              <span className="text-[#D47A72] font-semibold">{row.label}</span>
            </div>
            <div className="relative h-3 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-[#9E2A2B]"
                style={{ width: `${computeBarPct(row.pct, 30, 4)}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#F3EFE7]"
                style={{ left: `${statutoryTickPct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (cardId === 'exec') {
    const execRows = [
      { name: 'Carrefour CEO', ratio: 381, label: '381 katı · 9,16 Mn €' },
      { name: 'Zara (Inditex) CEO', ratio: 318, label: '318 katı · 11,55 Mn €' },
      { name: 'Volkswagen CEO', ratio: 77, label: '77 katı · 6,31 Mn €' },
    ];

    return (
      <div className="bg-[#171615] border border-[#302D2A] p-3.5 mb-4 space-y-2.5">
        <p className="text-[11px] font-mono text-[#969086]">
          CEO maaşı = ortalama 1 çalışanın kaç katı?
        </p>
        {execRows.map((row) => (
          <div key={row.name} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
              <span className="text-[#F3EFE7]">{row.name}</span>
              <span className="text-[#D47A72] font-semibold">{row.label}</span>
            </div>
            <div className="h-3 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
              <div
                className={row.ratio >= 100 ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#EAE5DB]'}
                style={{ width: `${computeBarPct(row.ratio, 400, 6)}%` }}
              />
            </div>
          </div>
        ))}
        <div className="pt-1">
          <div className="h-6 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-2.5 flex items-center justify-between text-[10.5px] font-mono text-[#D47A72]">
            <span>5 Türk Devi (Tüpraş, Ülker, Ford, Migros, Vestel)</span>
            <span className="font-semibold shrink-0 ml-2">CEO GİZLİ</span>
          </div>
        </div>
      </div>
    );
  }

  // related
  const relatedRows = [
    { name: 'Ülker → Yıldız Holding / pladis', pct: 101.98, label: '%102 · 4,97 Mr TL', highlight: true },
    { name: 'Carrefour → Ortak Şirketler', pct: 48.59, label: '%48,6 · 155 Mn €', highlight: false },
    { name: 'Ford Otosan → Ford / Koç', pct: 14.76, label: '%14,8 · 5,02 Mr TL', highlight: true },
    { name: '8 Avrupa Devi (Ana Holding)', pct: 0.8, label: '<%1 · 0–49 Mn €', highlight: false },
  ];

  return (
    <div className="bg-[#171615] border border-[#302D2A] p-3.5 mb-4 space-y-2.5">
      <p className="text-[11px] font-mono text-[#969086]">
        Holding / grup faturalarının net kâra oranı (%)
      </p>
      {relatedRows.map((row) => (
        <div key={row.name} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-[#F3EFE7] truncate">{row.name}</span>
            <span className={row.highlight ? 'text-[#D47A72] font-semibold shrink-0' : 'text-[#C4BEB3] shrink-0'}>
              {row.label}
            </span>
          </div>
          <div className="h-3 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
            <div
              className={row.highlight ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#8B8479]'}
              style={{ width: `${computeBarPct(row.pct, 105, 3)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ExpandedFootnoteContent({ row }: { row: CompanyProfitRealityRow }) {
  const sym = unitToSymbol(row.currencyUnit);
  return (
    <div className="px-4 sm:px-5 py-4 border-t border-[#302D2A] bg-[#201E1C]">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs leading-relaxed">
        <div className="space-y-1">
          <p className="font-mono font-semibold text-[#D47A72]">01 · Kasaya Giren Nakit</p>
          <p className="text-[#C4BEB3]">{row.cashNote}</p>
          <p className="font-mono text-[11px] text-[#969086] pt-1">
            Yatırım harcaması: {formatPlainBillionsOrMillions(row.capex, sym)} · Yatırım sonrası kalan:{' '}
            {formatPlainBillionsOrMillions(row.fcf, sym)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-mono font-semibold text-[#D47A72]">02 · Devlete Ödenen Vergi</p>
          <p className="text-[#C4BEB3]">{row.taxNote}</p>
        </div>
        <div className="space-y-1">
          <p className="font-mono font-semibold text-[#D47A72]">03 · CEO ve Yöneticiler</p>
          <p className="text-[#C4BEB3]">{row.execNote}</p>
        </div>
        <div className="space-y-1">
          <p className="font-mono font-semibold text-[#D47A72]">04 · Holding Faturaları</p>
          <p className="text-[#C4BEB3]">{row.relatedPartyNote}</p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#302D2A] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#969086]">
        <span>Rapor Kaynağı: {row.officialReportRef}</span>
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
    </div>
  );
}

interface ProfitRealityPanelProps {
  controlledLens?: ProfitRealityLens;
  onLensChange?: (lens: ProfitRealityLens) => void;
}

export function ProfitRealityPanel({
  controlledLens,
  onLensChange,
}: ProfitRealityPanelProps = {}) {
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [internalLens, setInternalLens] = useState<ProfitRealityLens>(controlledLens ?? 'all');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [sortBy, setSortBy] = useState<ProfitRealitySortKey>('default');
  const [expandedCompanyId, setExpandedCompanyId] = useState<string>('ulker');
  const [showRegulatorDetails, setShowRegulatorDetails] = useState<boolean>(false);

  const lens = controlledLens ?? internalLens;
  const setLens = (next: ProfitRealityLens) => {
    setInternalLens(next);
    onLensChange?.(next);
  };

  useEffect(() => {
    if (!controlledLens) return;
    setInternalLens(controlledLens);
    setViewMode('chart');
    if (controlledLens === 'cash') setSortBy('cfo-ratio-desc');
    else if (controlledLens === 'tax') setSortBy('cash-tax-asc');
    else if (controlledLens === 'exec') setSortBy('exec-share-desc');
    else if (controlledLens === 'related') setSortBy('related-party-desc');
    else setSortBy('default');
  }, [controlledLens]);

  const summary = useMemo(() => summarizeProfitReality(COMPANY_PROFIT_REALITY), []);
  const visibleRows = useMemo(
    () => filterAndSortProfitReality(COMPANY_PROFIT_REALITY, region, sortBy),
    [region, sortBy]
  );

  const handleFocusLens = (targetLens: Exclude<ProfitRealityLens, 'all'>) => {
    setLens(targetLens);
    setViewMode('chart');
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
      {/* Visual Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-6 border-b border-[#302D2A]">
        <div className="bg-[#201E1C] border border-[#302D2A] p-4 flex flex-col justify-between gap-2.5">
          <div>
            <p className="font-poster text-2xl sm:text-3xl font-bold text-[#D47A72] tabular-nums">
              {summary.lossWithPositiveCfoCount} / 3 Şirket
            </p>
            <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
              Kâğıtta zarar yazdı ama kasasına nakit girdi (Bayer, Bosch, Vestel)
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1" aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`h-2.5 ${
                  idx < summary.lossWithPositiveCfoCount ? 'bg-[#9E2A2B]' : 'bg-[#302D2A]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-[#201E1C] border border-[#302D2A] p-4 flex flex-col justify-between gap-2.5">
          <div>
            <p className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] tabular-nums">
              {summary.trBelowStatutoryTaxCount} / 4 Türk Devi
            </p>
            <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
              Yasal %25’in altında nakit vergi ödedi (%4 – %20 arası)
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-2.5 ${
                  idx < summary.trBelowStatutoryTaxCount ? 'bg-[#EAE5DB]' : 'bg-[#302D2A]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-[#201E1C] border border-[#302D2A] p-4 flex flex-col justify-between gap-2.5">
          <div>
            <p className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] tabular-nums">
              {summary.ceoUndisclosedCount} / {summary.totalCompanies} Şirket
            </p>
            <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
              CEO maaşını açıklamıyor (5 Türk devi + Bosch)
            </p>
          </div>
          <div className="grid grid-cols-13 gap-1" aria-hidden="true">
            {Array.from({ length: summary.totalCompanies }).map((_, idx) => (
              <span
                key={idx}
                className={`h-2.5 ${
                  idx < summary.ceoUndisclosedCount ? 'bg-[#9E2A2B]' : 'bg-[#3A3733]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-[#201E1C] border border-[#302D2A] p-4 flex flex-col justify-between gap-2.5">
          <div>
            <p className="font-poster text-2xl sm:text-3xl font-bold text-[#D47A72] tabular-nums">
              {summary.payoutAboveFcfCount} / {summary.totalCompanies} Dev
            </p>
            <p className="text-xs text-[#C4BEB3] mt-1 leading-relaxed">
              Serbest nakdinden fazla temettü dağıttı (Tüpraş, Total, BASF, BMW, VW)
            </p>
          </div>
          <div className="grid grid-cols-13 gap-1" aria-hidden="true">
            {Array.from({ length: summary.totalCompanies }).map((_, idx) => (
              <span
                key={idx}
                className={`h-2.5 ${
                  idx < summary.payoutAboveFcfCount ? 'bg-[#9E2A2B]' : 'bg-[#3A3733]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 4 Visual Core Finding Cards */}
      <div data-testid="profit-reality-cards" className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      {card.number} · Resmi 2025 Bulgusu
                    </p>
                    <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight">
                      {card.title}
                    </h3>
                  </div>
                  <p className="font-poster text-xl sm:text-2xl font-bold text-[#D47A72] tabular-nums whitespace-nowrap shrink-0">
                    {card.headlineMetric}
                  </p>
                </div>

                <p className="text-xs font-mono text-[#F3EFE7] mb-3 leading-relaxed">
                  {card.headlineSub}
                </p>

                <CardMiniChart cardId={card.id} />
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
                  {card.actionLabel.replace('Tabloda', 'Grafikte')}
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

      {/* Unified 13-Company Graphic / Table Explorer */}
      <div
        id="kara-kutu-karsilastirma-tablosu"
        className="scroll-mt-20 bg-[#201E1C] border border-[#302D2A] p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-5 border-b border-[#302D2A]">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#D47A72] font-medium mb-1">
              13 Büyük Şirket · 2025 Resmi Raporları
            </p>
            <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] leading-tight">
              Şirket Şirket Gerçek Grafik: Nakit, Vergi, CEO Maaşı ve Holding Faturaları
            </h3>
            <p className="text-xs sm:text-sm text-[#C4BEB3] mt-1.5 leading-relaxed">
              Her şirket kendi para biriminde çizildi (Türkiye: TL, Avrupa: €, TotalEnergies: $).
              İstediğin şirkete tıklayıp açıklamasını ve resmi rapor linkini açabilirsin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Graphic / Table Mode Toggle */}
            <div className="inline-flex border border-[#4A4640] bg-[#171615]" role="group" aria-label="Görünüm biçimi">
              <button
                type="button"
                data-testid="reality-view-chart"
                aria-pressed={viewMode === 'chart'}
                onClick={() => setViewMode('chart')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'chart'
                    ? 'bg-[#F3EFE7] text-[#171615]'
                    : 'text-[#C4BEB3] hover:text-[#F3EFE7]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                Grafik Görünüm
              </button>
              <button
                type="button"
                data-testid="reality-view-table"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'table'
                    ? 'bg-[#F3EFE7] text-[#171615]'
                    : 'text-[#C4BEB3] hover:text-[#F3EFE7]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                Tablo Görünüm
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="profit-reality-sort" className="text-xs font-mono text-[#C4BEB3]">
                Sırala:
              </label>
              <select
                id="profit-reality-sort"
                data-testid="profit-reality-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ProfitRealitySortKey)}
                className="px-3 py-1.5 text-xs font-medium bg-[#171615] border border-[#4A4640] text-[#F3EFE7] focus:outline-none focus:border-[#D47A72]"
              >
                <option value="default">Bölgeye Göre (5 TR + 8 AB)</option>
                <option value="cfo-ratio-desc">Kasaya Giren Nakit Farkı (En Yüksek)</option>
                <option value="cash-tax-asc">Ödenen Gerçek Vergi (En Düşük)</option>
                <option value="exec-share-desc">Yönetici Maaş Payı (En Yüksek)</option>
                <option value="related-party-desc">Holding Faturası (En Yüksek)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Bar: Lens Selector + Region Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Grafik görünüm odağı">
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

        {/* 1-Line Plain Reading Guide */}
        <p className="text-xs text-[#E5DFD3] bg-[#171615] border border-[#302D2A] px-3.5 py-2.5 mb-4 leading-relaxed">
          <strong className="text-[#D47A72] font-semibold">Nasıl okunur?</strong>{' '}
          {LENS_GUIDE[lens]}
        </p>

        {/* DEFAULT: GRAPHIC VIEW */}
        {viewMode === 'chart' ? (
          <div
            data-testid="profit-reality-chart"
            className="border border-[#302D2A] bg-[#171615] divide-y divide-[#2B2825]"
          >
            {/* Color Legend Header per Lens */}
            {lens === 'cash' && (
              <div className="px-4 py-2.5 bg-[#1D1B19] flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#C4BEB3]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-[#6E6961] inline-block" aria-hidden="true" />
                  Kâğıttaki Net Kâr
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-[#EAE5DB] inline-block" aria-hidden="true" />
                  Kasaya Giren Gerçek Nakit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-[#9E2A2B] inline-block" aria-hidden="true" />
                  Ortaklara Dağıtılan (Temettü/Geri Alım)
                </span>
              </div>
            )}

            {lens === 'tax' && (
              <div className="px-4 py-2.5 bg-[#1D1B19] flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#C4BEB3]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-[#9E2A2B] inline-block" aria-hidden="true" />
                  Yasalın Altında Vergi Ödedi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-[#8B8479] inline-block" aria-hidden="true" />
                  Yasalın Üstünde Vergi Ödedi
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#F3EFE7]">
                  <span className="w-0.5 h-3.5 bg-[#F3EFE7] inline-block" aria-hidden="true" />
                  Yasal Vergi Oranı (%25 / %30)
                </span>
              </div>
            )}

            {visibleRows.map((row) => {
              const isExpanded = expandedCompanyId === row.id;
              const sym = unitToSymbol(row.currencyUnit);
              const cashMax = Math.max(Math.abs(row.netIncome), row.cfo, row.shareholderPayout, 1);
              const overviewCashMax = Math.max(Math.abs(row.netIncome), row.cfo, 1);

              // Tax scale capped at 60% so 4%-55% bars remain clearly legible; Bosch 299.4% fills 100% with explicit label
              const taxScaleMax = 60;
              const taxWidthPct =
                row.cashTaxRatePct !== null
                  ? computeBarPct(Math.min(row.cashTaxRatePct, taxScaleMax), taxScaleMax, 4)
                  : 0;
              const taxStatutoryTick =
                row.statutoryTaxRatePct !== null
                  ? computeBarPct(row.statutoryTaxRatePct, taxScaleMax, 0)
                  : null;
              const isBelowStatutory =
                row.cashTaxRatePct !== null &&
                row.statutoryTaxRatePct !== null &&
                row.cashTaxRatePct < row.statutoryTaxRatePct;

              return (
                <div key={row.id} className={isExpanded ? 'bg-[#1D1B19]' : ''}>
                  <div className="p-4 sm:p-5">
                    {/* Row Header */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedCompanyId(isExpanded ? '' : row.id)}
                        className="text-left group flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5"
                      >
                        <span className="font-poster text-lg sm:text-xl font-bold text-[#F3EFE7] group-hover:text-[#D47A72] transition-colors">
                          {row.name}
                        </span>
                        <span className="text-[11px] font-mono text-[#969086]">
                          {row.tickerOrCountry}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`${row.name} ayrıntısını ${isExpanded ? 'kapat' : 'aç'}`}
                        onClick={() => setExpandedCompanyId(isExpanded ? '' : row.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono border border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7] transition-colors shrink-0"
                      >
                        <span>{isExpanded ? 'Kapat' : 'Açıklama'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {/* LENS: ALL (4 Visual Mini-Meters Side-by-Side) */}
                    {lens === 'all' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {/* Mini-Meter 1: Cash vs Net */}
                        <div className="bg-[#201E1C] border border-[#302D2A] p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#969086]">1. Kasaya Nakit</span>
                            <span className="text-[#F3EFE7] font-semibold tabular-nums">
                              {formatPlainBillionsOrMillions(row.cfo, sym)}
                            </span>
                          </div>
                          {row.netIncome < 0 ? (
                            <div className="h-3.5 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-1.5 flex items-center text-[10px] font-mono text-[#D47A72]">
                              Kâğıtta zarar
                            </div>
                          ) : (
                            <div className="h-2 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                              <div
                                className="h-full bg-[#6E6961]"
                                style={{ width: `${computeBarPct(row.netIncome, overviewCashMax, 4)}%` }}
                              />
                            </div>
                          )}
                          <div className="h-2.5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                            <div
                              className="h-full bg-[#EAE5DB]"
                              style={{ width: `${computeBarPct(row.cfo, overviewCashMax, 6)}%` }}
                            />
                          </div>
                          <p className="text-[10.5px] font-mono text-[#D47A72] tabular-nums">
                            {row.netIncome < 0
                              ? `Zarar: ${formatPlainBillionsOrMillions(row.netIncome, sym)}`
                              : `Net kârın ${row.cfoToNetLabel}’i nakit`}
                          </p>
                        </div>

                        {/* Mini-Meter 2: Cash Tax vs Statutory */}
                        <div className="bg-[#201E1C] border border-[#302D2A] p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#969086]">2. Ödenen Vergi</span>
                            <span
                              className={
                                isBelowStatutory
                                  ? 'text-[#D47A72] font-semibold tabular-nums'
                                  : 'text-[#F3EFE7] font-semibold tabular-nums'
                              }
                            >
                              {row.cashTaxRateLabel}
                            </span>
                          </div>
                          {row.cashTaxRatePct !== null ? (
                            <div className="relative h-3.5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                              <div
                                className={isBelowStatutory ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#8B8479]'}
                                style={{ width: `${taxWidthPct}%` }}
                              />
                              {taxStatutoryTick !== null && (
                                <div
                                  className="absolute top-0 bottom-0 w-0.5 bg-[#F3EFE7]"
                                  style={{ left: `${taxStatutoryTick}%` }}
                                />
                              )}
                            </div>
                          ) : (
                            <div className="h-3.5 w-full border border-dashed border-[#4A4640] bg-[#171615] px-1.5 flex items-center text-[10px] font-mono text-[#969086]">
                              Kâğıtta zarar
                            </div>
                          )}
                          <p className="text-[10.5px] font-mono text-[#969086] tabular-nums">
                            {row.cashTaxRatePct !== null
                              ? `Yasal oran: ${row.statutoryTaxLabel}`
                              : `${formatPlainBillionsOrMillions(row.cashTaxPaid, sym)} nakit ödedi`}
                          </p>
                        </div>

                        {/* Mini-Meter 3: CEO / Exec Share */}
                        <div className="bg-[#201E1C] border border-[#302D2A] p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#969086]">3. CEO / Yönetici</span>
                            <span
                              className={
                                row.ceoToAvgRatio === null
                                  ? 'text-[#D47A72] font-semibold'
                                  : row.ceoToAvgRatio >= 100
                                    ? 'text-[#D47A72] font-semibold tabular-nums'
                                    : 'text-[#F3EFE7] font-semibold tabular-nums'
                              }
                            >
                              {row.ceoToAvgRatio === null ? 'CEO Gizli' : row.ceoToAvgLabel}
                            </span>
                          </div>
                          {row.ceoToAvgRatio !== null ? (
                            <div className="h-3.5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                              <div
                                className={
                                  row.ceoToAvgRatio >= 100 ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#EAE5DB]'
                                }
                                style={{ width: `${computeBarPct(row.ceoToAvgRatio, 400, 6)}%` }}
                              />
                            </div>
                          ) : (
                            <div className="h-3.5 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-1.5 flex items-center text-[10px] font-mono text-[#D47A72]">
                              CEO maaşı açıklanmıyor
                            </div>
                          )}
                          <p className="text-[10.5px] font-mono text-[#C4BEB3] tabular-nums">
                            Yönetici payı:{' '}
                            <span className={row.execShareOfPayrollPct >= 1 ? 'text-[#D47A72] font-semibold' : ''}>
                              {row.execShareOfPayrollLabel}
                            </span>
                          </p>
                        </div>

                        {/* Mini-Meter 4: Related Party / Holding */}
                        <div className="bg-[#201E1C] border border-[#302D2A] p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#969086] whitespace-nowrap">4. Holding</span>
                            <span
                              className={`whitespace-nowrap tabular-nums font-semibold ${
                                row.relatedPartyType === 'holding' &&
                                (row.relatedPartyPctOfNet ?? 0) >= 10
                                  ? 'text-[#D47A72]'
                                  : 'text-[#F3EFE7]'
                              }`}
                            >
                              {row.relatedPartyPctLabel}
                            </span>
                          </div>
                          <div className="h-3.5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                            {row.relatedPartyPctOfNet !== null && row.relatedPartyPctOfNet > 0 ? (
                              <div
                                className={
                                  row.relatedPartyType === 'holding' && row.relatedPartyPctOfNet >= 10
                                    ? 'h-full bg-[#9E2A2B]'
                                    : 'h-full bg-[#8B8479]'
                                }
                                style={{ width: `${computeBarPct(row.relatedPartyPctOfNet, 105, 4)}%` }}
                              />
                            ) : (
                              <div className="h-full bg-[#3A3733]" style={{ width: '4%' }} />
                            )}
                          </div>
                          <p className="text-[10.5px] font-mono text-[#969086] tabular-nums">
                            Tutar: {row.relatedPartyAmountLabel}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* LENS: CASH (3 Paired Proportional Bars) */}
                    {lens === 'cash' && (
                      <div className="space-y-2.5">
                        {/* Bar 1: Paper Net Income */}
                        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr_140px] items-center gap-2 text-xs font-mono">
                          <span className="text-[#969086]">Kâğıttaki Net Kâr</span>
                          {row.netIncome < 0 ? (
                            <div className="h-6 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-2.5 flex items-center text-[11px] text-[#D47A72]">
                              Kâğıtta zarar yazdı ({formatPlainBillionsOrMillions(row.netIncome, sym)})
                            </div>
                          ) : (
                            <div className="h-5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                              <div
                                className="h-full bg-[#6E6961]"
                                style={{ width: `${computeBarPct(row.netIncome, cashMax, 4)}%` }}
                              />
                            </div>
                          )}
                          <span
                            className={`text-right tabular-nums font-semibold ${
                              row.netIncome < 0 ? 'text-[#D47A72]' : 'text-[#C4BEB3]'
                            }`}
                          >
                            {formatPlainBillionsOrMillions(row.netIncome, sym)}
                          </span>
                        </div>

                        {/* Bar 2: Cash Flow From Operations */}
                        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr_140px] items-center gap-2 text-xs font-mono">
                          <span className="text-[#F3EFE7] font-semibold">Kasaya Giren Nakit</span>
                          <div className="h-6 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                            <div
                              className="h-full bg-[#EAE5DB] flex items-center px-2 text-[10.5px] font-bold text-[#171615] whitespace-nowrap"
                              style={{ width: `${computeBarPct(row.cfo, cashMax, 12)}%` }}
                            >
                              {row.cfoToNetLabel}
                            </div>
                          </div>
                          <span className="text-right tabular-nums font-bold text-[#F3EFE7]">
                            {formatPlainBillionsOrMillions(row.cfo, sym)}
                          </span>
                        </div>

                        {/* Bar 3: Shareholder Payout */}
                        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr_140px] items-center gap-2 text-xs font-mono">
                          <span className="text-[#D47A72]">Ortaklara Dağıtılan</span>
                          <div className="h-5 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                            <div
                              className="h-full bg-[#9E2A2B]"
                              style={{ width: `${computeBarPct(row.shareholderPayout, cashMax, 3)}%` }}
                            />
                          </div>
                          <span className="text-right tabular-nums text-[#D47A72] font-semibold">
                            {formatPlainBillionsOrMillions(row.shareholderPayout, sym)}
                          </span>
                        </div>

                        <p className="text-[11px] font-mono text-[#969086] pt-1">
                          Yatırım sonrası kalan: {formatPlainBillionsOrMillions(row.fcf, sym)} · Ortaklara dağıtılan /
                          maaş bütçesi: <span className="text-[#F3EFE7]">{row.payoutToPayrollLabel}</span>
                        </p>
                      </div>
                    )}

                    {/* LENS: TAX (Wide Visual Tax Bar + Statutory Vertical Line) */}
                    {lens === 'tax' && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                          <span className="text-[#C4BEB3]">
                            Vergi öncesi kâr: <strong className="text-[#F3EFE7]">{formatPlainBillionsOrMillions(row.ebt, sym)}</strong>{' '}
                            · Nakit ödenen vergi: <strong className="text-[#F3EFE7]">{formatPlainBillionsOrMillions(row.cashTaxPaid, sym)}</strong>
                          </span>
                          <span className={isBelowStatutory ? 'text-[#D47A72] font-bold' : 'text-[#F3EFE7] font-bold'}>
                            Gerçek: {row.cashTaxRateLabel} · Yasal: {row.statutoryTaxLabel}
                          </span>
                        </div>

                        {row.cashTaxRatePct !== null ? (
                          <div className="relative h-7 w-full bg-[#2B2825] overflow-hidden">
                            <div
                              className={`h-full flex items-center px-2.5 text-[11px] font-mono font-bold whitespace-nowrap ${
                                isBelowStatutory
                                  ? 'bg-[#9E2A2B] text-[#FAF8F3]'
                                  : 'bg-[#8B8479] text-[#171615]'
                              }`}
                              style={{ width: `${taxWidthPct}%` }}
                            >
                              {row.cashTaxRateLabel}
                            </div>
                            {taxStatutoryTick !== null && (
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-[#F3EFE7]"
                                style={{ left: `${taxStatutoryTick}%` }}
                                title={`Yasal oran: ${row.statutoryTaxLabel}`}
                              />
                            )}
                          </div>
                        ) : (
                          <div className="h-7 w-full border border-dashed border-[#4A4640] bg-[#201E1C] px-3 flex items-center text-xs font-mono text-[#C4BEB3]">
                            Vergi öncesi zarar — oran hesaplanmaz ({formatPlainBillionsOrMillions(row.cashTaxPaid, sym)} nakit vergi ödedi)
                          </div>
                        )}
                      </div>
                    )}

                    {/* LENS: EXEC (Dual Visual Bars: CEO Ratio + Exec Share of Payroll) */}
                    {lens === 'exec' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                            <span className="text-[#C4BEB3]">CEO = 1 Çalışanın Kaç Katı?</span>
                            <span className={row.ceoToAvgRatio === null || row.ceoToAvgRatio >= 100 ? 'text-[#D47A72] font-bold' : 'text-[#F3EFE7] font-bold'}>
                              {row.ceoToAvgRatio === null ? 'GİZLİ' : row.ceoToAvgLabel}
                            </span>
                          </div>
                          {row.ceoToAvgRatio !== null ? (
                            <div className="h-6 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                              <div
                                className={
                                  row.ceoToAvgRatio >= 100 ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#EAE5DB]'
                                }
                                style={{ width: `${computeBarPct(row.ceoToAvgRatio, 400, 8)}%` }}
                              />
                            </div>
                          ) : (
                            <div className="h-6 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-2.5 flex items-center text-[11px] font-mono text-[#D47A72]">
                              CEO’nun kendi maaşı halka açıklanmıyor
                            </div>
                          )}
                          <p className="text-[11px] font-mono text-[#969086] tabular-nums">
                            1 çalışan: {row.avgEmployeeCostLabel} · CEO: {row.ceoPayLabel}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                            <span className="text-[#C4BEB3]">Tüm Yöneticiler / Maaş Bütçesi</span>
                            <span className={row.execShareOfPayrollPct >= 1 ? 'text-[#D47A72] font-bold' : 'text-[#F3EFE7] font-bold'}>
                              {row.execShareOfPayrollLabel} ({row.execTotalPackageLabel})
                            </span>
                          </div>
                          <div className="h-6 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                            <div
                              className={
                                row.execShareOfPayrollPct >= 1 ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#8B8479]'
                              }
                              style={{ width: `${computeBarPct(row.execShareOfPayrollPct, 5, 4)}%` }}
                            />
                          </div>
                          <p className="text-[11px] font-mono text-[#969086]">
                            {row.execShareOfPayrollPct >= 1
                              ? 'Avrupa sanayi devlerinin (binde 1–4) çok üzerinde'
                              : 'Toplam bordro içinde düşük oran (%0,1–%0,4)'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* LENS: RELATED PARTY (Wide Bar: Holding Invoice % of Net Profit) */}
                    {lens === 'related' && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-[#C4BEB3]">{row.relatedPartySummary}</span>
                          <span className="font-mono tabular-nums font-bold text-[#F3EFE7]">
                            {row.relatedPartyAmountLabel}{' '}
                            <span
                              className={
                                row.relatedPartyType === 'holding' && (row.relatedPartyPctOfNet ?? 0) >= 10
                                  ? 'text-[#D47A72]'
                                  : 'text-[#969086]'
                              }
                            >
                              ({row.relatedPartyPctLabel})
                            </span>
                          </span>
                        </div>
                        <div className="h-6 w-full bg-[#2B2825] overflow-hidden">
                          {row.relatedPartyPctOfNet !== null && row.relatedPartyPctOfNet > 0 ? (
                            <div
                              className={`h-full flex items-center px-2.5 text-[11px] font-mono font-bold whitespace-nowrap ${
                                row.relatedPartyType === 'holding' && row.relatedPartyPctOfNet >= 10
                                  ? 'bg-[#9E2A2B] text-[#FAF8F3]'
                                  : 'bg-[#8B8479] text-[#171615]'
                              }`}
                              style={{ width: `${computeBarPct(row.relatedPartyPctOfNet, 105, 6)}%` }}
                            >
                              {row.relatedPartyPctLabel}
                            </div>
                          ) : (
                            <div className="h-full px-2.5 flex items-center text-[11px] font-mono text-[#969086]">
                              {row.relatedPartyType === 'loss'
                                ? `Zarar yılı — yine de ${row.relatedPartyAmountLabel} grup ödemesi`
                                : 'Ana holding faturası yok / ihmal edilebilir'}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div data-testid={`profit-reality-detail-${row.id}`}>
                      <ExpandedFootnoteContent row={row} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* OPTIONAL: TABLE VIEW */
          <>
            <p className="lg:hidden text-[11px] font-mono text-[#969086] mb-2">
              ← Tüm sütunlar için tabloyu yana kaydırabilir veya yukarıdan tek başlık seçebilirsin →
            </p>
            <div className="overflow-x-auto border border-[#302D2A] bg-[#171615]">
              <table
                data-testid="profit-reality-table"
                className="w-full min-w-[760px] lg:min-w-0 text-left border-collapse text-xs"
              >
                <thead>
                  <tr className="border-b border-[#9E2A2B] bg-[#1D1B19] font-mono text-[11px] text-[#C4BEB3]">
                    <th scope="col" className="py-3 px-3 font-medium">
                      Şirket
                    </th>

                    {lens === 'all' && (
                      <>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Kasaya Giren Nakit
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Ödenen Vergi
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          CEO / Yönetici
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Holding Faturası
                        </th>
                      </>
                    )}

                    {lens === 'cash' && (
                      <>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Kâğıttaki Net Kâr
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Kasaya Giren Nakit
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Yatırım Sonrası Kalan
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Ortaklara Dağıtılan
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Nakit / Kâr Farkı
                        </th>
                      </>
                    )}

                    {lens === 'tax' && (
                      <>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Vergi Öncesi Kâr
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Devlete Ödenen Nakit
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Yasal Oran
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-left">
                          Gerçekte Ödenen Oran
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Kâğıttaki Vergi
                        </th>
                      </>
                    )}

                    {lens === 'exec' && (
                      <>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          1 Çalışan (Yıllık)
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          CEO’nun 1 Yıllık Paketi
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          İşçinin Kaç Katı?
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Tüm Yöneticiler
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Maaş Bütçesi Payı
                        </th>
                      </>
                    )}

                    {lens === 'related' && (
                      <>
                        <th scope="col" className="py-3 px-2.5 font-medium">
                          Kime Ödendi?
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          2025 Tutarı
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Ana Ortaklık Kârı
                        </th>
                        <th scope="col" className="py-3 px-2.5 font-medium text-right">
                          Net Kâra Oranı
                        </th>
                      </>
                    )}

                    <th scope="col" className="py-3 px-2.5 font-medium text-right whitespace-nowrap">
                      Ayrıntı
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#2B2825]">
                  {visibleRows.map((row) => {
                    const isExpanded = expandedCompanyId === row.id;
                    const colCount = lens === 'all' || lens === 'related' ? 6 : 7;
                    const sym = unitToSymbol(row.currencyUnit);

                    const taxBarMax = Math.max(
                      row.statutoryTaxRatePct ?? 30,
                      row.cashTaxRatePct ?? 0,
                      40
                    );
                    const actualTaxWidthPct =
                      row.cashTaxRatePct !== null
                        ? Math.min(100, Math.max(2, (row.cashTaxRatePct / taxBarMax) * 100))
                        : 0;
                    const statutoryMarkerPct =
                      row.statutoryTaxRatePct !== null
                        ? Math.min(100, (row.statutoryTaxRatePct / taxBarMax) * 100)
                        : null;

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
                              <span className="text-[11px] font-mono text-[#969086] block mt-0.5">
                                {row.tickerOrCountry}
                              </span>
                            </button>
                          </td>

                          {lens === 'all' && (
                            <>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                                <span className="text-[#F3EFE7] font-semibold block whitespace-nowrap">
                                  {formatPlainBillionsOrMillions(row.cfo, sym)}
                                </span>
                                <span
                                  className={
                                    row.netIncome < 0
                                      ? 'text-[11px] text-[#D47A72] block mt-0.5 whitespace-nowrap'
                                      : 'text-[11px] text-[#969086] block mt-0.5 whitespace-nowrap'
                                  }
                                >
                                  {row.netIncome < 0
                                    ? `Kâğıtta zarar: ${formatPlainBillionsOrMillions(row.netIncome, sym)}`
                                    : `Net kâr: ${formatPlainBillionsOrMillions(row.netIncome, sym)} (${row.cfoToNetLabel})`}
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
                                <span className="text-[11px] text-[#969086] block mt-0.5 whitespace-nowrap">
                                  {row.cashTaxRatePct !== null
                                    ? `Yasal oran ${row.statutoryTaxLabel}`
                                    : `${formatPlainBillionsOrMillions(row.cashTaxPaid, sym)} ödedi`}
                                </span>
                              </td>

                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top">
                                <span
                                  className={
                                    row.ceoToAvgRatio === null
                                      ? 'text-[#969086] block whitespace-nowrap'
                                      : row.ceoToAvgRatio >= 100
                                        ? 'text-[#D47A72] font-semibold block whitespace-nowrap'
                                        : 'text-[#F3EFE7] font-semibold block whitespace-nowrap'
                                  }
                                >
                                  {row.ceoToAvgRatio === null
                                    ? 'CEO maaşı gizli'
                                    : `İşçinin ${row.ceoToAvgLabel}`}
                                </span>
                                <span
                                  className={
                                    row.execShareOfPayrollPct >= 1
                                      ? 'text-[11px] text-[#D47A72] font-medium block mt-0.5 whitespace-nowrap'
                                      : 'text-[11px] text-[#969086] block mt-0.5 whitespace-nowrap'
                                  }
                                >
                                  Yöneticiler: {row.execShareOfPayrollLabel}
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
                                <span className="text-[11px] text-[#969086] block mt-0.5 whitespace-nowrap">
                                  {row.relatedPartyAmountLabel}
                                </span>
                              </td>
                            </>
                          )}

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
                                  {formatPlainBillionsOrMillions(row.netIncome, sym)}
                                </span>
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                                {formatPlainBillionsOrMillions(row.cfo, sym)}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
                                <span
                                  className={
                                    row.fcf < 0 ? 'text-[#D47A72] font-semibold' : 'text-[#C4BEB3]'
                                  }
                                >
                                  {formatPlainBillionsOrMillions(row.fcf, sym)}
                                </span>
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
                                <span className="text-[#F3EFE7] font-semibold block">
                                  {formatPlainBillionsOrMillions(row.shareholderPayout, sym)}
                                </span>
                                <span className="text-[11px] text-[#969086]">
                                  Maaş bütçesinin {row.payoutToPayrollLabel}
                                </span>
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
                                <span className="text-[#D47A72] font-semibold block">
                                  {row.cfoToNetLabel}
                                </span>
                                {row.tms29Impact !== null && (
                                  <span className="text-[11px] text-[#969086]">
                                    Enflasyon düzeltmesi:{' '}
                                    {row.tms29Impact > 0 ? '+' : ''}
                                    {formatPlainBillionsOrMillions(row.tms29Impact, 'TL')}
                                  </span>
                                )}
                              </td>
                            </>
                          )}

                          {lens === 'tax' && (
                            <>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                                {formatPlainBillionsOrMillions(row.ebt, sym)}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                                {formatPlainBillionsOrMillions(row.cashTaxPaid, sym)}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                                {row.statutoryTaxLabel}
                              </td>
                              <td className="py-3 px-2.5 align-top min-w-[165px]">
                                <div className="flex items-center justify-between gap-2 font-mono tabular-nums mb-1">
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
                                  {row.cashTaxRatePct !== null &&
                                    row.statutoryTaxRatePct !== null && (
                                      <span className="text-[10.5px] text-[#969086]">
                                        {row.cashTaxRatePct < row.statutoryTaxRatePct
                                          ? 'Yasalın altında'
                                          : 'Yasal üstü'}
                                      </span>
                                    )}
                                </div>
                                {row.cashTaxRatePct !== null ? (
                                  <div
                                    className="relative h-2.5 w-full bg-[#2B2825] overflow-hidden"
                                    aria-hidden="true"
                                  >
                                    <div
                                      className={
                                        row.statutoryTaxRatePct !== null &&
                                        row.cashTaxRatePct < row.statutoryTaxRatePct
                                          ? 'h-full bg-[#9E2A2B]'
                                          : 'h-full bg-[#8B8479]'
                                      }
                                      style={{ width: `${actualTaxWidthPct}%` }}
                                    />
                                    {statutoryMarkerPct !== null && (
                                      <div
                                        className="absolute top-0 bottom-0 w-0.5 bg-[#F3EFE7]"
                                        style={{ left: `${statutoryMarkerPct}%` }}
                                        title={`Yasal oran: ${row.statutoryTaxLabel}`}
                                      />
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-[10.5px] text-[#969086]">
                                    Kâğıtta zarar — oran hesaplanmaz
                                  </p>
                                )}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                                {row.accountingEtrLabel}
                              </td>
                            </>
                          )}

                          {lens === 'exec' && (
                            <>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                                {row.avgEmployeeCostLabel}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                                {row.ceoPayLabel}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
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
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7]">
                                {row.execTotalPackageLabel}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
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

                          {lens === 'related' && (
                            <>
                              <td className="py-3 px-2.5 text-left text-[#C4BEB3] align-top max-w-[300px]">
                                {row.relatedPartySummary}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#F3EFE7] font-semibold">
                                {row.relatedPartyAmountLabel}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap text-[#C4BEB3]">
                                {formatPlainBillionsOrMillions(row.netIncomeParent, sym)}
                              </td>
                              <td className="py-3 px-2.5 text-right font-mono tabular-nums align-top whitespace-nowrap">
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

                          <td className="py-3 px-2.5 text-right align-top whitespace-nowrap">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={`${row.name} ayrıntısını ${isExpanded ? 'kapat' : 'aç'}`}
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

                        {isExpanded && (
                          <tr data-testid={`profit-reality-detail-${row.id}`}>
                            <td colSpan={colCount} className="p-0">
                              <ExpandedFootnoteContent row={row} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <p className="mt-3 text-[11px] font-mono text-[#969086] leading-relaxed">
          Not: * işaretli zarar şirketlerinde holding faturası oranı, o yılki zarar büyüklüğüne göre
          verilmiştir. BASF’nin ödediği vergi (946 Milyon €) ana faaliyetten ödenen net vergidir.
          TotalEnergies’te çalışan maliyeti (9,97 Milyar $) toplam bordro kalemleriyle birebir
          örtüşmediği için temettü/maaş oranı boş bırakılmıştır.
        </p>
      </div>

      {/* Collapsible Visual Audit Limits Panel */}
      <div className="bg-[#201E1C] border border-[#302D2A]">
        <button
          type="button"
          aria-expanded={showRegulatorDetails}
          onClick={() => setShowRegulatorDetails((prev) => !prev)}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#262320] transition-colors"
        >
          <div>
            <p className="text-xs font-mono text-[#D47A72] font-medium">
              Bağımsız Denetim Gerçeği
            </p>
            <p className="font-poster text-xl font-bold text-[#F3EFE7]">
              “Denetim raporu temiz çıktı” demek her şey yolunda mı demek?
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
              <div className="bg-[#171615] border border-[#302D2A] p-4 space-y-2.5">
                <p className="font-mono font-semibold text-[#F3EFE7]">
                  “Temiz Rapor” = %100 Garanti Değildir
                </p>
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] tabular-nums">
                    <span className="text-[#969086]">10 Mr € kârlı devde “önemsiz” sayılabilen eşik (%5)</span>
                    <span className="text-[#D47A72] font-bold">500 Mn €</span>
                  </div>
                  <div className="h-3 w-full bg-[#2B2825] overflow-hidden" aria-hidden="true">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '5%' }} />
                  </div>
                </div>
                <p>
                  Bağımsız denetim muhasebe kurallarına uyumu kontrol eder; holdinge kesilen her
                  faturanın adil olduğunu garanti etmez.
                </p>
              </div>
              <div className="bg-[#171615] border border-[#302D2A] p-4 space-y-2.5">
                <p className="font-mono font-semibold text-[#F3EFE7]">
                  “Temiz Rapor” Alıp Batan 2 Dev
                </p>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between font-mono text-[11px] tabular-nums">
                      <span className="text-[#F3EFE7]">Wirecard (Almanya · 2020)</span>
                      <span className="text-[#D47A72] font-bold">1,9 Mr € eksik nakit</span>
                    </div>
                    <div className="h-2.5 w-full bg-[#2B2825] mt-1" aria-hidden="true">
                      <div className="h-full bg-[#9E2A2B]" style={{ width: '100%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-[11px] tabular-nums">
                      <span className="text-[#F3EFE7]">Carillion (İngiltere · 2018)</span>
                      <span className="text-[#D47A72] font-bold">1,05 Mr £ açık</span>
                    </div>
                    <div className="h-2.5 w-full bg-[#2B2825] mt-1" aria-hidden="true">
                      <div className="h-full bg-[#9E2A2B]" style={{ width: '55%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {AUDIT_REGULATOR_FINDINGS.map((item) => {
                const bar = REGULATOR_BAR_CONFIG[item.id] ?? { pct: 50, caption: '' };
                return (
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
                      <div className="h-2.5 w-full bg-[#2B2825] mb-2 overflow-hidden" aria-hidden="true">
                        <div
                          className="h-full bg-[#9E2A2B]"
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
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
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#302D2A] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#C4BEB3]">
                13 büyük şirketin tüm 2025 nakit, vergi, CEO maaşı ve holding faturaları tek 15
                sayfalık PDF raporunda toplandı.
              </p>
              <a
                href="/assets/aistudio/2025_Mali_Y_l__13_Dev__irket_B_t_nle_ik_Finansal_Analiz_Raporu_d5cd5a4f.pdf"
                download="2025-13-Dev-Sirket-Butunlesik-Finansal-Analiz-Raporu.pdf"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#F3EFE7] text-[#F3EFE7] hover:bg-[#9E2A2B] hover:border-[#9E2A2B] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                15 Sayfalık Tam Raporu İndir (PDF)
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
