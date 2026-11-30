import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, EyeOff } from 'lucide-react';
import { BLACKOUT_COMPANIES, MYTH_CARDS, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { formatTrNumber } from '../lib/surplusMath';
import { ProfitRealityPanel } from './ProfitRealityPanel';

export type BlackBoxTabId = 'blackout' | 'reality';

interface MythBusterAndBlackoutProps {
  activeBlackBoxTab?: BlackBoxTabId;
  onChangeBlackBoxTab?: (tab: BlackBoxTabId) => void;
}

const MYTH_SOURCE_ID_MAP: Record<string, string> = {
  'myth-high-wage': 'inditex',
  'myth-no-profit': 'iso-500',
  'myth-fast-fashion': 'inditex',
  'myth-layoffs': 'vestel',
  'myth-sme': 'eurostat',
};

export function MythBusterAndBlackout({
  activeBlackBoxTab,
  onChangeBlackBoxTab,
}: MythBusterAndBlackoutProps) {
  const [openMythId, setOpenMythId] = useState<string>(MYTH_CARDS[0].id);
  const [blackoutRegion, setBlackoutRegion] = useState<'ALL' | RegionCode>('ALL');
  const [localTab, setLocalTab] = useState<BlackBoxTabId>('blackout');

  const currentTab = activeBlackBoxTab ?? localTab;
  const setCurrentTab = (next: BlackBoxTabId) => {
    setLocalTab(next);
    onChangeBlackBoxTab?.(next);
  };

  const visibleBlackout =
    blackoutRegion === 'ALL'
      ? BLACKOUT_COMPANIES
      : BLACKOUT_COMPANIES.filter((c) => c.region === blackoutRegion);

  return (
    <>
      {/* Section 06: 5 Big Boss Excuses vs. Audited Reality */}
      <section className="py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#EAE5DB]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
              06 · Her Gün Duyduğun 5 Bahane ve Gerçek Cevabı
            </p>
            <h2 className="font-poster text-3xl sm:text-4xl lg:text-5xl font-bold text-[#181715] leading-[1.06] mb-3">
              Patronların 5 büyük sözü — ve kendi raporlarındaki gerçek
            </h2>
            <p className="text-sm sm:text-base text-[#3F3C37] leading-relaxed">
              İstediğin bahaneye tıkla, 2025’in resmi rakamlarıyla verilen cevabı sade bir dille oku.
            </p>
          </div>

          <div className="divide-y divide-[#D4CEC2] border-y border-[#C9C2B5]">
            {MYTH_CARDS.map((card) => {
              const isOpen = openMythId === card.id;
              return (
                <div key={card.id} className="bg-[#FAF8F3]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMythId(isOpen ? '' : card.id)}
                    className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-6 hover:bg-[#F1EDE4] transition-colors"
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      <span className="font-poster text-2xl font-bold text-[#9E2A2B] leading-none pt-0.5 shrink-0 tabular-nums">
                        {card.number}
                      </span>
                      <div>
                        <p className="font-poster text-xl sm:text-2xl font-bold text-[#181715] leading-snug">
                          {card.myth}
                        </p>
                        <p className="text-xs text-[#6E6962] mt-1">
                          Kim söylüyor: {card.whoSaysIt} · Gerçek:{' '}
                          <span className="font-mono font-semibold text-[#9E2A2B]">
                            {card.proofMetric}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[#4F4B45] pt-1 shrink-0" aria-hidden="true">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#E0DACF] bg-[#FAF8F3]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:pl-10">
                        <div className="lg:col-span-8">
                          <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#9E2A2B] mb-2">
                            {card.headlineRebuttal}
                          </h3>
                          <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C2A27] mb-3">
                            {card.explanation}
                          </p>
                          <p className="text-xs font-mono text-[#6E6962]">
                            Resmi Kaynak:{' '}
                            <a
                              href={getSourceUrl(MYTH_SOURCE_ID_MAP[card.id] ?? 'tuik')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline underline-offset-2 text-[#181715] hover:text-[#9E2A2B] inline-flex items-center gap-1"
                            >
                              <span>{card.citation}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          </p>
                        </div>
                        <div className="lg:col-span-4 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-center">
                          <p className="font-poster text-3xl sm:text-4xl font-bold text-[#D47A72] tabular-nums mb-1.5">
                            {card.proofMetric}
                          </p>
                          <p className="text-xs leading-relaxed text-[#C4BEB3]">
                            {card.proofLabel}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 07: Kara Kutu (2-Tab Investigation: 17 Blackout Giants + Is Net Profit Real Profit?) */}
      <section
        id="kara-kutu"
        className="scroll-mt-16 py-16 lg:py-22 border-b border-[#2F2C29] bg-[#171615] text-[#F3EFE7]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7 pb-6 border-b border-[#302D2A]">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#D47A72] font-medium mb-2">
                {currentTab === 'blackout'
                  ? '07 · Kara Kutu · Sekme 1: Bordrosunu Gizleyen 17 Dev'
                  : '07 · Kara Kutu · Sekme 2: Net Kâr Gerçek Kâr mı?'}
              </p>
              <h2 className="font-poster text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F3EFE7] leading-[1.06] mb-3">
                {currentTab === 'blackout'
                  ? 'Kârını övünerek açıklayıp, işçiye ne ödediğini saklayan 17 dev'
                  : 'Net kâr gerçek kâr mı? Nakit, fiili vergi, CEO payı ve holding sızıntısı'}
              </h2>
              <p className="text-sm sm:text-base text-[#C4BEB3] leading-relaxed">
                {currentTab === 'blackout'
                  ? 'Muhasebe kuralları şirketlerin “işçilere toplam kaç para ödedik” bilgisini açıkça yazmasını ister. Buna rağmen aşağıdaki 17 büyük şirket, milyarlarca euroluk kârını gururla duyururken toplam işçi maaşını raporlarında gizlemiş veya ulaşılamaz bırakmıştır.'
                  : 'Mevcut 13 dev şirketin 2025 resmi KAP ve IFRS dipnotları, “net kâr” satırının tek başına gerçeği anlatmadığını gösteriyor: Kasaya giren nakit, devlete fiilen ödenen vergi, bordronun içindeki CEO/üst yönetim payı ve grup içi faturalar tek bir tahmine başvurmadan yan yana.'}
              </p>
            </div>

            {/* Section 07 Primary 2-Tab Switcher */}
            <div
              role="tablist"
              aria-label="Bölüm 07 Kara Kutu sekmeleri"
              className="flex flex-wrap gap-2 shrink-0"
            >
              <button
                type="button"
                role="tab"
                id="tab-kara-kutu-blackout"
                aria-selected={currentTab === 'blackout'}
                aria-controls="panel-kara-kutu-blackout"
                onClick={() => setCurrentTab('blackout')}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  currentTab === 'blackout'
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                    : 'bg-[#201E1C] border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                }`}
              >
                1. Bordro Gizleyen 17 Dev
              </button>
              <button
                type="button"
                role="tab"
                id="tab-kara-kutu-reality"
                aria-selected={currentTab === 'reality'}
                aria-controls="panel-kara-kutu-reality"
                onClick={() => setCurrentTab('reality')}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  currentTab === 'reality'
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                    : 'bg-[#201E1C] border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                }`}
              >
                2. Net Kâr Gerçek Kâr mı? (13 Dev)
              </button>
            </div>
          </div>

          {currentTab === 'blackout' ? (
            <div
              id="panel-kara-kutu-blackout"
              role="tabpanel"
              aria-labelledby="tab-kara-kutu-blackout"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <p className="text-xs font-mono text-[#969086]">
                  Biz tahmin uydurmuyoruz; açıklanmayan bordro satırlarını belgeleyip gösteriyoruz.
                </p>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Kara kutu bölge filtresi"
                >
                  {(
                    [
                      { id: 'ALL', label: `Hepsi (${BLACKOUT_COMPANIES.length})` },
                      {
                        id: 'TR',
                        label: `Türkiye (${BLACKOUT_COMPANIES.filter((c) => c.region === 'TR').length})`,
                      },
                      {
                        id: 'EU',
                        label: `Avrupa (${BLACKOUT_COMPANIES.filter((c) => c.region === 'EU').length})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={blackoutRegion === tab.id}
                      onClick={() => setBlackoutRegion(tab.id)}
                      className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                        blackoutRegion === tab.id
                          ? 'bg-[#F3EFE7] border-[#F3EFE7] text-[#171615]'
                          : 'bg-[#201E1C] border-[#3A3733] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                data-testid="blackout-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {visibleBlackout.map((company) => (
                  <div
                    key={company.id}
                    className="bg-[#201E1C] border border-[#302D2A] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <h3 className="font-poster text-xl font-bold text-[#F3EFE7]">
                            {company.name}
                          </h3>
                          <p className="text-xs text-[#969086] mt-0.5">
                            {company.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {company.sector} ·{' '}
                            {company.employeesLabel}
                          </p>
                        </div>
                        <EyeOff
                          className="w-4 h-4 text-[#D47A72] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>

                      {/* Verified profit vs redacted payroll */}
                      <div className="my-4 py-3 border-y border-[#302D2A] space-y-1.5 text-xs font-mono tabular-nums">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#969086]">İşçiye Ödenen Toplam:</span>
                          <span className="text-[#D47A72] font-semibold">Açıklanmadı / Gizli</span>
                        </div>
                        {company.ebitdaEurMn !== null && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#969086]">Açıklanan İlk Kâr (FAVÖK):</span>
                            <span className="text-[#F3EFE7]">
                              {formatTrNumber(company.ebitdaEurMn, 1)} Mn €
                            </span>
                          </div>
                        )}
                        {company.ebitEurMn !== null && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#969086]">Açıklanan Fabrika Kârı (EBIT):</span>
                            <span className="text-[#F3EFE7]">
                              {formatTrNumber(company.ebitEurMn, 1)} Mn €
                            </span>
                          </div>
                        )}
                        {company.netIncomeEurMn !== null && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#969086]">Açıklanan Son Kâr (Net):</span>
                            <span className="text-[#F3EFE7]">
                              {formatTrNumber(company.netIncomeEurMn, 1)} Mn €
                            </span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[#C4BEB3] mb-3">
                        {company.missingNote}
                      </p>
                    </div>

                    <p className="text-[11px] font-mono text-[#969086]">
                      Kaynak:{' '}
                      <a
                        href={getSourceUrl(company.id, company.region)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
                      >
                        <span>{company.source}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#302D2A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[#C4BEB3] leading-relaxed">
                  <strong className="text-[#F3EFE7]">Soru:</strong> Bir şirket yatırımcısına kârını
                  kuruşu kuruşuna gösterirken, çalışanına toplam ne ödediğini neden saklar?
                </p>
                <button
                  type="button"
                  onClick={() => setCurrentTab('reality')}
                  className="text-xs font-semibold text-[#D47A72] hover:text-[#F3EFE7] underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Sekme 2: Net Kâr Gerçek Kâr mı? Analizine Geç →
                </button>
              </div>
            </div>
          ) : (
            <div
              id="panel-kara-kutu-reality"
              role="tabpanel"
              aria-labelledby="tab-kara-kutu-reality"
            >
              <ProfitRealityPanel />

              <p className="mt-8 pt-5 border-t border-[#302D2A] text-sm text-[#C4BEB3] leading-relaxed">
                <strong className="text-[#F3EFE7]">Soru:</strong> Bir şirket kâğıt üzerinde “kârımız
                düştü” veya “zarar ettik” derken kasasına milyarlarca nakit giriyor, fiili vergisi
                %4–9’da kalıyor ve hissedarlara bordrodan fazla temettü dağıtıyorsa — asıl gerçek
                hangi satırda yazıyor?
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
