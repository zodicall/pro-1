import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, EyeOff } from 'lucide-react';
import { BLACKOUT_COMPANIES, MYTH_CARDS, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { computeBarPct, formatPlainBillionsOrMillions } from '../lib/blackBoxHelpers';
import { ProfitRealityPanel } from './ProfitRealityPanel';

export type BlackBoxTabId = 'blackout' | 'reality';

interface MythBusterAndBlackoutProps {
  embedded?: boolean;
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

const MYTH_VISUAL_BARS: Record<
  string,
  { label: string; value: string; pct: number; accent?: boolean }[]
> = {
  'myth-high-wage': [
    { label: 'AB İlaç: İşçiye Kalan', value: '28 TL', pct: 28 },
    { label: 'AB İlaç: Şirkete Kalan', value: '72 TL', pct: 72, accent: true },
  ],
  'myth-no-profit': [
    { label: 'İSO 500: Bankalara Faiz', value: '85 TL', pct: 85, accent: true },
    { label: 'İSO 500: Fabrikada Kalan', value: '15 TL', pct: 15 },
  ],
  'myth-fast-fashion': [
    { label: 'Zara: 162 bin çalışana maaş', value: '5,91 Mr €', pct: 52 },
    { label: 'Zara: Vergi sonrası net kâr', value: '6,22 Mr €', pct: 55, accent: true },
    { label: 'Zara: İlk kâr', value: '11,27 Mr €', pct: 100, accent: true },
  ],
  'myth-layoffs': [
    { label: 'VW: Kasaya giren nakit', value: '15,0 Mr €', pct: 100 },
    { label: 'VW: Ortaklara kâr payı', value: '3,20 Mr €', pct: 21, accent: true },
  ],
  'myth-sme': [
    { label: 'Dev şirketlerin sayıca payı', value: '%0,2', pct: 3 },
    { label: 'Dev şirketlerin topladığı para', value: '%49,1', pct: 49, accent: true },
  ],
};

function getPrimaryDisclosedProfit(company: (typeof BLACKOUT_COMPANIES)[number]): {
  label: string;
  amount: number;
} | null {
  if (company.ebitdaEurMn !== null) return { label: 'İlk Kâr', amount: company.ebitdaEurMn };
  if (company.ebitEurMn !== null) return { label: 'İşletme Kârı', amount: company.ebitEurMn };
  if (company.netIncomeEurMn !== null) return { label: 'Son Kâr (Net)', amount: company.netIncomeEurMn };
  return null;
}

export function MythBusterAndBlackout({
  embedded = false,
  activeBlackBoxTab,
  onChangeBlackBoxTab,
}: MythBusterAndBlackoutProps) {
  const [openMythId, setOpenMythId] = useState<string>(MYTH_CARDS[0].id);
  const [blackoutRegion, setBlackoutRegion] = useState<'ALL' | RegionCode>('ALL');
  const [localTab, setLocalTab] = useState<BlackBoxTabId>('blackout');
  const [embeddedView, setEmbeddedView] = useState<'blackout' | 'myths'>('blackout');

  const currentTab = activeBlackBoxTab ?? localTab;
  const setCurrentTab = (next: BlackBoxTabId) => {
    setLocalTab(next);
    onChangeBlackBoxTab?.(next);
  };

  const visibleBlackout =
    blackoutRegion === 'ALL'
      ? BLACKOUT_COMPANIES
      : BLACKOUT_COMPANIES.filter((c) => c.region === blackoutRegion);

  const positiveBlackoutTop = [...visibleBlackout]
    .map((c) => ({ company: c, primary: getPrimaryDisclosedProfit(c) }))
    .filter((item): item is { company: (typeof BLACKOUT_COMPANIES)[number]; primary: { label: string; amount: number } } =>
      Boolean(item.primary && item.primary.amount > 0)
    )
    .sort((a, b) => b.primary.amount - a.primary.amount);

  const maxVisibleProfit = Math.max(
    ...positiveBlackoutTop.map((x) => x.primary.amount),
    1
  );

  const mythsContent = (
    <div className="divide-y divide-[#D4CEC2] border-y border-[#C9C2B5] text-[#181715]">
      {MYTH_CARDS.map((card) => {
        const isOpen = openMythId === card.id;
        const bars = MYTH_VISUAL_BARS[card.id] ?? [];
        return (
          <div key={card.id} className="bg-[#FAF8F3]">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenMythId(isOpen ? '' : card.id)}
              className="w-full text-left px-5 sm:px-6 py-4 flex items-start justify-between gap-6 hover:bg-[#F1EDE4] transition-colors"
            >
              <div className="flex items-start gap-4 sm:gap-5">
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
              <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-[#E0DACF] bg-[#FAF8F3]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:pl-10">
                  <div className="lg:col-span-7">
                    <h4 className="font-poster text-xl sm:text-2xl font-bold text-[#9E2A2B] mb-2">
                      {card.headlineRebuttal}
                    </h4>
                    <p className="text-sm leading-relaxed text-[#2C2A27] mb-3">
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
                  <div className="lg:col-span-5 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-4 flex flex-col justify-center">
                    <p className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums mb-1">
                      {card.proofMetric}
                    </p>
                    <p className="text-xs leading-relaxed text-[#C4BEB3] mb-3">
                      {card.proofLabel}
                    </p>
                    {bars.length > 0 && (
                      <div className="space-y-2 pt-3 border-t border-[#302D2A] font-mono text-[11px] tabular-nums">
                        {bars.map((bar) => (
                          <div key={bar.label}>
                            <div className="flex justify-between gap-2 mb-1">
                              <span className="text-[#C4BEB3]">{bar.label}</span>
                              <span
                                className={
                                  bar.accent
                                    ? 'text-[#D47A72] font-semibold'
                                    : 'text-[#F3EFE7] font-semibold'
                                }
                              >
                                {bar.value}
                              </span>
                            </div>
                            <div className="h-3 bg-[#24211E] w-full">
                              <div
                                className={
                                  bar.accent ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#6E6962]'
                                }
                                style={{ width: `${bar.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  if (embedded) {
    return (
      <div id="kara-kutu" className="bg-[#1B1917] text-[#F3EFE7] border border-[#302D2A] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#302D2A]">
          <div
            role="group"
            aria-label="Karartma veya bahane görünümü"
            className="inline-flex border border-[#3A3733] bg-[#201E1C]"
          >
            <button
              type="button"
              data-testid="blackout-subtab-list"
              aria-pressed={embeddedView === 'blackout'}
              onClick={() => setEmbeddedView('blackout')}
              className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                embeddedView === 'blackout'
                  ? 'bg-[#9E2A2B] text-[#FAF8F3]'
                  : 'text-[#C4BEB3] hover:text-[#F3EFE7]'
              }`}
            >
              17 Bordro Gizleyen Dev
            </button>
            <button
              type="button"
              data-testid="blackout-subtab-myths"
              aria-pressed={embeddedView === 'myths'}
              onClick={() => setEmbeddedView('myths')}
              className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                embeddedView === 'myths'
                  ? 'bg-[#F3EFE7] text-[#171615]'
                  : 'text-[#C4BEB3] hover:text-[#F3EFE7]'
              }`}
            >
              5 Patron Bahanesi &amp; Cevabı
            </button>
          </div>
          <p className="text-xs font-mono text-[#969086]">
            {embeddedView === 'blackout'
              ? 'Kârını övünerek açıklayıp toplam işçi maaşını gizleyen 17 şirket'
              : '“Para yok” bahanelerine 2025 resmi grafik cevapları'}
          </p>
        </div>

        {embeddedView === 'myths' ? (
          mythsContent
        ) : (
          <div id="panel-kara-kutu-blackout">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <p className="text-xs font-mono text-[#969086]">
                Tahmin yok: açıklanan dev kârları ve gizlenen işçi maaşı satırlarını yan yana gör.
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
                    className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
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

            {positiveBlackoutTop.length > 0 && (
              <div
                data-testid="blackout-summary-chart"
                className="bg-[#201E1C] border border-[#302D2A] p-4 sm:p-5 mb-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-4 border-b border-[#302D2A]">
                  <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#F3EFE7]">
                    Milyarlarca Euro kâr açıkladılar — işçi maaşı satırı boş
                  </h3>
                  <div className="flex items-center gap-4 text-[11px] font-mono text-[#C4BEB3]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-[#EAE5DB] inline-block" aria-hidden="true" />
                      Açıklanan Kâr
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-[#3A1E1E] border border-[#9E2A2B] inline-block" aria-hidden="true" />
                      İşçi Maaşı: GİZLİ
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {positiveBlackoutTop.slice(0, 8).map(({ company, primary }) => {
                    const pct = computeBarPct(primary.amount, maxVisibleProfit, 5);
                    return (
                      <div
                        key={company.id}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs font-mono"
                      >
                        <div className="sm:col-span-3 truncate">
                          <span className="font-semibold text-[#F3EFE7]">{company.name}</span>
                          <span className="text-[10.5px] text-[#969086] block">
                            {company.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {primary.label}
                          </span>
                        </div>
                        <div className="sm:col-span-6 space-y-1">
                          <div className="h-4 bg-[#171615] border border-[#302D2A] w-full flex items-center">
                            <div
                              className="h-full bg-[#EAE5DB]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="h-3 bg-[#2B1B1B] border border-dashed border-[#9E2A2B]/80 w-full flex items-center px-2 text-[9.5px] text-[#D47A72]">
                            İŞÇİ MAAŞI TOPLAMI: AÇIKLANMADI / GİZLİ
                          </div>
                        </div>
                        <div className="sm:col-span-3 sm:text-right tabular-nums">
                          <span className="text-[#F3EFE7] font-bold">
                            {formatPlainBillionsOrMillions(primary.amount, '€')}
                          </span>
                          <span className="text-[10.5px] text-[#D47A72] block">Maaş: ?</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              data-testid="blackout-grid"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {visibleBlackout.map((company) => {
                const cardMax = Math.max(
                  Math.abs(company.ebitdaEurMn ?? 0),
                  Math.abs(company.ebitEurMn ?? 0),
                  Math.abs(company.netIncomeEurMn ?? 0),
                  1
                );
                return (
                  <div
                    key={company.id}
                    className="bg-[#201E1C] border border-[#302D2A] p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-poster text-lg font-bold text-[#F3EFE7]">
                            {company.name}
                          </h4>
                          <p className="text-[11px] text-[#969086]">
                            {company.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {company.sector} ·{' '}
                            {company.employeesLabel}
                          </p>
                        </div>
                        <EyeOff className="w-4 h-4 text-[#D47A72] shrink-0 mt-1" aria-hidden="true" />
                      </div>

                      <div className="my-3 py-2.5 border-y border-[#302D2A] space-y-2 text-[11px] font-mono tabular-nums">
                        <div>
                          <div className="flex justify-between gap-2 mb-0.5">
                            <span className="text-[#D47A72]">İşçiye Ödenen</span>
                            <span className="text-[#D47A72] font-semibold">GİZLİ</span>
                          </div>
                          <div className="h-3 bg-[#2B1B1B] border border-dashed border-[#9E2A2B] w-full flex items-center justify-center text-[9px] text-[#D47A72]">
                            AÇIKLANMADI
                          </div>
                        </div>

                        {company.ebitdaEurMn !== null && (
                          <div>
                            <div className="flex justify-between gap-2 mb-0.5">
                              <span className="text-[#969086]">İlk Kâr</span>
                              <span className="text-[#F3EFE7] font-semibold">
                                {formatPlainBillionsOrMillions(company.ebitdaEurMn, '€')}
                              </span>
                            </div>
                            <div className="h-2 bg-[#171615] w-full">
                              <div
                                className={company.ebitdaEurMn >= 0 ? 'h-full bg-[#EAE5DB]' : 'h-full bg-[#9E2A2B]'}
                                style={{ width: `${computeBarPct(Math.abs(company.ebitdaEurMn), cardMax, 6)}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {company.netIncomeEurMn !== null && (
                          <div>
                            <div className="flex justify-between gap-2 mb-0.5">
                              <span className="text-[#969086]">Son Kâr (Net)</span>
                              <span className={company.netIncomeEurMn < 0 ? 'text-[#D47A72]' : 'text-[#F3EFE7]'}>
                                {formatPlainBillionsOrMillions(company.netIncomeEurMn, '€')}
                              </span>
                            </div>
                            <div className="h-2 bg-[#171615] w-full">
                              <div
                                className={company.netIncomeEurMn >= 0 ? 'h-full bg-[#6E6962]' : 'h-full bg-[#9E2A2B]'}
                                style={{ width: `${computeBarPct(Math.abs(company.netIncomeEurMn), cardMax, 6)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[#C4BEB3] mb-2.5">
                        {company.missingNote}
                      </p>
                    </div>

                    <p className="text-[10.5px] font-mono text-[#969086]">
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
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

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
              İstediğin bahaneye tıkla, 2025’in resmi grafiğiyle cevabını tek bakışta gör.
            </p>
          </div>

          {mythsContent}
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
                  : 'Net kâr gerçek kâr mı? Kasaya giren nakit, ödenen vergi, CEO maaşı ve holding faturaları'}
              </h2>
              <p className="text-sm sm:text-base text-[#C4BEB3] leading-relaxed">
                {currentTab === 'blackout'
                  ? 'Aşağıdaki 17 büyük şirket milyarlarca euroluk kârını gururla duyururken, toplam işçi maaşını raporlarında gizlemiş veya ulaşılamaz bırakmıştır.'
                  : '13 büyük şirketin resmi 2025 raporları, kâğıttaki “net kâr” satırının tek başına gerçeği anlatmadığını gösteriyor: Kasaya giren nakit, devlete gerçekten ödenen vergi, CEO maaşı ve holding faturaları grafiklerle yan yana.'}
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
                  Biz tahmin uydurmuyoruz; açıklanan dev kârları ve gizlenen işçi maaşı satırlarını
                  yan yana grafikte gösteriyoruz.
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

              {/* Top Visual Bar Chart: Disclosed Profit vs Redacted Payroll */}
              {positiveBlackoutTop.length > 0 && (
                <div
                  data-testid="blackout-summary-chart"
                  className="bg-[#201E1C] border border-[#302D2A] p-5 sm:p-6 mb-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-4 border-b border-[#302D2A]">
                    <div>
                      <p className="text-xs font-mono text-[#D47A72] font-medium">
                        Tek Bakışta Grafik · Açıklanan Kâr vs. Gizlenen Maaş
                      </p>
                      <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#F3EFE7]">
                        Milyarlarca Euro kâr açıkladılar — ama işçi maaşı satırı boş
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-mono text-[#C4BEB3]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-[#EAE5DB] inline-block" aria-hidden="true" />
                        Açıklanan Kâr
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-[#3A1E1E] border border-[#9E2A2B] inline-block" aria-hidden="true" />
                        İşçi Maaşı: GİZLİ
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {positiveBlackoutTop.slice(0, 8).map(({ company, primary }) => {
                      const pct = computeBarPct(primary.amount, maxVisibleProfit, 5);
                      return (
                        <div
                          key={company.id}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs font-mono"
                        >
                          <div className="sm:col-span-3 truncate">
                            <span className="font-semibold text-[#F3EFE7]">{company.name}</span>
                            <span className="text-[10.5px] text-[#969086] block">
                              {company.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {primary.label}
                            </span>
                          </div>
                          <div className="sm:col-span-6 space-y-1">
                            <div className="h-4 bg-[#171615] border border-[#302D2A] w-full flex items-center">
                              <div
                                className="h-full bg-[#EAE5DB]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="h-3 bg-[#2B1B1B] border border-dashed border-[#9E2A2B]/80 w-full flex items-center px-2 text-[9.5px] text-[#D47A72]">
                              İŞÇİ MAAŞI TOPLAMI: AÇIKLANMADI / GİZLİ
                            </div>
                          </div>
                          <div className="sm:col-span-3 sm:text-right tabular-nums">
                            <span className="text-[#F3EFE7] font-bold">
                              {formatPlainBillionsOrMillions(primary.amount, '€')}
                            </span>
                            <span className="text-[10.5px] text-[#D47A72] block">Maaş: ?</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 17 Individual Visual Cards */}
              <div
                data-testid="blackout-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {visibleBlackout.map((company) => {
                  const cardMax = Math.max(
                    Math.abs(company.ebitdaEurMn ?? 0),
                    Math.abs(company.ebitEurMn ?? 0),
                    Math.abs(company.netIncomeEurMn ?? 0),
                    1
                  );
                  return (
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

                        {/* Visual Bars inside each Blackout Card */}
                        <div className="my-3.5 py-3 border-y border-[#302D2A] space-y-2.5 text-xs font-mono tabular-nums">
                          <div>
                            <div className="flex justify-between gap-2 mb-1">
                              <span className="text-[#D47A72]">İşçiye Ödenen Toplam</span>
                              <span className="text-[#D47A72] font-semibold">GİZLİ</span>
                            </div>
                            <div className="h-3.5 bg-[#2B1B1B] border border-dashed border-[#9E2A2B] w-full flex items-center justify-center text-[9.5px] text-[#D47A72]">
                              AÇIKLANMADI
                            </div>
                          </div>

                          {company.ebitdaEurMn !== null && (
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#969086]">Açıklanan İlk Kâr</span>
                                <span className="text-[#F3EFE7] font-semibold">
                                  {formatPlainBillionsOrMillions(company.ebitdaEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-2.5 bg-[#171615] w-full">
                                <div
                                  className={
                                    company.ebitdaEurMn >= 0
                                      ? 'h-full bg-[#EAE5DB]'
                                      : 'h-full bg-[#9E2A2B]'
                                  }
                                  style={{
                                    width: `${computeBarPct(Math.abs(company.ebitdaEurMn), cardMax, 6)}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {company.ebitEurMn !== null && (
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#969086]">İşletme Kârı</span>
                                <span className="text-[#F3EFE7]">
                                  {formatPlainBillionsOrMillions(company.ebitEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-2.5 bg-[#171615] w-full">
                                <div
                                  className={
                                    company.ebitEurMn >= 0
                                      ? 'h-full bg-[#969086]'
                                      : 'h-full bg-[#9E2A2B]'
                                  }
                                  style={{
                                    width: `${computeBarPct(Math.abs(company.ebitEurMn), cardMax, 6)}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {company.netIncomeEurMn !== null && (
                            <div>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#969086]">Son Kâr (Net)</span>
                                <span
                                  className={
                                    company.netIncomeEurMn < 0
                                      ? 'text-[#D47A72]'
                                      : 'text-[#F3EFE7]'
                                  }
                                >
                                  {formatPlainBillionsOrMillions(company.netIncomeEurMn, '€')}
                                </span>
                              </div>
                              <div className="h-2.5 bg-[#171615] w-full">
                                <div
                                  className={
                                    company.netIncomeEurMn >= 0
                                      ? 'h-full bg-[#6E6962]'
                                      : 'h-full bg-[#9E2A2B]'
                                  }
                                  style={{
                                    width: `${computeBarPct(Math.abs(company.netIncomeEurMn), cardMax, 6)}%`,
                                  }}
                                />
                              </div>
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
                  );
                })}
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
                  Sekme 2: Net Kâr Gerçek Kâr mı? Grafiklerine Geç →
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
                düştü” veya “zarar ettik” derken kasasına milyarlarca nakit giriyor, ödediği gerçek
                vergi %4–9’da kalıyor ve ortaklara çalışan maaşlarından fazla kâr payı dağıtıyorsa —
                asıl gerçek hangi satırda yazıyor?
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
