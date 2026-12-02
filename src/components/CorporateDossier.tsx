import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { AUDITED_COMPANIES, type AuditedCompany, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import {
  filterAndSortCompanies,
  formatTrNumber,
  type CompanySortKey,
} from '../lib/surplusMath';
import {
  computeBarPct,
  computeProfitSplit100,
  formatPlainBillionsOrMillions,
} from '../lib/blackBoxHelpers';

interface CorporateDossierProps {
  embedded?: boolean;
  onSendToCalculator: (companyId: string) => void;
  onOpenProfitReality?: () => void;
}

type ProfitLayer = 'ebitda' | 'ebit' | 'net';

const CALCULATOR_SUPPORTED_IDS = new Set([
  'inditex',
  'tupras',
  'ford-otosan',
  'bmw',
  'ulker',
  'vw',
]);

const PROFIT_LAYER_META: Record<
  ProfitLayer,
  { label: string; shortDesc: string }
> = {
  ebitda: {
    label: '1. İlk Kâr',
    shortDesc: 'Ham madde ve işçi maaşı çıktıktan sonra kasada kalan ilk kâr (vergi ve faiz öncesi).',
  },
  ebit: {
    label: '2. İşletme Kârı',
    shortDesc: 'Makine ve bina yıpranması düştükten sonra şirketin ana işinden bıraktığı kâr.',
  },
  net: {
    label: '3. Son Kâr (Net)',
    shortDesc: 'Banka faizi, devlet vergisi ve cezalar ödendikten sonra kalan en son kâr.',
  },
};

function getTierLabel(tier: AuditedCompany['tier']): string {
  switch (tier) {
    case 'extreme-surplus':
      return 'Patron işçiden fazla alıyor';
    case 'balanced-pressure':
      return 'Kâr baskısı / yeniden yapılanma';
    case 'cyclical-squeeze':
      return 'Kâr marjı daralan';
    case 'loss':
      return 'Dava / yönetim zararı';
  }
}

function getLayerValues(company: AuditedCompany, layer: ProfitLayer): {
  ratio: number | null;
  profitEurMn: number | null;
} {
  if (layer === 'ebitda') {
    return { ratio: company.payrollToEbitda, profitEurMn: company.ebitdaEurMn };
  }
  if (layer === 'ebit') {
    return { ratio: company.payrollToEbit, profitEurMn: company.ebitEurMn };
  }
  return { ratio: company.payrollToNet, profitEurMn: company.netIncomeEurMn };
}

function formatBossRatioParts(
  ratio: number | null,
  rawProfitVal: number | null,
  region: RegionCode
): { main: string; sub?: string } {
  if (rawProfitVal === null) return { main: 'Açıklanmadı' };
  if (rawProfitVal <= 0) return { main: 'Zarar etti' };
  if (ratio === null || !Number.isFinite(ratio)) return { main: 'Açıklanmadı' };
  const bossPerUnit = 1 / ratio;
  const unit = region === 'EU' ? '€' : 'TL';
  return {
    main: `${formatTrNumber(bossPerUnit, 2)} ${unit}`,
    sub: `her 1 ${unit} maaşa`,
  };
}

function SplitVisualBar({
  payroll,
  profit,
  unit,
  label,
}: {
  payroll: number;
  profit: number | null;
  unit: '€' | 'TL';
  label: string;
}) {
  const split = computeProfitSplit100(payroll, profit);

  if (profit === null) {
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono text-[#969086]">
          <span>{label}</span>
          <span>Açıklanmadı</span>
        </div>
        <div className="h-5 w-full bg-[#2B2825] border border-[#3A3733] flex items-center justify-center text-[10px] font-mono text-[#969086]">
          Bu kâr katmanı raporda ayrı açıklanmadı
        </div>
      </div>
    );
  }

  if (profit <= 0 || !split) {
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono">
          <span className="text-[#C4BEB3]">{label}</span>
          <span className="text-[#D47A72] font-semibold">Zarar etti</span>
        </div>
        <div className="h-5 w-full bg-[#2A1B1B] border border-[#7D2021] flex items-center justify-center text-[10px] font-mono text-[#D47A72]">
          2025’te bu katmanda kâğıt üzerinde zarar yazdı
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] font-mono tabular-nums">
        <span className="text-[#C4BEB3]">{label}</span>
        <span className="text-[#F3EFE7] font-semibold">
          İşçi {split.worker} {unit} · Şirket {split.company} {unit}
        </span>
      </div>
      <div className="h-5 w-full flex overflow-hidden border border-[#3A3733] font-mono text-[10px] font-semibold tabular-nums">
        <div
          className="bg-[#524E47] text-[#F3EFE7] flex items-center justify-center px-1 truncate"
          style={{ width: `${split.worker}%` }}
        >
          {split.worker >= 22 ? `İşçi ${split.worker}` : split.worker}
        </div>
        <div
          className="bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center px-1 truncate"
          style={{ width: `${split.company}%` }}
        >
          {split.company >= 22 ? `Kâr ${split.company}` : split.company}
        </div>
      </div>
    </div>
  );
}

