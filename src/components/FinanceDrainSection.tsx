import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { FINANCE_DRAIN_TIERS } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { formatTrNumber } from '../lib/surplusMath';

export function FinanceDrainSection({ embedded = false }: { embedded?: boolean }) {
  const [activeTierId, setActiveTierId] = useState<string>(FINANCE_DRAIN_TIERS[1].id);

  const tier = FINANCE_DRAIN_TIERS.find((t) => t.id === activeTierId) ?? FINANCE_DRAIN_TIERS[0];
  const remainingPct = Math.max(0, Math.round((100 - tier.financeCostPctOfEbit) * 10) / 10);
  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id="faiz-haraci"
      className={
        embedded
          ? 'scroll-mt-20'
          : 'scroll-mt-16 py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#F5F2EB]'
      }
    >
      <div className={embedded ? '' : 'max-w-[1200px] mx-auto px-4 sm:px-6'}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Interactive Bank Interest Drain Visualizer */}
          <div className="lg:col-span-7">
            {!embedded && (
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
                05 · Şirketlerin Faiz Faturası (2025 Resmi Kayıtları)
              </p>
            )}
            <h3
              className={`font-poster font-bold text-[#181715] leading-[1.06] mb-2 ${
                embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl lg:text-5xl'
              }`}
            >
              Kârı eriten işçi maaşı değil, bankaların faiz düzeni
            </h3>
            <p className="text-xs sm:text-sm text-[#3F3C37] leading-relaxed mb-5">
              İSO 500 dev fabrikalarının 2025’te üretimden kazandığı her 100 TL’nin{' '}
              <strong className="text-[#9E2A2B]">85 TL’sini bankalar faiz olarak aldı</strong>.
              Fabrika grubunu seç ve grafiği gör:
            </p>

            {/* Visual 3-Tier Interest Comparison Bar Selector */}
            <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-4 mb-5">
              <p className="text-[11px] font-mono text-[#6E6962] mb-2.5">
                3 fabrika grubunu tek bakışta kıyasla (tıkla ve detayını aç):
              </p>
              <div role="tablist" aria-label="Fabrika grubu seçimi" className="space-y-2">
                {FINANCE_DRAIN_TIERS.map((item) => {
                  const isActive = item.id === tier.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTierId(item.id)}
                      className={`w-full text-left p-2.5 border transition-colors ${
                        isActive
                          ? 'bg-[#171615] border-[#171615] text-[#F3EFE7]'
                          : 'bg-[#F5F2EB] border-[#D4CEC2] text-[#181715] hover:border-[#181715]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono mb-1.5 tabular-nums">
                        <span className="font-semibold">{item.title}</span>
                        <span className={isActive ? 'text-[#D47A72] font-bold' : 'text-[#9E2A2B] font-bold'}>
                          100 TL’de {formatTrNumber(item.financeCostPctOfEbit, 1)} TL faiz
                        </span>
                      </div>
                      <div className="h-3 w-full bg-[#DDD7CB] flex overflow-hidden">
                        <div
                          className="h-full bg-[#9E2A2B]"
                          style={{ width: `${Math.min(100, item.financeCostPctOfEbit)}%` }}
                        />
                        <div
                          className={isActive ? 'h-full bg-[#4A4640]' : 'h-full bg-[#C9C2B5]'}
                          style={{ width: `${Math.max(0, 100 - item.financeCostPctOfEbit)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tier Drain Card */}
            <div className="bg-[#171615] text-[#F3EFE7] p-6 sm:p-7 border border-[#302D2A]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b border-[#302D2A]">
                <div>
                  <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7]">
                    {tier.title}
                  </h3>
                  <p className="text-xs text-[#C4BEB3] mt-1">{tier.subtitle}</p>
                </div>
                <span className="font-mono text-xs text-[#D47A72]">{tier.scope}</span>
              </div>

              {/* Visual 100 TL Split Bar */}
              <div className="mb-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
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
                      Bankaya Faiz: {formatTrNumber(tier.financeCostPctOfEbit, 0)} TL
                    </span>
                  </div>
                  <div
                    className="h-full bg-[#EAE5DB] text-[#181715] font-mono text-xs font-semibold flex items-center justify-center px-2 tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${remainingPct}%` }}
                  >
                    <span className="whitespace-nowrap">
                      {remainingPct >= 22
                        ? `Kalan: ${formatTrNumber(remainingPct, 0)} TL`
                        : `${formatTrNumber(remainingPct, 0)} TL`}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Proportional Bars (Profit vs Interest vs Remaining) */}
              <div className="space-y-2.5 py-4 border-y border-[#302D2A] mb-4 font-mono text-xs tabular-nums">
                <div>
                  <div className="flex justify-between gap-2 mb-1">
                    <span className="text-[#C4BEB3]">1. Üretimden Kazanılan Kâr</span>
                    <span className="font-bold text-[#F3EFE7]">
                      {formatTrNumber(tier.ebitTlBn, 1)} Milyar TL
                    </span>
                  </div>
                  <div className="h-3 bg-[#282522] w-full">
                    <div className="h-full bg-[#6E6962]" style={{ width: '100%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between gap-2 mb-1">
                    <span className="text-[#D47A72]">2. Bankalara Ödenen Faiz</span>
                    <span className="font-bold text-[#D47A72]">
                      {formatTrNumber(tier.financeCostTlBn, 1)} Milyar TL (%{formatTrNumber(tier.financeCostPctOfEbit, 1)})
                    </span>
                  </div>
                  <div className="h-3 bg-[#282522] w-full">
                    <div
                      className="h-full bg-[#9E2A2B]"
                      style={{ width: `${Math.min(100, tier.financeCostPctOfEbit)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between gap-2 mb-1">
                    <span className="text-[#C4BEB3]">3. {tier.remainingProfitLabel}</span>
                    <span className="font-bold text-[#F3EFE7]">
                      {formatTrNumber(tier.remainingProfitTlBn, 1)} Milyar TL
                    </span>
                  </div>
                  <div className="h-3 bg-[#282522] w-full">
                    <div
                      className="h-full bg-[#EAE5DB]"
                      style={{
                        width: `${Math.max(4, Math.min(100, (tier.remainingProfitTlBn / tier.ebitTlBn) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[#D2CCC2] mb-3">{tier.historicalContext}</p>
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

          {/* Right 5 Columns: 3 Visual Infographic Cards (Replaces Text Wall) */}
          <div className="lg:col-span-5 space-y-4 lg:pl-7 lg:border-l lg:border-[#D4CEC2]">
            <div>
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1">
                3 Grafikte Büyük Resim
              </p>
              <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#181715] leading-tight">
                Para küçük esnafta değil, devlerde toplanıyor
              </h3>
            </div>

            {/* Graphic Card 1: 2 out of 1000 Giants */}
            <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-5">
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1">
                Grafik 01 · Avrupa Birliği (34 Milyon İşyeri)
              </p>
              <h4 className="font-poster text-xl font-bold text-[#181715] mb-3">
                1000 işyerinden sadece 2’si paranın yarısını topluyor
              </h4>
              <div className="space-y-3 font-mono text-xs tabular-nums">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#4F4B45]">İşyeri Sayısı</span>
                    <span className="font-semibold text-[#181715]">998 Küçük · 2 Dev</span>
                  </div>
                  <div className="h-6 w-full flex overflow-hidden border border-[#C9C2B5]">
                    <div className="bg-[#EAE5DB] text-[#181715] flex items-center px-2 text-[11px] font-semibold" style={{ width: '97%' }}>
                      %99,8 Küçük Esnaf ve KOBİ
                    </div>
                    <div className="bg-[#9E2A2B]" style={{ width: '3%' }} title="%0,2 Dev Şirket" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#4F4B45]">Üretilen Paranın Payı (10,93 Trilyon €)</span>
                    <span className="font-semibold text-[#9E2A2B]">%49,1 O 2 Devde</span>
                  </div>
                  <div className="h-6 w-full flex overflow-hidden border border-[#C9C2B5]">
                    <div className="bg-[#EAE5DB] text-[#181715] flex items-center justify-center text-[11px] font-semibold" style={{ width: '50.9%' }}>
                      Küçükler %50,9
                    </div>
                    <div className="bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center text-[11px] font-semibold" style={{ width: '49.1%' }}>
                      2 Dev %49,1
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#4F4B45] mt-3 leading-relaxed">
                Fransa’da sadece 294 dev şirket, tüm ülkedeki işletme kârlarının üçte birini tek
                başına alıyor.
              </p>
            </div>

            {/* Graphic Card 2: 1 Worker Output vs Cost (EU vs TR) */}
            <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-5">
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1">
                Grafik 02 · 1 İşçinin 1 Yılda Ürettiği vs. Maliyeti
              </p>
              <h4 className="font-poster text-xl font-bold text-[#181715] mb-3">
                Sorun “az çalışmamız” değil
              </h4>
              <div className="space-y-3 font-mono text-xs tabular-nums">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#181715] font-semibold">AB İlaç İşçisi (Üretim)</span>
                    <span className="font-bold text-[#9E2A2B]">316.880 € / yıl</span>
                  </div>
                  <div className="h-3.5 bg-[#EAE5DB] border border-[#D4CEC2] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '100%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#4F4B45]">AB Ortalama İşçi (Üretim)</span>
                    <span className="font-semibold text-[#181715]">66.400 €</span>
                  </div>
                  <div className="h-3.5 bg-[#EAE5DB] border border-[#D4CEC2] w-full">
                    <div className="h-full bg-[#181715]" style={{ width: '21%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#4F4B45]">AB Ortalama İşçi Maliyeti</span>
                    <span className="font-semibold text-[#4F4B45]">44.880 €</span>
                  </div>
                  <div className="h-3.5 bg-[#EAE5DB] border border-[#D4CEC2] w-full">
                    <div className="h-full bg-[#6E6962]" style={{ width: '14%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#9E2A2B] font-semibold">Türkiye İşçi Maliyeti</span>
                    <span className="font-bold text-[#9E2A2B]">12.623 € / yıl</span>
                  </div>
                  <div className="h-3.5 bg-[#EAE5DB] border border-[#D4CEC2] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '4.5%' }} />
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#4F4B45] mt-3 leading-relaxed">
                Türkiye’de 20,1 milyon çalışan Avrupa’nın neredeyse dörtte biri maliyete çalışıyor.
              </p>
            </div>

            {/* Graphic Card 3: Turkey Manufacturing 7.36 Trillion TL Pie Bar */}
            <div className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5">
              <p className="text-xs font-mono text-[#D47A72] font-semibold mb-1">
                Grafik 03 · Türkiye Fabrikaları (TÜİK 2025)
              </p>
              <h4 className="font-poster text-xl font-bold text-[#F3EFE7] mb-3">
                Üretilen 7,36 Trilyon TL nasıl bölündü?
              </h4>
              <div className="h-9 w-full flex overflow-hidden border border-[#4A4640] font-mono text-[11px] font-semibold tabular-nums mb-2">
                <div className="bg-[#4A4640] text-[#F3EFE7] flex items-center justify-center px-2 whitespace-nowrap" style={{ width: '49%' }}>
                  İşçi: 3,62 Tr (%49)
                </div>
                <div className="bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center px-2 whitespace-nowrap" style={{ width: '51%' }}>
                  Kâr: 3,74 Tr (%51)
                </div>
              </div>
              <p className="text-xs text-[#C4BEB3] leading-relaxed">
                <strong className="text-[#F3EFE7]">Kendine sor:</strong> Şirket banka faizini
                zamanında öderken, senin maaşın neden her yıl enflasyona yeniliyor?
              </p>
            </div>
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
