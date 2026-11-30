import { useMemo, useState } from 'react';
import { ArrowLeftRight, ChevronDown, ChevronUp, ExternalLink, Search, X } from 'lucide-react';
import { AUDITED_COMPANIES, type AuditedCompany, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import {
  filterAndSortCompanies,
  formatTrNumber,
  type CompanySortKey,
} from '../lib/surplusMath';

interface CorporateDossierProps {
  onSendToCalculator: (companyId: string) => void;
  onOpenProfitReality?: () => void;
}

const CALCULATOR_SUPPORTED_IDS = new Set([
  'inditex',
  'tupras',
  'ford-otosan',
  'bmw',
  'ulker',
  'vw',
]);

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

/**
 * Strictly separates missing/undisclosed values (`null` -> "Veri Yok") from actual accounting losses (`<= 0` -> "Zarar"),
 * and formats positive ratios in the company's actual reporting currency (`€` for EU, `TL` for TR).
 */
function formatPlainBossRatio(
  ratio: number | null,
  rawProfitVal: number | null,
  region: RegionCode
): string {
  if (rawProfitVal === null) return 'Veri Yok';
  if (rawProfitVal <= 0) return 'Zarar';
  if (ratio === null || !Number.isFinite(ratio)) return 'Veri Yok';
  const bossPerUnit = 1 / ratio;
  const unit = region === 'EU' ? '€' : 'TL';
  return `1 ${unit} → ${formatTrNumber(bossPerUnit, 2)} ${unit}`;
}

export function CorporateDossier({
  onSendToCalculator,
  onOpenProfitReality,
}: CorporateDossierProps) {
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<CompanySortKey>('surplus-desc');
  const [expandedId, setExpandedId] = useState<string>('inditex');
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

  return (
    <section
      id="sirket-karnesi"
      className="scroll-mt-16 py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#EAE5DB]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-7">
          <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
            04 · 13 Büyük Şirketin 2025 Gerçek Kasası
          </p>
          <h2 className="font-poster text-3xl sm:text-4xl lg:text-5xl font-bold text-[#181715] leading-[1.06] mb-3">
            Şirketler “bütçemiz yok” derken kasada gerçekte ne var?
          </h2>
          <p className="text-sm sm:text-base text-[#3F3C37] leading-relaxed">
            Aşağıdaki tabloda her şirketi kendi bilanço para biriminde (Avrupa için{' '}
            <strong>€</strong>, Türkiye için <strong>TL</strong>) tek bir soruya indirdik:{' '}
            <strong>“İşçiye ödenen her 1 birim maaşa karşılık şirkete ne kadar kâr kalıyor?”</strong>{' '}
            İstersen 2 şirketi seçip yan yana karşılaştırabilir, satıra tıklayıp resmi rapor linkini
            açabilirsin.
          </p>
        </div>

        {/* Plain 3-Column Legend BEFORE the Table */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-7">
          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-4">
            <p className="text-xs font-mono font-semibold text-[#9E2A2B] mb-1">
              1. İlk Kâr (FAVÖK)
            </p>
            <p className="text-xs text-[#3F3C37] leading-relaxed">
              Mal satılıp ham madde ve işçi maaşı çıktıktan sonra kasada kalan ilk kâr (vergi,
              faiz ve makine yıpranma payı düşülmeden önce).
            </p>
          </div>
          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-4">
            <p className="text-xs font-mono font-semibold text-[#181715] mb-1">
              2. Fabrika Kârı (EBIT)
            </p>
            <p className="text-xs text-[#3F3C37] leading-relaxed">
              Makine, araç ve bina yıpranma payı düşülünce işletmenin kendi ana üretiminden
              bıraktığı gerçek faaliyet kârı.
            </p>
          </div>
          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-4">
            <p className="text-xs font-mono font-semibold text-[#181715] mb-1">
              3. Son Kâr (Net Kâr)
            </p>
            <p className="text-xs text-[#3F3C37] leading-relaxed">
              Banka faizi, devlet vergisi ve cezalar ödendikten sonra kalan en son kâr. Şirket
              açıklamadıysa <strong>Veri Yok</strong>, zarar ettiyse <strong>Zarar</strong> yazar.
            </p>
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

        {/* Side-by-Side Comparison Tray (up to 2 Companies) */}
        {comparedCompanies.length > 0 && (
          <div
            data-testid="company-comparison-panel"
            className="mb-6 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#302D2A]">
              <div>
                <p className="text-xs font-mono text-[#D47A72] font-medium">
                  Yan yana şirket kıyaslaması ({comparedCompanies.length} / 2)
                </p>
                <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#F3EFE7]">
                  {comparedCompanies.length === 2
                    ? `${comparedCompanies[0].name} vs. ${comparedCompanies[1].name}`
                    : `${comparedCompanies[0].name} seçildi — kıyaslamak için tablodan 1 şirket daha ekle`}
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
              {comparedCompanies.map((co) => (
                <div key={co.id} className="bg-[#201E1C] border border-[#302D2A] p-4">
                  <div className="flex items-start justify-between gap-2 pb-2.5 mb-3 border-b border-[#302D2A]">
                    <div>
                      <p className="font-poster text-xl font-bold text-[#F3EFE7]">{co.name}</p>
                      <p className="text-xs font-mono text-[#969086]">
                        {co.tickerOrCountry} · {co.sector}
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

                  <dl className="divide-y divide-[#2B2825] text-xs font-mono tabular-nums">
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C4BEB3]">Çalışan Sayısı</dt>
                      <dd className="font-semibold text-[#F3EFE7]">
                        {co.employees ? formatTrNumber(co.employees) : 'Veri Yok'}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C4BEB3]">1 Çalışan Yıllık Maliyeti</dt>
                      <dd className="font-semibold text-[#F3EFE7]">
                        {co.costPerEmployeeEur
                          ? `${formatTrNumber(co.costPerEmployeeEur)} € / yıl`
                          : 'Veri Yok'}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C4BEB3]">İlk Kâr (FAVÖK)</dt>
                      <dd className="font-semibold text-[#D47A72]">
                        {formatPlainBossRatio(co.payrollToEbitda, co.ebitdaEurMn, co.region)}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C4BEB3]">Fabrika Kârı (EBIT)</dt>
                      <dd className="font-semibold text-[#F3EFE7]">
                        {formatPlainBossRatio(co.payrollToEbit, co.ebitEurMn, co.region)}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C4BEB3]">Son Kâr (Net Kâr)</dt>
                      <dd className="font-semibold text-[#F3EFE7]">
                        {formatPlainBossRatio(co.payrollToNet, co.netIncomeEurMn, co.region)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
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
          /* Clean Editorial Expandable Table with Sticky Desktop Column Headers */
          <div className="bg-[#FAF8F3] border border-[#C9C2B5] divide-y divide-[#DDD7CB]">
            {/* Sticky Desktop Column Header Row (stays pinned right below sticky 56px navbar) */}
            <div
              data-testid="companies-sticky-header"
              className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 text-xs font-mono font-medium text-[#F3EFE7] bg-[#171615] sticky top-14 z-20 border-b border-[#9E2A2B]"
            >
              <div className="col-span-4">Şirket · İş Kolu</div>
              <div className="col-span-2 text-right">Toplam Maaş</div>
              <div className="col-span-2 text-right">İlk Kâr (FAVÖK)</div>
              <div className="col-span-2 text-right">Fabrika Kârı (EBIT)</div>
              <div className="col-span-2 text-right">Son Kâr (Net)</div>
            </div>

            {visibleCompanies.map((company) => {
              const isExpanded = expandedId === company.id;
              const isCompared = compareIds.includes(company.id);

              return (
                <div key={company.id} className="transition-colors">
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

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                      className="lg:col-span-2 text-left lg:text-right font-mono text-sm text-[#181715] tabular-nums flex justify-between lg:block"
                    >
                      <span className="lg:hidden text-xs text-[#6E6962]">Toplam Maaş:</span>
                      <span>
                        {formatTrNumber(company.payrollEurMn, 0)} Mn €
                        {company.payrollTlMn ? (
                          <span className="block text-[11px] text-[#6E6962]">
                            {formatTrNumber(company.payrollTlMn, 0)} Mn TL
                          </span>
                        ) : null}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                      className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex justify-between lg:block"
                    >
                      <span className="lg:hidden text-xs text-[#6E6962]">İlk Kâr (FAVÖK):</span>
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
                        {formatPlainBossRatio(
                          company.payrollToEbitda,
                          company.ebitdaEurMn,
                          company.region
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                      className="lg:col-span-2 text-left lg:text-right font-mono text-sm tabular-nums flex justify-between lg:block"
                    >
                      <span className="lg:hidden text-xs text-[#6E6962]">Fabrika Kârı (EBIT):</span>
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
                        {formatPlainBossRatio(
                          company.payrollToEbit,
                          company.ebitEurMn,
                          company.region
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
                        {formatPlainBossRatio(
                          company.payrollToNet,
                          company.netIncomeEurMn,
                          company.region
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

                  {/* Expanded Audit Dossier */}
                  {isExpanded && (
                    <div className="px-5 py-6 bg-[#FAF8F3] border-t border-[#D4CEC2]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7">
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

                        {/* Quantitative 3-Layer Card */}
                        <div className="lg:col-span-5 bg-[#171615] text-[#F3EFE7] p-5 border border-[#302D2A]">
                          <p className="text-xs font-mono font-medium text-[#D47A72] pb-2 mb-3 border-b border-[#302D2A]">
                            2025 Resmi Rakamları
                          </p>
                          <dl className="divide-y divide-[#2B2825] text-xs">
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C4BEB3]">Çalışan Sayısı</dt>
                              <dd className="font-mono font-semibold text-[#F3EFE7] tabular-nums text-right">
                                {company.employees ? formatTrNumber(company.employees) : 'Veri Yok'}
                                {company.employeesNote && (
                                  <span className="block text-[11px] font-normal text-[#969086]">
                                    {company.employeesNote}
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C4BEB3]">1 Çalışanın Brüt Maliyeti</dt>
                              <dd className="font-mono font-semibold text-[#F3EFE7] tabular-nums text-right">
                                {company.costPerEmployeeTlK ? (
                                  <>
                                    Aylık ~{formatTrNumber(Math.round((company.costPerEmployeeTlK * 1000) / 12))} TL
                                    <span className="block text-[11px] font-normal text-[#969086]">
                                      (Yıllık {formatTrNumber(company.costPerEmployeeEur ?? 0)} €)
                                    </span>
                                  </>
                                ) : company.costPerEmployeeEur ? (
                                  `${formatTrNumber(company.costPerEmployeeEur)} € / yıl`
                                ) : (
                                  'Veri Yok'
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C4BEB3]">İlk Kâr (FAVÖK)</dt>
                              <dd className="font-mono font-semibold text-[#F3EFE7] tabular-nums text-right">
                                {company.ebitdaEurMn !== null
                                  ? `${formatTrNumber(company.ebitdaEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.ebitdaTlMn !== null && company.ebitdaTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#969086]">
                                    {formatTrNumber(company.ebitdaTlMn, 1)} Mn TL
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C4BEB3]">Fabrika Kârı (EBIT)</dt>
                              <dd className="font-mono font-semibold text-[#F3EFE7] tabular-nums text-right">
                                {company.ebitEurMn !== null
                                  ? `${formatTrNumber(company.ebitEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.ebitTlMn !== null && company.ebitTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#969086]">
                                    {formatTrNumber(company.ebitTlMn, 1)} Mn TL
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C4BEB3]">Son Kâr (Net Kâr)</dt>
                              <dd className="font-mono font-semibold text-[#D47A72] tabular-nums text-right">
                                {company.netIncomeEurMn !== null
                                  ? `${formatTrNumber(company.netIncomeEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.netIncomeTlMn !== null && company.netIncomeTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#969086]">
                                    {formatTrNumber(company.netIncomeTlMn, 1)} Mn TL
                                  </span>
                                )}
                              </dd>
                            </div>
                          </dl>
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
              <strong className="text-[#181715]">Peki bu 13 şirketin net kârı gerçek kâr mı?</strong>{' '}
              Gerçek işletme nakdi, fiilen ödenen vergi, CEO/üst yönetim payı ve holding sızıntısını
              tek tabloda incele.
            </p>
            <a
              href="#kara-kutu"
              onClick={onOpenProfitReality}
              className="text-xs font-semibold text-[#9E2A2B] hover:text-[#181715] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Bölüm 07 · Net Kâr Gerçek Kâr mı? Analizini Aç →
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
