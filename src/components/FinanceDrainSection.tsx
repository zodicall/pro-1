import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { FINANCE_DRAIN_TIERS } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { formatTrNumber } from '../lib/surplusMath';

export function FinanceDrainSection() {
  const [activeTierId, setActiveTierId] = useState<string>(FINANCE_DRAIN_TIERS[1].id);

  const tier = FINANCE_DRAIN_TIERS.find((t) => t.id === activeTierId) ?? FINANCE_DRAIN_TIERS[0];
  const remainingPct = Math.max(0, Math.round((100 - tier.financeCostPctOfEbit) * 10) / 10);

  return (
    <section
      id="faiz-haraci"
      className="scroll-mt-16 py-14 lg:py-20 border-b-2 border-[#0F0D0C] bg-[#F4EFE6]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Columns: Interactive Bank Interest Drain Visualizer */}
          <div className="lg:col-span-7">
            <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
              05 · PATRONLARIN FAİZ FATURASI (2025 RESMİ KAYITLARI)
            </p>
            <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98] mb-3">
              Kârı yutan işçi maaşı değil, bankaların faiz düzeni
            </h2>
            <p className="text-sm sm:text-base text-[#3E3A35] leading-relaxed mb-6">
              Patronlar zam istediğinde hep aynı şeyi söyler: <em>“Yıl sonunda kârımız eridi, para
              kalmadı.”</em> Peki fabrikada kazanılan o milyarlarca lira kime gitti? İşçiye değil —
              bankalara ödenen dev borç faizine! Aşağıdan seçip gözlerinle gör:
            </p>

            {/* Tier Switcher */}
            <div
              role="tablist"
              aria-label="Fabrika grubu seçimi"
              className="flex flex-wrap gap-2 mb-6"
            >
              {FINANCE_DRAIN_TIERS.map((item) => {
                const isActive = item.id === tier.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTierId(item.id)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-bold border-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#CC1414] border-[#CC1414] text-[#F4EFE6]'
                        : 'bg-[#E9E2D4] border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#DDD4C3]'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>

            {/* Active Tier Drain Card */}
            <div className="bg-[#0F0D0C] text-[#F4EFE6] p-6 sm:p-8 border-2 border-[#0F0D0C]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-6 border-b border-[#3A3430]">
                <div>
                  <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F4EFE6]">
                    {tier.title}
                  </h3>
                  <p className="text-xs text-[#C8C0B4] mt-1">{tier.subtitle}</p>
                </div>
                <span className="font-mono text-xs text-[#F87171]">{tier.scope}</span>
              </div>

              {/* Giant Visual Percentage Bar */}
              <div className="mb-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <span className="text-xs font-mono text-[#F87171] font-bold">
                    KAZANILAN HER 100 TL KÂRIN BANKAYA GİDEN KISMI
                  </span>
                  <span
                    data-testid="finance-drain-pct"
                    className="font-poster text-3xl sm:text-4xl font-bold text-[#EF4444] tabular-nums"
                  >
                    {formatTrNumber(tier.financeCostPctOfEbit, 1)} TL
                  </span>
                </div>

                <div
                  className="w-full h-14 flex border-2 border-[#F4EFE6] overflow-hidden"
                  role="img"
                  aria-label={`${tier.title}: Kazanılan her 100 TL iş kârının ${formatTrNumber(tier.financeCostPctOfEbit, 1)} TL'si bankalara faiz olarak gidiyor`}
                >
                  <div
                    className="h-full bg-[#CC1414] text-[#F4EFE6] font-mono text-xs font-bold flex items-center px-3 tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${Math.min(100, tier.financeCostPctOfEbit)}%` }}
                  >
                    <span className="truncate">
                      Bankalara Faiz: {formatTrNumber(tier.financeCostTlBn, 1)} Milyar TL
                    </span>
                  </div>
                  <div
                    className="h-full bg-[#F4EFE6] text-[#0F0D0C] font-mono text-xs font-bold flex items-center justify-center px-2 tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${remainingPct}%` }}
                  >
                    <span className="truncate">%{formatTrNumber(remainingPct, 1)}</span>
                  </div>
                </div>
              </div>

              {/* 3 Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#3A3430] mb-5">
                <div>
                  <p className="text-xs text-[#C8C0B4]">Üretimden Kazanılan Kâr</p>
                  <p className="font-mono text-xl font-bold text-[#F4EFE6] tabular-nums mt-1">
                    {formatTrNumber(tier.ebitTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#A89F93] tabular-nums">
                    ({formatTrNumber(tier.ebitEurBn, 2)} Milyar €)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#F87171]">Bankalara Ödenen Faiz</p>
                  <p className="font-mono text-xl font-bold text-[#EF4444] tabular-nums mt-1">
                    {formatTrNumber(tier.financeCostTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#C8C0B4] tabular-nums">
                    Kârın %{formatTrNumber(tier.financeCostPctOfEbit, 1)}’i
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#C8C0B4]">{tier.remainingProfitLabel}</p>
                  <p className="font-mono text-xl font-bold text-[#F4EFE6] tabular-nums mt-1">
                    {formatTrNumber(tier.remainingProfitTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#A89F93] tabular-nums">
                    ({formatTrNumber(tier.remainingProfitEurBn, 2)} Milyar €)
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#DCD5C9] mb-3">{tier.historicalContext}</p>
              <p className="text-[11px] font-mono text-[#A89F93]">
                Kaynak:{' '}
                <a
                  href={getSourceUrl(tier.id === 'tcmb-tuik' ? 'tcmb' : 'iso-500', 'TR')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-[#F4EFE6] hover:text-[#F87171] inline-flex items-center gap-1"
                >
                  <span>{tier.source}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>

          {/* Right 5 Columns: Plain-Language Short Essay */}
          <article className="lg:col-span-5 pt-2 lg:pl-8 lg:border-l-2 lg:border-[#0F0D0C]">
            <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
              KISA OKUMA · BÜYÜK BALIK KÜÇÜK BALIĞI NASIL YUTUYOR?
            </p>
            <h3 className="font-poster text-3xl font-bold text-[#0F0D0C] leading-tight mb-4">
              1000 şirketten 2’sinin saltanatı
            </h3>

            <p className="editorial-dropcap text-sm sm:text-[15px] leading-[1.75] text-[#262320] mb-4">
              Avrupa Birliği’nde 34 milyon işyeri var; bunların 1.000’de 998’i küçük esnaf ve
              atölyeler. Ama geriye kalan ve 250’den fazla işçi çalıştıran sadece 1.000’de 2’lik dev
              şirketler, toplam 10,93 trilyon Euro’luk üretimin neredeyse yarısına (%49,1) tek
              başına el koyuyor. Fransa’da sadece 294 dev şirket, tüm ülkedeki işletme kârlarının
              üçte birini topluyor.
            </p>

            <blockquote className="my-6 py-5 border-y-2 border-[#0F0D0C]">
              <p className="font-poster text-2xl sm:text-3xl leading-snug text-[#0F0D0C]">
                “Kriz çıktığında işçi maaşı çok arttığı için değil; patron kendi borcunun ve yanlış
                kararının faturasını işçi çıkararak bize kestiği için geçim daralıyor.”
              </p>
              <footer className="mt-2.5 text-xs font-mono text-[#4D4842]">
                Volkswagen (-%53,5 kâr düşüşü) · Vestel (6.832 işçi çıkarıldı)
              </footer>
            </blockquote>

            <p className="text-sm sm:text-[15px] leading-[1.75] text-[#262320] mb-4">
              Bize her gün “daha çok çalış, daha az iste, yoksa ekonomi batar” diyorlar. Oysa resmi
              devlet rakamları tarihte hiç olmadığı kadar çok değer ürettiğimizi kanıtlıyor.
              Avrupa’da ortalama bir işçi yılda 66.400 € değer üretirken maliyeti 44.880 €’da
              kalıyor; ilaç ve petrol fabrikalarında bir işçi yılda 300.000 €’dan fazla değer
              üretiyor.
            </p>

            <p className="text-sm sm:text-[15px] leading-[1.75] text-[#262320]">
              Türkiye’de ise 20,1 milyon çalışan Avrupa’nın neredeyse dörtte biri maliyete (yıllık
              12.623 €) çalıştırılırken, fabrikalarda üretilen 7,36 trilyon TL’nin 3,74 trilyon
              TL’si doğrudan patronların ham kârına yazılıyor. Sorun “az çalışmamız” değil;
              ürettiğimiz paranın ve zamanın kimde toplandığıdır.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
