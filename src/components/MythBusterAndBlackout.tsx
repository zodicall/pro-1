import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, EyeOff } from 'lucide-react';
import { BLACKOUT_COMPANIES, MYTH_CARDS, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { formatTrNumber } from '../lib/surplusMath';

const MYTH_SOURCE_ID_MAP: Record<string, string> = {
  'myth-1': 'inditex',
  'myth-2': 'tupras',
  'myth-3': 'iso-500',
  'myth-4': 'eurostat',
  'myth-5': 'tcmb',
};

export function MythBusterAndBlackout() {
  const [openMythId, setOpenMythId] = useState<string>(MYTH_CARDS[0].id);
  const [blackoutRegion, setBlackoutRegion] = useState<'ALL' | RegionCode>('ALL');

  const visibleBlackout =
    blackoutRegion === 'ALL'
      ? BLACKOUT_COMPANIES
      : BLACKOUT_COMPANIES.filter((c) => c.region === blackoutRegion);

  return (
    <>
      {/* Section 06: 5 Big Boss Excuses vs. Audited Reality */}
      <section className="py-14 lg:py-20 border-b-2 border-[#0F0D0C] bg-[#E9E2D4]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
              06 · HER GÜN DUYDUĞUN 5 BAHANE VE GERÇEK CEVABI
            </p>
            <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98] mb-3">
              Patronların 5 büyük sözü — ve kendi raporlarındaki gerçek
            </h2>
            <p className="text-sm sm:text-base text-[#3E3A35]">
              İstediğin bahaneye tıkla, 2025’in resmi rakamlarıyla verilen cevabı oku.
            </p>
          </div>

          <div className="divide-y-2 divide-[#0F0D0C]/20 border-y-2 border-[#0F0D0C]">
            {MYTH_CARDS.map((card) => {
              const isOpen = openMythId === card.id;
              return (
                <div key={card.id} className="bg-[#F4EFE6]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMythId(isOpen ? '' : card.id)}
                    className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-6 hover:bg-[#E9E2D4] transition-colors"
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      <span className="font-poster text-2xl font-bold text-[#CC1414] leading-none pt-0.5 shrink-0 tabular-nums">
                        {card.number}
                      </span>
                      <div>
                        <p className="font-poster text-xl sm:text-2xl font-bold text-[#0F0D0C] leading-snug">
                          {card.myth}
                        </p>
                        <p className="text-xs text-[#4D4842] mt-1">
                          Kim söylüyor: {card.whoSaysIt} · Gerçek:{' '}
                          <span className="font-mono font-bold text-[#CC1414]">
                            {card.proofMetric}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[#0F0D0C] pt-1 shrink-0" aria-hidden="true">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#C9C0B0] bg-[#F4EFE6]">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:pl-10">
                        <div className="lg:col-span-8">
                          <h3 className="font-poster text-xl sm:text-2xl font-bold text-[#CC1414] mb-2">
                            {card.headlineRebuttal}
                          </h3>
                          <p className="text-sm sm:text-[15px] leading-relaxed text-[#262320] mb-3">
                            {card.explanation}
                          </p>
                          <p className="text-xs font-mono text-[#5C564F]">
                            Resmi Kaynak:{' '}
                            <a
                              href={getSourceUrl(MYTH_SOURCE_ID_MAP[card.id] ?? 'tuik')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline underline-offset-2 text-[#0F0D0C] hover:text-[#CC1414] inline-flex items-center gap-1"
                            >
                              <span>{card.citation}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          </p>
                        </div>
                        <div className="lg:col-span-4 bg-[#0F0D0C] text-[#F4EFE6] p-5 flex flex-col justify-center">
                          <p className="font-poster text-3xl sm:text-4xl font-bold text-[#EF4444] tabular-nums mb-1.5">
                            {card.proofMetric}
                          </p>
                          <p className="text-xs leading-relaxed text-[#D6CFC3]">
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

      {/* Section 07: Transparency Blackout Wall */}
      <section
        id="kara-kutu"
        className="scroll-mt-16 py-14 lg:py-20 border-b-2 border-[#0F0D0C] bg-[#0F0D0C] text-[#F4EFE6]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-[#3A3430]">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#F87171] font-bold mb-2">
                07 · KARA KUTU · BORDROSU GİZLENEN DEVLER
              </p>
              <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#F4EFE6] leading-[0.98] mb-3">
                Kârını övünerek açıklayıp, işçiye ne ödediğini saklayan 17 dev
              </h2>
              <p className="text-sm sm:text-base text-[#D6CFC3] leading-relaxed">
                Muhasebe kuralları şirketlerin “işçilere toplam kaç para ödedik” bilgisini açıkça
                yazmasını ister. Buna rağmen aşağıdaki 17 dev şirket, milyarlarca euroluk kârını
                gururla duyururken toplam işçi maaşını raporlarında gizlemiş veya ulaşılamaz
                bırakmıştır. Biz tahmin uydurmuyoruz; bu gizliliği belgeleyip teşhir ediyoruz.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Kara kutu bölge filtresi">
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
                  className={`px-3.5 py-2 text-xs font-bold border-2 transition-colors whitespace-nowrap ${
                    blackoutRegion === tab.id
                      ? 'bg-[#CC1414] border-[#CC1414] text-[#F4EFE6]'
                      : 'bg-[#1A1614] border-[#4A443D] text-[#D6CFC3] hover:border-[#F4EFE6]'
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
                className="bg-[#1A1614] border border-[#3A3430] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-poster text-xl font-bold text-[#F4EFE6]">
                        {company.name}
                      </h3>
                      <p className="text-xs text-[#A89F93] mt-0.5">
                        {company.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {company.sector} ·{' '}
                        {company.employeesLabel}
                      </p>
                    </div>
                    <EyeOff className="w-4 h-4 text-[#EF4444] shrink-0 mt-1" aria-hidden="true" />
                  </div>

                  {/* Verified profit vs redacted payroll */}
                  <div className="my-4 py-3 border-y border-[#3A3430] space-y-1.5 text-xs font-mono tabular-nums">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#A89F93]">İşçiye Ödenen Toplam:</span>
                      <span className="text-[#EF4444] font-bold">GİZLENMİŞ / AÇIKLANMADI</span>
                    </div>
                    {company.ebitdaEurMn !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#A89F93]">Açıklanan Ham Kâr (FAVÖK):</span>
                        <span className="text-[#F4EFE6]">
                          {formatTrNumber(company.ebitdaEurMn, 1)} Mn €
                        </span>
                      </div>
                    )}
                    {company.ebitEurMn !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#A89F93]">Açıklanan İş Kârı (EBIT):</span>
                        <span className="text-[#F4EFE6]">
                          {formatTrNumber(company.ebitEurMn, 1)} Mn €
                        </span>
                      </div>
                    )}
                    {company.netIncomeEurMn !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#A89F93]">Açıklanan Net Kâr:</span>
                        <span className="text-[#F4EFE6]">
                          {formatTrNumber(company.netIncomeEurMn, 1)} Mn €
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#D6CFC3] mb-3">
                    {company.missingNote}
                  </p>
                </div>

                <p className="text-[11px] font-mono text-[#A89F93]">
                  Kaynak:{' '}
                  <a
                    href={getSourceUrl(company.id, company.region)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 text-[#F4EFE6] hover:text-[#F87171] inline-flex items-center gap-1"
                  >
                    <span>{company.source}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
