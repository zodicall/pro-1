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
      className="scroll-mt-16 py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#F5F2EB]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Columns: Interactive Bank Interest Drain Visualizer */}
          <div className="lg:col-span-7">
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
              05 · Şirketlerin Faiz Faturası (2025 Resmi Kayıtları)
            </p>
            <h2 className="font-poster text-3xl sm:text-4xl lg:text-5xl font-bold text-[#181715] leading-[1.06] mb-3">
              Kârı eriten işçi maaşı değil, bankaların faiz düzeni
            </h2>
            <p className="text-sm sm:text-base text-[#3F3C37] leading-relaxed mb-6">
              Zam istediğinde sık sık aynı cümleyi duyarsın:{' '}
              <em>“Yıl sonunda kârımız eridi, kasada para kalmadı.”</em> Peki fabrikada üretilip
              kazanılan o milyarlarca lira kime gitti? İşçiye değil — bankalara ödenen dev kredi
              faizlerine. Aşağıdan fabrika grubunu seç ve rakamı kendin gör:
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
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                        : 'bg-[#FAF8F3] border-[#C9C2B5] text-[#181715] hover:border-[#181715]'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>

            {/* Active Tier Drain Card */}
            <div className="bg-[#171615] text-[#F3EFE7] p-6 sm:p-8 border border-[#302D2A]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-6 border-b border-[#302D2A]">
                <div>
                  <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7]">
                    {tier.title}
                  </h3>
                  <p className="text-xs text-[#C4BEB3] mt-1">{tier.subtitle}</p>
                </div>
                <span className="font-mono text-xs text-[#D47A72]">{tier.scope}</span>
              </div>

              {/* Visual Percentage Bar */}
              <div className="mb-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                  <span className="text-xs font-mono text-[#C4BEB3]">
                    Üretimden kazanılan her 100 TL kârın bankaya giden kısmı
                  </span>
                  <span
                    data-testid="finance-drain-pct"
                    className="font-poster text-3xl sm:text-4xl font-bold text-[#D47A72] tabular-nums"
                  >
                    {formatTrNumber(tier.financeCostPctOfEbit, 1)} TL
                  </span>
                </div>

                <div
                  className="w-full h-12 flex border border-[#4A4640] overflow-hidden"
                  role="img"
                  aria-label={`${tier.title}: Kazanılan her 100 TL fabrika kârının ${formatTrNumber(tier.financeCostPctOfEbit, 1)} TL'si bankalara faiz olarak gidiyor`}
                >
                  <div
                    className="h-full bg-[#9E2A2B] text-[#FAF8F3] font-mono text-xs font-semibold flex items-center px-3 tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${Math.min(100, tier.financeCostPctOfEbit)}%` }}
                  >
                    <span className="truncate">
                      Bankalara Faiz: {formatTrNumber(tier.financeCostTlBn, 1)} Milyar TL
                    </span>
                  </div>
                  <div
                    className="h-full bg-[#EAE5DB] text-[#181715] font-mono text-xs font-semibold flex items-center justify-center px-2 tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${remainingPct}%` }}
                  >
                    <span className="truncate">%{formatTrNumber(remainingPct, 1)}</span>
                  </div>
                </div>
              </div>

              {/* 3 Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#302D2A] mb-5">
                <div>
                  <p className="text-xs text-[#C4BEB3]">Üretimden Kazanılan Kâr</p>
                  <p className="font-mono text-xl font-bold text-[#F3EFE7] tabular-nums mt-1">
                    {formatTrNumber(tier.ebitTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#969086] tabular-nums">
                    ({formatTrNumber(tier.ebitEurBn, 2)} Milyar €)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#D47A72]">Bankalara Ödenen Faiz</p>
                  <p className="font-mono text-xl font-bold text-[#D47A72] tabular-nums mt-1">
                    {formatTrNumber(tier.financeCostTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#C4BEB3] tabular-nums">
                    Kârın %{formatTrNumber(tier.financeCostPctOfEbit, 1)}’i
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#C4BEB3]">{tier.remainingProfitLabel}</p>
                  <p className="font-mono text-xl font-bold text-[#F3EFE7] tabular-nums mt-1">
                    {formatTrNumber(tier.remainingProfitTlBn, 1)} Mr TL
                  </p>
                  <p className="text-[11px] font-mono text-[#969086] tabular-nums">
                    ({formatTrNumber(tier.remainingProfitEurBn, 2)} Milyar €)
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#D2CCC2] mb-3">{tier.historicalContext}</p>
              <p className="text-[11px] font-mono text-[#969086]">
                Kaynak:{' '}
                <a
                  href={getSourceUrl(tier.id === 'tcmb-tuik' ? 'tcmb' : 'iso-500', 'TR')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
                >
                  <span>{tier.source}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>

          {/* Right 5 Columns: Plain-Language Short Essay */}
          <article className="lg:col-span-5 pt-2 lg:pl-9 lg:border-l lg:border-[#D4CEC2]">
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
              Kısa Okuma · Büyük balık küçük balığı nasıl yutuyor?
            </p>
            <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#181715] leading-tight mb-4">
              1000 şirketten 2’sinin saltanatı
            </h3>

            <p className="editorial-dropcap text-sm sm:text-[15px] leading-[1.78] text-[#2C2A27] mb-4">
              Avrupa Birliği’nde 34 milyon işyeri var; bunların 1.000’de 998’i küçük esnaf ve
              atölyeler. Ama geriye kalan ve 250’den fazla işçi çalıştıran sadece 1.000’de 2’lik dev
              şirketler, toplam 10,93 trilyon Euro’luk üretimin neredeyse yarısına (%49,1) tek
              başına el koyuyor. Fransa’da sadece 294 dev şirket, tüm ülkedeki işletme kârlarının
              üçte birini topluyor.
            </p>

            <blockquote className="my-6 py-5 border-y border-[#C9C2B5]">
              <p className="font-poster text-xl sm:text-2xl leading-snug text-[#181715]">
                “Kriz çıktığında işçi maaşı çok arttığı için değil; patron kendi borcunun ve yanlış
                kararının faturasını işçi çıkararak bize kestiği için geçim daralıyor.”
              </p>
              <footer className="mt-2.5 text-xs font-mono text-[#6E6962]">
                Volkswagen (-%53,5 kâr düşüşü) · Vestel (6.832 işçi çıkarıldı)
              </footer>
            </blockquote>

            <p className="text-sm sm:text-[15px] leading-[1.78] text-[#2C2A27] mb-4">
              Bize her gün “daha çok çalış, daha az iste, yoksa ekonomi batar” diyorlar. Oysa resmi
              devlet rakamları tarihte hiç olmadığı kadar çok değer ürettiğimizi gösteriyor.
              Avrupa’da ortalama bir işçi yılda 66.400 € değer üretirken maliyeti 44.880 €’da
              kalıyor; ilaç ve petrol fabrikalarında bir işçi yılda 300.000 €’dan fazla değer
              üretiyor.
            </p>

            <p className="text-sm sm:text-[15px] leading-[1.78] text-[#2C2A27] mb-5">
              Türkiye’de ise 20,1 milyon çalışan Avrupa’nın neredeyse dörtte biri maliyete (yıllık
              12.623 €) çalıştırılırken, fabrikalarda üretilen 7,36 trilyon TL’nin 3,74 trilyon
              TL’si doğrudan patronların ilk kârına yazılıyor. Sorun “az çalışmamız” değil;
              ürettiğimiz paranın ve zamanın kimde toplandığıdır.
            </p>

            <p className="pt-4 border-t border-[#D4CEC2] text-sm text-[#4F4B45] leading-relaxed">
              <strong className="text-[#181715]">Kendine sor:</strong> Şirketin kredi faizini
              bankaya zamanında öderken, senin maaşın neden her yıl enflasyona yeniliyor?
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