export function CorporateDossier({
  embedded = false,
  onSendToCalculator,
  onOpenProfitReality,
}: CorporateDossierProps) {
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<CompanySortKey>('surplus-desc');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [chartLayer, setChartLayer] = useState<ProfitLayer>('ebitda');
  const [expandedId, setExpandedId] = useState<string>(embedded ? '' : 'inditex');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const uniqueSectors = useMemo(
    () => Array.from(new Set(AUDITED_COMPANIES.map((c) => c.sector))),
    []
  );

  const visibleCompanies = useMemo(() => {
    const base = filterAndSortCompanies(AUDITED_COMPANIES, region, searchQuery, sortBy);
    if (sectorFilter === 'ALL') return base;
    return base.filter((c) => c.sector === sectorFilter);
  }, [region, sectorFilter, searchQuery, sortBy]);

  const comparedCompanies = compareIds
    .map((id) => AUDITED_COMPANIES.find((c) => c.id === id))
    .filter((c): c is AuditedCompany => Boolean(c));

  const maxCompareWage = Math.max(
    ...comparedCompanies.map((c) => c.costPerEmployeeEur ?? 0),
    1
  );

  const toggleCompare = (companyId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(companyId)) return prev.filter((id) => id !== companyId);
      if (prev.length >= 2) return [prev[1], companyId];
      return [...prev, companyId];
    });
  };

  const isFordVsVwActive =
    compareIds.length === 2 &&
    compareIds.includes('ford-otosan') &&
    compareIds.includes('vw');

  const handleToggleFordVsVw = () => {
    if (isFordVsVwActive) {
      setCompareIds([]);
    } else {
      setCompareIds(['ford-otosan', 'vw']);
    }
  };

  const Wrapper = embedded ? 'div' : 'section';
  return (
    <Wrapper
      id="sirket-karnesi"
      className={
        embedded
          ? 'scroll-mt-20'
          : 'scroll-mt-16 py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#EAE5DB]'
      }
    >
      <div className={embedded ? '' : 'max-w-[1200px] mx-auto px-4 sm:px-6'}>
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div className="max-w-3xl">
            {!embedded && (
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
                04 · 13 Büyük Şirketin 2025 Gerçek Kasası
              </p>
            )}
            <h3
              className={`font-poster font-bold text-[#181715] leading-[1.06] mb-2 ${
                embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl lg:text-5xl'
              }`}
            >
              13 Dev Şirket: Her 100 birimin ne kadarı işçiye, ne kadarı kâra gitti?
            </h3>
            <p className="text-xs sm:text-sm text-[#3F3C37] leading-relaxed">
              <strong className="text-[#181715]">Koyu gri = işçi (maaş+sigorta)</strong>,{' '}
              <strong className="text-[#9E2A2B]">kırmızı = şirket kârı</strong>. Detay ve resmi rapor için
              şirkete tıkla.
            </p>
          </div>

          {/* Graphic vs Table Toggle */}
          <div
            role="group"
            aria-label="Görünüm modu"
            className="inline-flex border border-[#C9C2B5] bg-[#FAF8F3] self-start lg:self-auto shrink-0"
          >
            <button
              type="button"
              data-testid="companies-view-chart"
              aria-pressed={viewMode === 'chart'}
              onClick={() => setViewMode('chart')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'chart'
                  ? 'bg-[#171615] text-[#F3EFE7]'
                  : 'text-[#3F3C37] hover:bg-[#EAE5DB]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grafik Görünüm</span>
            </button>
            <button
              type="button"
              data-testid="companies-view-table"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-[#171615] text-[#F3EFE7]'
                  : 'text-[#3F3C37] hover:bg-[#EAE5DB]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tablo Görünüm</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Region filter, Sector filter, Search, Sort, Quick Compare */}
        <div className="flex flex-col gap-3 pb-5 mb-5 border-b border-[#C9C2B5]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Şirket bölge filtresi">
              {(
                [
                  { id: 'ALL', label: `Hepsi (${AUDITED_COMPANIES.length})` },
                  {
                    id: 'EU',
                    label: `Avrupa (${AUDITED_COMPANIES.filter((c) => c.region === 'EU').length})`,
                  },
                  {
                    id: 'TR',
                    label: `Türkiye (${AUDITED_COMPANIES.filter((c) => c.region === 'TR').length})`,
                  },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={region === btn.id}
                  onClick={() => setRegion(btn.id)}
                  className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap ${
                    region === btn.id
                      ? 'bg-[#171615] border-[#171615] text-[#F3EFE7]'
                      : 'bg-[#FAF8F3] border-[#C9C2B5] text-[#181715] hover:border-[#181715]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="quick-compare-ford-vw"
              aria-pressed={isFordVsVwActive}
              onClick={handleToggleFordVsVw}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap ${
                isFordVsVwActive
                  ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                  : 'bg-[#FAF8F3] border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-[#FAF8F3]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ford Otosan vs. Volkswagen Kıyasla</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6E6962] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="company-search" className="sr-only">
                Şirket veya sektör ara
              </label>
              <input
                id="company-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Şirket ara (örn. Zara, Tüpraş)..."
                className="pl-8 pr-3 py-2 text-xs bg-[#FAF8F3] border border-[#C9C2B5] text-[#181715] w-56 focus:outline-none focus:border-[#181715]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="company-sector" className="text-xs font-semibold text-[#3F3C37]">
                Sektör:
              </label>
              <select
                id="company-sector"
                data-testid="company-sector-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-[#FAF8F3] border border-[#C9C2B5] text-[#181715] focus:outline-none focus:border-[#181715]"
              >
                <option value="ALL">Tüm Sektörler</option>
                {uniqueSectors.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="company-sort" className="text-xs font-semibold text-[#3F3C37]">
                Sırala:
              </label>
              <select
                id="company-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CompanySortKey)}
                className="px-3 py-2 text-xs font-medium bg-[#FAF8F3] border border-[#C9C2B5] text-[#181715] focus:outline-none focus:border-[#181715]"
              >
                <option value="surplus-desc">Patronun Kâr Payı (En Yüksek)</option>
                <option value="wage-desc">İşçi Maaşı (En Yüksek)</option>
                <option value="payroll-desc">Toplam Maaş Büyüklüğü</option>
              </select>
            </div>
          </div>
        </div>

        {/* Visual Side-by-Side Comparison Tray (up to 2 Companies) */}
        {comparedCompanies.length > 0 && (
          <div
            data-testid="company-comparison-panel"
            className="mb-6 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#302D2A]">
              <div>
                <p className="text-xs font-mono text-[#D47A72] font-medium">
                  Yan yana görsel kıyaslama ({comparedCompanies.length} / 2)
                </p>
                <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#F3EFE7]">
                  {comparedCompanies.length === 2
                    ? `${comparedCompanies[0].name} vs. ${comparedCompanies[1].name}`
                    : `${comparedCompanies[0].name} seçildi — kıyaslamak için 1 şirket daha ekle`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium border border-[#4A4640] text-[#F3EFE7] hover:bg-[#9E2A2B] hover:border-[#9E2A2B] transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Kıyaslamayı Kapat
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {comparedCompanies.map((co) => {
                const unit: '€' | 'TL' = co.region === 'EU' ? '€' : 'TL';
                const wagePct = computeBarPct(co.costPerEmployeeEur, maxCompareWage, 8);
                return (
                  <div key={co.id} className="bg-[#201E1C] border border-[#302D2A] p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#302D2A]">
                      <div>
                        <p className="font-poster text-xl font-bold text-[#F3EFE7]">{co.name}</p>
                        <p className="text-xs font-mono text-[#969086]">
                          {co.tickerOrCountry} · {co.sector} ·{' '}
                          {co.employees ? `${formatTrNumber(co.employees)} çalışan` : 'Çalışan gizli'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(co.id)}
                        className="text-xs font-mono text-[#D47A72] hover:text-[#F3EFE7] underline"
                      >
                        Çıkar
                      </button>
                    </div>

                    {/* Visual Wage Comparison Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono tabular-nums">
                        <span className="text-[#C4BEB3]">1 Çalışan Yıllık Maliyeti</span>
                        <span className="text-[#F3EFE7] font-semibold">
                          {co.costPerEmployeeEur
                            ? `${formatTrNumber(co.costPerEmployeeEur)} € / yıl`
                            : 'Açıklanmadı'}
                        </span>
                      </div>
                      <div className="h-3 bg-[#171615] border border-[#302D2A] w-full">
                        <div className="h-full bg-[#C4BEB3]" style={{ width: `${wagePct}%` }} />
                      </div>
                    </div>

                    <SplitVisualBar
                      payroll={co.payrollEurMn}
                      profit={co.ebitdaEurMn}
                      unit={unit}
                      label="1. İlk Kâr Paylaşımı (100 birimde)"
                    />
                    <SplitVisualBar
                      payroll={co.payrollEurMn}
                      profit={co.ebitEurMn}
                      unit={unit}
                      label="2. İşletme Kârı Paylaşımı"
                    />
                    <SplitVisualBar
                      payroll={co.payrollEurMn}
                      profit={co.netIncomeEurMn}
                      unit={unit}
                      label="3. Son Kâr (Net) Paylaşımı"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Chart Layer Switcher (Only in Graphic View) */}
        {viewMode === 'chart' && (
          <div className="bg-[#FAF8F3] border border-[#C9C2B5] p-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Grafik kâr katmanı">
              {(['ebitda', 'ebit', 'net'] as const).map((layerKey) => (
                <button
                  key={layerKey}
                  type="button"
                  aria-pressed={chartLayer === layerKey}
                  onClick={() => setChartLayer(layerKey)}
                  className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                    chartLayer === layerKey
                      ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                      : 'bg-[#F5F2EB] border-[#C9C2B5] text-[#181715] hover:border-[#181715]'
                  }`}
                >
                  {PROFIT_LAYER_META[layerKey].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#4F4B45] leading-relaxed">
              {PROFIT_LAYER_META[chartLayer].shortDesc}
            </p>
          </div>
        )}

        {/* Empty State */}
        {visibleCompanies.length === 0 ? (
          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-10 text-center">
            <p className="font-poster text-xl font-bold text-[#181715] mb-2">
              Aradığın şirket bulunamadı.
            </p>
            <p className="text-sm text-[#4F4B45] mb-4">
              Başka bir isim veya sektör dene ya da filtreleri temizle.
            </p>
            <button
              type="button"
              onClick={() => {
                setRegion('ALL');
                setSectorFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#171615] text-[#F3EFE7]"
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="bg-[#FAF8F3] border border-[#C9C2B5] divide-y divide-[#DDD7CB]">
            {/* Sticky Header Row */}
            {viewMode === 'chart' ? (
              <div
                data-testid="companies-sticky-header"
                className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 text-xs font-mono font-medium text-[#F3EFE7] bg-[#171615] sticky top-14 z-20 border-b border-[#9E2A2B]"
              >
                <div className="col-span-4">Şirket · Toplam Maaş</div>
                <div className="col-span-6 flex items-center justify-between">
                  <span>Paylaşılan 100 birimde: Koyu Gri = İşçi · Kırmızı = Şirket Kârı</span>
                  <span className="text-[#D47A72]">{PROFIT_LAYER_META[chartLayer].label}</span>
                </div>
                <div className="col-span-2 text-right">1 Birim Maaşa Kâr</div>
              </div>
            ) : (
              <div
                data-testid="companies-sticky-header"
                className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 text-xs font-mono font-medium text-[#F3EFE7] bg-[#171615] sticky top-14 z-20 border-b border-[#9E2A2B]"
              >
                <div className="col-span-4">Şirket · İş Kolu</div>
                <div className="col-span-2 text-right">Tüm Çalışanlara Ödenen</div>
                <div className="col-span-2 text-right">İlk Kâr (1 birim maaşa)</div>
                <div className="col-span-2 text-right">İşletme Kârı</div>
                <div className="col-span-2 text-right">Son Kâr (Net)</div>
              </div>
            )}

            {visibleCompanies.map((company) => {
              const isExpanded = expandedId === company.id;
              const isCompared = compareIds.includes(company.id);
              const unit: '€' | 'TL' = company.region === 'EU' ? '€' : 'TL';

              const activeLayer = getLayerValues(company, chartLayer);
              const activeSplit = computeProfitSplit100(
                company.payrollEurMn,
                activeLayer.profitEurMn
              );
              const activeParts = formatBossRatioParts(
                activeLayer.ratio,
                activeLayer.profitEurMn,
                company.region
              );

              // Waterfall bar domain for expanded drawer (in company's primary display values: € for all since all have EurMn, plus TL sublabel for TR)
              const waterfallMax = Math.max(
                company.payrollEurMn,
                Math.abs(company.ebitdaEurMn ?? 0),
                Math.abs(company.ebitEurMn ?? 0),
                Math.abs(company.netIncomeEurMn ?? 0),
                1
              );

              return (
                <div key={company.id} className="transition-colors">
                  {viewMode === 'chart' ? (
                    /* GRAPHIC ROW VIEW (Default) */
                    <div
                      className={`px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center hover:bg-[#F1EDE4] transition-colors ${
                        isExpanded ? 'bg-[#F1EDE4]' : ''
                      }`}
                    >
                      <div className="lg:col-span-4 flex items-start justify-between gap-2">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                          className="text-left min-w-0 flex-1"
                        >
                          <span className="font-poster text-lg font-bold text-[#181715] block leading-tight">
                            {company.name}
                          </span>
                          <p className="text-xs text-[#6E6962] mt-0.5">
                            {company.tickerOrCountry} · {company.sector} · Maaş:{' '}
                            <span className="font-mono text-[#181715] font-medium">
                              {company.payrollTlMn
                                ? formatPlainBillionsOrMillions(company.payrollTlMn, 'TL')
                                : formatPlainBillionsOrMillions(company.payrollEurMn, '€')}
                            </span>
                          </p>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                          <button
                            type="button"
                            aria-pressed={isCompared}
                            onClick={() => toggleCompare(company.id)}
                            title="Yan yana kıyaslamaya ekle"
                            className={`px-2 py-1 text-[10px] font-mono font-semibold border transition-colors whitespace-nowrap ${
                              isCompared
                                ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                                : 'bg-[#FAF8F3] border-[#C9C2B5] text-[#3F3C37] hover:border-[#181715] hover:text-[#181715]'
                            }`}
                          >
                            {isCompared ? 'Seçili' : 'Kıyasla'}
                          </button>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-label={`${company.name} detaylarını aç`}
                            onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                            className="lg:hidden text-[#181715] p-1"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Center 6 cols: Big Visual 100-Unit Split Bar */}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                        className="lg:col-span-6 w-full text-left"
                      >
                        {activeLayer.profitEurMn === null ? (
                          <div className="h-8 w-full bg-[#EAE5DB] border border-[#C9C2B5] flex items-center justify-between px-3 font-mono text-[11px] text-[#6E6962]">
                            <span>{PROFIT_LAYER_META[chartLayer].label} satırı açıklanmadı</span>
                            <span>Diğer katmanlar için tıkla</span>
                          </div>
                        ) : activeLayer.profitEurMn <= 0 || !activeSplit ? (
                          <div className="h-8 w-full bg-[#F7E5E5] border border-[#9E2A2B] flex items-center justify-between px-3 font-mono text-[11px] text-[#7D2021] font-semibold">
                            <span>Kâğıtta Zarar Etti</span>
                            <span>Nakit detayı: Nakit, Vergi &amp; CEO sekmesi</span>
                          </div>
                        ) : (
                          <div className="relative">
                            <div
                              className="h-8 w-full flex overflow-hidden border border-[#181715] font-mono text-xs font-semibold tabular-nums"
                              role="img"
                              aria-label={`${company.name}: 100 ${unit} içinde ${activeSplit.worker} ${unit} işçi, ${activeSplit.company} ${unit} şirket kârı`}
                            >
                              <div
                                className="h-full bg-[#24221F] text-[#F3EFE7] flex items-center justify-center px-2 truncate"
                                style={{ width: `${activeSplit.worker}%` }}
                              >
                                {activeSplit.worker >= 22
                                  ? `İşçi: ${activeSplit.worker} ${unit}`
                                  : `${activeSplit.worker}`}
                              </div>
                              <div
                                className="h-full bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center px-2 truncate"
                                style={{ width: `${activeSplit.company}%` }}
                              >
                                {activeSplit.company >= 22
                                  ? `Şirket: ${activeSplit.company} ${unit}`
                                  : `${activeSplit.company}`}
                              </div>
                            </div>
                            {/* 50/50 Center Reference Tick */}
                            <div
                              aria-hidden="true"
                              className="absolute top-0 bottom-0 left-1/2 w-px bg-[#FAF8F3]/60 pointer-events-none"
                            />
                          </div>
                        )}
                      </button>

                      {/* Right 2 cols: Instant Verdict + Expand */}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                        className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex items-center justify-between lg:justify-end gap-2.5"
                      >
                        <span className="lg:hidden text-xs text-[#6E6962]">
                          {PROFIT_LAYER_META[chartLayer].label}:
                        </span>
                        <span
                          className={
                            activeLayer.ratio !== null && activeLayer.ratio < 1
                              ? 'font-semibold text-[#9E2A2B]'
                              : activeLayer.profitEurMn === null
                                ? 'text-xs text-[#7D776E]'
                                : activeLayer.profitEurMn <= 0
                                  ? 'text-xs font-semibold text-[#7D2021]'
                                  : 'font-medium text-[#181715]'
                          }
                        >
                          <span className="block">{activeParts.main}</span>
                          {activeParts.sub && (
                            <span className="block text-[11px] font-normal text-[#6E6962]">
                              {activeParts.sub}
                            </span>
                          )}
                        </span>
                        <span className="hidden lg:inline text-[#6E6962]" aria-hidden="true">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </button>
                    </div>
                  ) : (
                    /* COMPACT TABLE ROW VIEW (Optional Toggle) */
                    <div
                      className={`px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center hover:bg-[#F1EDE4] transition-colors ${
                        isExpanded ? 'bg-[#F1EDE4]' : ''
                      }`}
                    >
                      <div className="lg:col-span-4 flex items-start justify-between gap-2">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                          className="text-left min-w-0 flex-1"
                        >
                          <span className="font-poster text-lg font-bold text-[#181715] block">
                            {company.name}
                          </span>
                          <p className="text-xs text-[#6E6962] mt-0.5">
                            {company.tickerOrCountry} · {company.sector} · {getTierLabel(company.tier)}
                          </p>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                          <button
                            type="button"
                            aria-pressed={isCompared}
                            onClick={() => toggleCompare(company.id)}
                            title="Yan yana kıyaslamaya ekle"
                            className={`px-2 py-1 text-[10px] font-mono font-semibold border transition-colors whitespace-nowrap ${
                              isCompared
                                ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                                : 'bg-[#FAF8F3] border-[#C9C2B5] text-[#3F3C37] hover:border-[#181715] hover:text-[#181715]'
                            }`}
                          >
                            {isCompared ? 'Seçili' : 'Kıyasla'}
                          </button>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-label={`${company.name} detaylarını aç`}
                            onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                            className="lg:hidden text-[#181715] p-1"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {(() => {
                        const ebitdaParts = formatBossRatioParts(
                          company.payrollToEbitda,
                          company.ebitdaEurMn,
                          company.region
                        );
                        const ebitParts = formatBossRatioParts(
                          company.payrollToEbit,
                          company.ebitEurMn,
                          company.region
                        );
                        const netParts = formatBossRatioParts(
                          company.payrollToNet,
                          company.netIncomeEurMn,
                          company.region
                        );
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                              className="lg:col-span-2 text-left lg:text-right font-mono text-sm text-[#181715] tabular-nums flex justify-between lg:block"
                            >
                              <span className="lg:hidden text-xs text-[#6E6962]">
                                Çalışanlara Ödenen:
                              </span>
                              <span>
                                {formatPlainBillionsOrMillions(company.payrollEurMn, '€')}
                                {company.payrollTlMn ? (
                                  <span className="block text-[11px] text-[#6E6962]">
                                    {formatPlainBillionsOrMillions(company.payrollTlMn, 'TL')}
                                  </span>
                                ) : null}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                              className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex justify-between lg:block"
                            >
                              <span className="lg:hidden text-xs text-[#6E6962]">İlk Kâr:</span>
                              <span
                                className={
                                  company.payrollToEbitda !== null && company.payrollToEbitda < 1
                                    ? 'font-semibold text-[#9E2A2B]'
                                    : company.ebitdaEurMn === null
                                      ? 'text-xs text-[#7D776E]'
                                      : company.ebitdaEurMn <= 0
                                        ? 'text-xs font-semibold text-[#7D2021]'
                                        : 'font-medium text-[#181715]'
                                }
                              >
                                <span className="block">{ebitdaParts.main}</span>
                                {ebitdaParts.sub && (
                                  <span className="block text-[11px] font-normal text-[#6E6962]">
                                    {ebitdaParts.sub}
                                  </span>
                                )}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                              className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex justify-between lg:block"
                            >
                              <span className="lg:hidden text-xs text-[#6E6962]">İşletme Kârı:</span>
                              <span
                                className={
                                  company.payrollToEbit !== null && company.payrollToEbit < 1
                                    ? 'font-semibold text-[#9E2A2B]'
                                    : company.ebitEurMn === null
                                      ? 'text-xs text-[#7D776E]'
                                      : company.ebitEurMn <= 0
                                        ? 'text-xs font-semibold text-[#7D2021]'
                                        : 'font-medium text-[#181715]'
                                }
                              >
                                <span className="block">{ebitParts.main}</span>
                                {ebitParts.sub && (
                                  <span className="block text-[11px] font-normal text-[#6E6962]">
                                    {ebitParts.sub}
                                  </span>
                                )}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                              className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex items-center justify-between lg:justify-end gap-2.5"
                            >
                              <span className="lg:hidden text-xs text-[#6E6962]">Son Kâr (Net):</span>
                              <span
                                className={
                                  company.payrollToNet !== null && company.payrollToNet < 1
                                    ? 'font-semibold text-[#9E2A2B]'
                                    : company.netIncomeEurMn === null
                                      ? 'text-xs text-[#7D776E]'
                                      : company.netIncomeEurMn <= 0
                                        ? 'text-xs font-semibold text-[#7D2021]'
                                        : 'font-medium text-[#4F4B45]'
                                }
                              >
                                <span className="block">{netParts.main}</span>
                                {netParts.sub && (
                                  <span className="block text-[11px] font-normal text-[#6E6962]">
                                    {netParts.sub}
                                  </span>
                                )}
                              </span>
                              <span className="hidden lg:inline text-[#6E6962]" aria-hidden="true">
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </span>
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* Expanded Audit Dossier with 4-Bar Visual Waterfall Chart */}
                  {isExpanded && (
                    <div className="px-5 py-6 bg-[#FAF8F3] border-t border-[#D4CEC2]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-6">
                          <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1.5">
                            Sade özet · {company.fiscalYear}
                          </p>
                          <h3 className="font-poster text-2xl font-bold text-[#181715] mb-2.5">
                            {company.critiqueTitle}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#2C2A27] mb-4">
                            {company.critiqueBody}
                          </p>
                          {company.statusNote && (
                            <p className="text-xs text-[#4F4B45] py-2.5 px-3 bg-[#EAE5DB] border border-[#D4CEC2] mb-3 leading-relaxed">
                              <strong className="text-[#181715]">Ek bilgi:</strong>{' '}
                              {company.statusNote}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <p className="text-[11px] font-mono text-[#6E6962]">
                              Kaynak:{' '}
                              <a
                                href={getSourceUrl(company.id, company.region)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 text-[#181715] hover:text-[#9E2A2B] inline-flex items-center gap-1"
                              >
                                <span>{company.source}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>
                            </p>
                            {CALCULATOR_SUPPORTED_IDS.has(company.id) && (
                              <a
                                href="#hesaplayici"
                                onClick={() => onSendToCalculator(company.id)}
                                className="text-xs font-semibold text-[#9E2A2B] underline underline-offset-4 hover:text-[#181715]"
                              >
                                Bu şirketi Ömür Hesaplayıcısında dene →
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Visual 4-Bar Waterfall Graphic (Payroll vs 3 Profit Layers) */}
                        <div className="lg:col-span-6 bg-[#171615] text-[#F3EFE7] p-5 border border-[#302D2A]">
                          <div className="flex items-baseline justify-between gap-2 pb-2 mb-4 border-b border-[#302D2A]">
                            <p className="text-xs font-mono font-medium text-[#D47A72]">
                              2025 Maaş vs. Kâr Grafiği
                            </p>
                            <p className="text-[11px] font-mono text-[#969086] tabular-nums">
                              {company.employees
                                ? `${formatTrNumber(company.employees)} çalışan`
                                : 'Çalışan sayısı gizli'}
                              {company.costPerEmployeeEur
                                ? ` · ~${formatTrNumber(company.costPerEmployeeEur)} €/yıl`
                                : ''}
                            </p>
                          </div>

                          <div className="space-y-3 font-mono text-xs tabular-nums">
                            {/* Bar 1: Payroll */}
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#C4BEB3]">Tüm Çalışanlara Ödenen</span>
                                <span className="text-[#F3EFE7] font-semibold">
                                  {company.payrollTlMn
                                    ? formatPlainBillionsOrMillions(company.payrollTlMn, 'TL')
                                    : formatPlainBillionsOrMillions(company.payrollEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-3.5 bg-[#282522] w-full">
                                <div
                                  className="h-full bg-[#6E6962]"
                                  style={{
                                    width: `${computeBarPct(company.payrollEurMn, waterfallMax, 4)}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* Bar 2: İlk Kâr */}
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#C4BEB3]">1. İlk Kâr</span>
                                <span
                                  className={
                                    company.ebitdaEurMn !== null && company.ebitdaEurMn < 0
                                      ? 'text-[#D47A72] font-semibold'
                                      : 'text-[#F3EFE7] font-semibold'
                                  }
                                >
                                  {company.ebitdaEurMn === null
                                    ? 'Açıklanmadı'
                                    : company.ebitdaTlMn !== null &&
                                        company.ebitdaTlMn !== undefined
                                      ? formatPlainBillionsOrMillions(company.ebitdaTlMn, 'TL')
                                      : formatPlainBillionsOrMillions(company.ebitdaEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-3.5 bg-[#282522] w-full">
                                {company.ebitdaEurMn !== null && company.ebitdaEurMn > 0 ? (
                                  <div
                                    className="h-full bg-[#9E2A2B]"
                                    style={{
                                      width: `${computeBarPct(company.ebitdaEurMn, waterfallMax, 4)}%`,
                                    }}
                                  />
                                ) : company.ebitdaEurMn !== null && company.ebitdaEurMn <= 0 ? (
                                  <div className="h-full bg-[#4A2020] border border-[#9E2A2B] w-full" />
                                ) : null}
                              </div>
                            </div>

                            {/* Bar 3: İşletme Kârı */}
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#C4BEB3]">2. İşletme Kârı</span>
                                <span
                                  className={
                                    company.ebitEurMn !== null && company.ebitEurMn < 0
                                      ? 'text-[#D47A72] font-semibold'
                                      : 'text-[#F3EFE7] font-semibold'
                                  }
                                >
                                  {company.ebitEurMn === null
                                    ? 'Açıklanmadı'
                                    : company.ebitTlMn !== null && company.ebitTlMn !== undefined
                                      ? formatPlainBillionsOrMillions(company.ebitTlMn, 'TL')
                                      : formatPlainBillionsOrMillions(company.ebitEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-3.5 bg-[#282522] w-full">
                                {company.ebitEurMn !== null && company.ebitEurMn > 0 ? (
                                  <div
                                    className="h-full bg-[#B84340]"
                                    style={{
                                      width: `${computeBarPct(company.ebitEurMn, waterfallMax, 4)}%`,
                                    }}
                                  />
                                ) : company.ebitEurMn !== null && company.ebitEurMn <= 0 ? (
                                  <div className="h-full bg-[#4A2020] border border-[#9E2A2B] w-full" />
                                ) : null}
                              </div>
                            </div>

                            {/* Bar 4: Son Kâr (Net) */}
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#D47A72]">3. Son Kâr (Net)</span>
                                <span
                                  className={
                                    company.netIncomeEurMn !== null && company.netIncomeEurMn < 0
                                      ? 'text-[#D47A72] font-semibold'
                                      : 'text-[#F3EFE7] font-semibold'
                                  }
                                >
                                  {company.netIncomeEurMn === null
                                    ? 'Açıklanmadı'
                                    : company.netIncomeTlMn !== null &&
                                        company.netIncomeTlMn !== undefined
                                      ? formatPlainBillionsOrMillions(company.netIncomeTlMn, 'TL')
                                      : formatPlainBillionsOrMillions(company.netIncomeEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-3.5 bg-[#282522] w-full">
                                {company.netIncomeEurMn !== null && company.netIncomeEurMn > 0 ? (
                                  <div
                                    className="h-full bg-[#D47A72]"
                                    style={{
                                      width: `${computeBarPct(company.netIncomeEurMn, waterfallMax, 4)}%`,
                                    }}
                                  />
                                ) : company.netIncomeEurMn !== null && company.netIncomeEurMn <= 0 ? (
                                  <div className="h-full bg-[#4A2020] border border-[#9E2A2B] w-full flex items-center px-2 text-[10px] text-[#D47A72]">
                                    Kâğıtta zarar
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {onOpenProfitReality && (
          <div className="mt-6 pt-5 border-t border-[#C9C2B5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#3F3C37] leading-relaxed">
              <strong className="text-[#181715]">Peki bu 13 şirketin kâğıtta yazdığı net kâr gerçek mi?</strong>{' '}
              Kasasına giren nakdi, devlete ödediği gerçek vergiyi, CEO maaşını ve holding faturalarını
              grafiklerle gör.
            </p>
            {embedded ? (
              <button
                type="button"
                onClick={onOpenProfitReality}
                className="text-xs font-semibold text-[#9E2A2B] hover:text-[#181715] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Nakit, Vergi, CEO &amp; Holding Grafiklerini Aç →
              </button>
            ) : (
              <a
                href="#kara-kutu"
                onClick={onOpenProfitReality}
                className="text-xs font-semibold text-[#9E2A2B] hover:text-[#181715] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Bölüm 07 · Net Kâr Gerçek Kâr mı? Grafiklerini Aç →
              </a>
            )}
          </div>
        )}
      </div>
    </Wrapper>
  );
}
