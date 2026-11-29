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
      return 'Patron İşçiden Fazla Alıyor';
    case 'balanced-pressure':
      return 'Kâr Baskısı / Yeniden Yapılanma';
    case 'cyclical-squeeze':
      return 'Kâr Marjı Daralan';
    case 'loss':
      return 'Dava / Yönetim Zararı';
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

export function CorporateDossier({ onSendToCalculator }: CorporateDossierProps) {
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
      className="scroll-mt-16 py-14 lg:py-20 border-b-2 border-[#0F0D0C] bg-[#E9E2D4]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-6">
          <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
            04 · 13 DEV ŞİRKETİN 2025 GERÇEK KASASI
          </p>
          <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98] mb-3">
            Şirketler “kârımız bitti” derken kasada gerçekte ne var?
          </h2>
          <p className="text-sm sm:text-base text-[#3E3A35] leading-relaxed">
            Aşağıdaki tabloda her şirketi kendi bilanço para biriminde (Avrupa için{' '}
            <strong>€</strong>, Türkiye için <strong>TL</strong>) en sade hale getirdik:{' '}
            <strong>“İşçiye ödenen her 1 birim maaşa karşılık şirkete ne kadar kâr kalıyor?”</strong>{' '}
            İstersen 2 şirketi seçip yan yana kıyasla.
          </p>
        </div>

        {/* Plain 3-Column Legend BEFORE the Table */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-7">
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-3.5">
            <p className="text-xs font-mono font-bold text-[#CC1414] mb-0.5">
              1. HAM KÂR (FAVÖK)
            </p>
            <p className="text-xs text-[#3E3A35] leading-relaxed">
              Mal satılıp işçinin maaşı ve ham madde çıktıktan sonra kasada kalan ilk gerçek kâr
              (amortisman, faiz ve vergi öncesi).
            </p>
          </div>
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-3.5">
            <p className="text-xs font-mono font-bold text-[#0F0D0C] mb-0.5">
              2. İŞLETME KÂRI (EBIT)
            </p>
            <p className="text-xs text-[#3E3A35] leading-relaxed">
              Makine ve bina yıpranma payı düşülünce fabrikanın kendi ana işinden bıraktığı kâr.
            </p>
          </div>
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-3.5">
            <p className="text-xs font-mono font-bold text-[#0F0D0C] mb-0.5">
              3. TEMİZ KÂR (NET KÂR)
            </p>
            <p className="text-xs text-[#3E3A35] leading-relaxed">
              Banka faizi, kurumlar vergisi ve dava cezaları kesildikten sonra kalan saf kâr. Veri
              açıklanmadıysa <strong>Veri Yok</strong>, zarar edildiyse <strong>Zarar</strong> yazar.
            </p>
          </div>
        </div>

        {/* Toolbar: Region filter, Sector filter, Search, Sort, Quick Compare */}
        <div className="flex flex-col gap-3 pb-5 mb-5 border-b-2 border-[#0F0D0C]">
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
                  className={`px-3.5 py-2 text-xs font-bold border-2 transition-colors whitespace-nowrap ${
                    region === btn.id
                      ? 'bg-[#0F0D0C] border-[#0F0D0C] text-[#F4EFE6]'
                      : 'bg-[#F4EFE6] border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#DDD4C3]'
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-2 transition-colors whitespace-nowrap ${
                isFordVsVwActive
                  ? 'bg-[#CC1414] border-[#CC1414] text-[#F4EFE6]'
                  : 'bg-[#F4EFE6] border-[#CC1414] text-[#CC1414] hover:bg-[#CC1414] hover:text-[#F4EFE6]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ford Otosan vs. Volkswagen Kıyasla</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#4D4842] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                className="pl-8 pr-3 py-2 text-xs bg-[#F4EFE6] border-2 border-[#0F0D0C] text-[#0F0D0C] w-56 focus:outline-none focus:ring-2 focus:ring-[#CC1414]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="company-sector" className="text-xs font-bold text-[#0F0D0C]">
                Sektör:
              </label>
              <select
                id="company-sector"
                data-testid="company-sector-select"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-[#F4EFE6] border-2 border-[#0F0D0C] text-[#0F0D0C]"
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
              <label htmlFor="company-sort" className="text-xs font-bold text-[#0F0D0C]">
                Sırala:
              </label>
              <select
                id="company-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CompanySortKey)}
                className="px-3 py-2 text-xs font-semibold bg-[#F4EFE6] border-2 border-[#0F0D0C] text-[#0F0D0C]"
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
            className="mb-6 bg-[#0F0D0C] text-[#F4EFE6] border-2 border-[#CC1414] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#3A3430]">
              <div>
                <p className="text-xs font-mono text-[#F87171] font-bold">
                  YAN YANA ŞİRKET KIYASLAMASI ({comparedCompanies.length} / 2)
                </p>
                <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#F4EFE6]">
                  {comparedCompanies.length === 2
                    ? `${comparedCompanies[0].name} vs. ${comparedCompanies[1].name}`
                    : `${comparedCompanies[0].name} seçildi — kıyaslamak için tablodan 1 şirket daha ekle`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold border border-[#F4EFE6] text-[#F4EFE6] hover:bg-[#CC1414] hover:border-[#CC1414] transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Kıyaslamayı Kapat
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {comparedCompanies.map((co) => (
                <div key={co.id} className="bg-[#1A1614] border border-[#3A3430] p-4">
                  <div className="flex items-start justify-between gap-2 pb-2.5 mb-3 border-b border-[#3A3430]">
                    <div>
                      <p className="font-poster text-xl font-bold text-[#F4EFE6]">{co.name}</p>
                      <p className="text-xs font-mono text-[#A89F93]">
                        {co.tickerOrCountry} · {co.sector}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(co.id)}
                      className="text-xs font-mono text-[#FCA5A5] hover:text-[#F4EFE6] underline"
                    >
                      Çıkar
                    </button>
                  </div>

                  <dl className="divide-y divide-[#2E2926] text-xs font-mono tabular-nums">
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C8C0B4]">Çalışan Sayısı</dt>
                      <dd className="font-semibold text-[#F4EFE6]">
                        {co.employees ? formatTrNumber(co.employees) : 'Veri Yok'}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C8C0B4]">1 Çalışan Yıllık Maliyeti</dt>
                      <dd className="font-semibold text-[#F4EFE6]">
                        {co.costPerEmployeeEur
                          ? `${formatTrNumber(co.costPerEmployeeEur)} € / yıl`
                          : 'Veri Yok'}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C8C0B4]">Ham Kâr (FAVÖK)</dt>
                      <dd className="font-bold text-[#EF4444]">
                        {formatPlainBossRatio(co.payrollToEbitda, co.ebitdaEurMn, co.region)}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C8C0B4]">İş Kârı (EBIT)</dt>
                      <dd className="font-semibold text-[#F4EFE6]">
                        {formatPlainBossRatio(co.payrollToEbit, co.ebitEurMn, co.region)}
                      </dd>
                    </div>
                    <div className="py-1.5 flex justify-between gap-2">
                      <dt className="text-[#C8C0B4]">Temiz Kâr (Net Kâr)</dt>
                      <dd className="font-semibold text-[#F4EFE6]">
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
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-10 text-center">
            <p className="font-poster text-xl font-bold text-[#0F0D0C] mb-2">
              Aradığın şirket bulunamadı.
            </p>
            <p className="text-sm text-[#4D4842] mb-4">
              Başka bir isim veya sektör dene ya da filtreleri temizle.
            </p>
            <button
              type="button"
              onClick={() => {
                setRegion('ALL');
                setSectorFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-bold bg-[#0F0D0C] text-[#F4EFE6]"
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          /* Clean Poster Expandable Table with Sticky Desktop Column Headers */
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] divide-y-2 divide-[#0F0D0C]/20">
            {/* Sticky Desktop Column Header Row (stays pinned right below sticky 56px navbar) */}
            <div
              data-testid="companies-sticky-header"
              className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 text-[11px] font-mono font-bold text-[#F4EFE6] bg-[#0F0D0C] sticky top-14 z-20 border-b-2 border-[#CC1414]"
            >
              <div className="col-span-4">ŞİRKET · İŞ KOLU</div>
              <div className="col-span-2 text-right">TOPLAM MAAŞ</div>
              <div className="col-span-2 text-right">HAM KÂR (FAVÖK)</div>
              <div className="col-span-2 text-right">İŞ KÂRI (EBIT)</div>
              <div className="col-span-2 text-right">NET KÂR</div>
            </div>

            {visibleCompanies.map((company) => {
              const isExpanded = expandedId === company.id;
              const isCompared = compareIds.includes(company.id);

              return (
                <div key={company.id} className="transition-colors">
                  <div
                    className={`px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center hover:bg-[#E9E2D4] transition-colors ${
                      isExpanded ? 'bg-[#E9E2D4]' : ''
                    }`}
                  >
                    <div className="lg:col-span-4 flex items-start justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                        className="text-left min-w-0 flex-1"
                      >
                        <span className="font-poster text-lg font-bold text-[#0F0D0C] block">
                          {company.name}
                        </span>
                        <p className="text-xs text-[#4D4842] mt-0.5">
                          {company.tickerOrCountry} · {company.sector} · {getTierLabel(company.tier)}
                        </p>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        <button
                          type="button"
                          aria-pressed={isCompared}
                          onClick={() => toggleCompare(company.id)}
                          title="Yan yana kıyaslamaya ekle"
                          className={`px-2 py-1 text-[10px] font-mono font-bold border transition-colors whitespace-nowrap ${
                            isCompared
                              ? 'bg-[#CC1414] border-[#CC1414] text-[#F4EFE6]'
                              : 'bg-[#F4EFE6] border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#0F0D0C] hover:text-[#F4EFE6]'
                          }`}
                        >
                          {isCompared ? 'Seçili' : 'Kıyasla'}
                        </button>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`${company.name} detaylarını aç`}
                          onClick={() => setExpandedId(isExpanded ? '' : company.id)}
                          className="lg:hidden text-[#0F0D0C] p-1"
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
                      className="lg:col-span-2 text-left lg:text-right font-mono text-sm text-[#0F0D0C] tabular-nums flex justify-between lg:block"
                    >
                      <span className="lg:hidden text-xs text-[#4D4842]">Toplam Maaş:</span>
                      <span>
                        {formatTrNumber(company.payrollEurMn, 0)} Mn €
                        {company.payrollTlMn ? (
                          <span className="block text-[11px] text-[#4D4842]">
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
                      <span className="lg:hidden text-xs text-[#4D4842]">Ham Kâr (FAVÖK):</span>
                      <span
                        className={
                          company.payrollToEbitda !== null && company.payrollToEbitda < 1
                            ? 'font-bold text-[#CC1414]'
                            : company.ebitdaEurMn === null
                              ? 'text-xs text-[#736C64]'
                              : company.ebitdaEurMn <= 0
                                ? 'text-xs font-bold text-[#7F1D1D]'
                                : 'font-medium text-[#0F0D0C]'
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
                      <span className="lg:hidden text-xs text-[#4D4842]">İş Kârı (EBIT):</span>
                      <span
                        className={
                          company.payrollToEbit !== null && company.payrollToEbit < 1
                            ? 'font-bold text-[#CC1414]'
                            : company.ebitEurMn === null
                              ? 'text-xs text-[#736C64]'
                              : company.ebitEurMn <= 0
                                ? 'text-xs font-bold text-[#7F1D1D]'
                                : 'font-medium text-[#0F0D0C]'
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
                      <span className="lg:hidden text-xs text-[#4D4842]">Temiz Kâr (Net):</span>
                      <span
                        className={
                          company.payrollToNet !== null && company.payrollToNet < 1
                            ? 'font-bold text-[#CC1414]'
                            : company.netIncomeEurMn === null
                              ? 'text-xs text-[#736C64]'
                              : company.netIncomeEurMn <= 0
                                ? 'text-xs font-bold text-[#7F1D1D]'
                                : 'font-medium text-[#4D4842]'
                        }
                      >
                        {formatPlainBossRatio(
                          company.payrollToNet,
                          company.netIncomeEurMn,
                          company.region
                        )}
                      </span>
                      <span className="hidden lg:inline text-[#0F0D0C]" aria-hidden="true">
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
                    <div className="px-5 py-6 bg-[#F4EFE6] border-t-2 border-[#0F0D0C]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7">
                          <p className="text-xs font-mono text-[#CC1414] font-bold mb-1.5">
                            SADE ÖZET · {company.fiscalYear}
                          </p>
                          <h3 className="font-poster text-2xl font-bold text-[#0F0D0C] mb-2.5">
                            {company.critiqueTitle}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#262320] mb-4">
                            {company.critiqueBody}
                          </p>
                          {company.statusNote && (
                            <p className="text-xs text-[#4D4842] py-2.5 px-3 bg-[#E9E2D4] border border-[#0F0D0C] mb-3">
                              <strong className="text-[#0F0D0C]">Ek Bilgi:</strong>{' '}
                              {company.statusNote}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <p className="text-[11px] font-mono text-[#5C564F]">
                              Kaynak:{' '}
                              <a
                                href={getSourceUrl(company.id, company.region)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 text-[#0F0D0C] hover:text-[#CC1414] inline-flex items-center gap-1"
                              >
                                <span>{company.source}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>
                            </p>
                            {CALCULATOR_SUPPORTED_IDS.has(company.id) && (
                              <a
                                href="#hesaplayici"
                                onClick={() => onSendToCalculator(company.id)}
                                className="text-xs font-bold text-[#CC1414] underline underline-offset-4 hover:text-[#0F0D0C]"
                              >
                                Bu şirketi Ömür Hesaplayıcısında dene →
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Quantitative 3-Layer Card */}
                        <div className="lg:col-span-5 bg-[#0F0D0C] text-[#F4EFE6] p-5">
                          <p className="text-xs font-mono font-bold text-[#F87171] pb-2 mb-3 border-b border-[#3A3430]">
                            2025 RESMİ RAKAMLARI
                          </p>
                          <dl className="divide-y divide-[#2E2926] text-xs">
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C8C0B4]">Çalışan Sayısı</dt>
                              <dd className="font-mono font-semibold text-[#F4EFE6] tabular-nums text-right">
                                {company.employees ? formatTrNumber(company.employees) : 'Veri Yok'}
                                {company.employeesNote && (
                                  <span className="block text-[11px] font-normal text-[#A89F93]">
                                    {company.employeesNote}
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C8C0B4]">1 Çalışanın Brüt Maliyeti</dt>
                              <dd className="font-mono font-semibold text-[#F4EFE6] tabular-nums text-right">
                                {company.costPerEmployeeTlK ? (
                                  <>
                                    Aylık ~{formatTrNumber(Math.round((company.costPerEmployeeTlK * 1000) / 12))} TL
                                    <span className="block text-[11px] font-normal text-[#A89F93]">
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
                              <dt className="text-[#C8C0B4]">Ham Kâr (FAVÖK)</dt>
                              <dd className="font-mono font-semibold text-[#F4EFE6] tabular-nums text-right">
                                {company.ebitdaEurMn !== null
                                  ? `${formatTrNumber(company.ebitdaEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.ebitdaTlMn !== null && company.ebitdaTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#A89F93]">
                                    {formatTrNumber(company.ebitdaTlMn, 1)} Mn TL
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C8C0B4]">İşletme Kârı (EBIT)</dt>
                              <dd className="font-mono font-semibold text-[#F4EFE6] tabular-nums text-right">
                                {company.ebitEurMn !== null
                                  ? `${formatTrNumber(company.ebitEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.ebitTlMn !== null && company.ebitTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#A89F93]">
                                    {formatTrNumber(company.ebitTlMn, 1)} Mn TL
                                  </span>
                                )}
                              </dd>
                            </div>
                            <div className="py-2 flex justify-between gap-3">
                              <dt className="text-[#C8C0B4]">Temiz Kâr (Net Kâr)</dt>
                              <dd className="font-mono font-semibold text-[#EF4444] tabular-nums text-right">
                                {company.netIncomeEurMn !== null
                                  ? `${formatTrNumber(company.netIncomeEurMn, 1)} Mn €`
                                  : 'Veri Yok'}
                                {company.netIncomeTlMn !== null && company.netIncomeTlMn !== undefined && (
                                  <span className="block text-[11px] font-normal text-[#A89F93]">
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
      </div>
    </section>
  );
}
