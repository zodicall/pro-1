import { useEffect, useState } from 'react';
import { ArrowDownRight, ExternalLink, HelpCircle } from 'lucide-react';
import { HERO_WORKDAY_PRESETS } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import {
  calculateLifetimeTheft,
  calculateSurplusPerSecond,
  calculateWorkdaySplit,
  formatTrNumber,
} from '../lib/surplusMath';

interface HeroSectionProps {
  onSelectPresetForCalculator: (presetId: string) => void;
}

// TÜİK 2025 Türkiye Genel Toplam Brüt İşletme Artığı: 10.843,45 Milyar TL / 31.536.000 saniye
const TR_GOS_PER_SECOND_TL = calculateSurplusPerSecond(10843.45);
// TÜİK 2025 İmalat Sanayii Brüt İşletme Artığı: 3.740,99 Milyar TL / 31.536.000 saniye
const TR_MFG_PER_SECOND_TL = calculateSurplusPerSecond(3740.99);

export function HeroSection({ onSelectPresetForCalculator }: HeroSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(HERO_WORKDAY_PRESETS[0].id);
  const [profitMode, setProfitMode] = useState<'gross' | 'net'>('gross');
  const [showFormula, setShowFormula] = useState<boolean>(false);
  const [showGrossCostNote, setShowGrossCostNote] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activePreset =
    HERO_WORKDAY_PRESETS.find((p) => p.id === selectedId) ?? HERO_WORKDAY_PRESETS[0];

  const hasNetRatio = activePreset.netRatio !== null && activePreset.netRatio !== undefined;
  const effectiveNetMode = profitMode === 'net' && hasNetRatio;
  const activeRatio = effectiveNetMode
    ? activePreset.netRatio!
    : activePreset.payrollToSurplusRatio;
  const unitSymbol = activePreset.region === 'EU' ? '€' : 'TL';

  const split = calculateWorkdaySplit({
    payrollToSurplusRatio: activeRatio,
    shiftHours: 8,
    startTime: '09:00',
  });

  const lifetime = calculateLifetimeTheft({
    payrollToSurplusRatio: activeRatio,
    shiftHours: 8,
    careerYears: 35,
  });

  const liveSurplusTl = elapsedSeconds * TR_GOS_PER_SECOND_TL;
  const workerPer100 = Math.round(split.laborSharePct);
  const bossPer100 = 100 - workerPer100;
  const clampedMarkerLeft = Math.min(76, Math.max(24, split.laborSharePct));
  const sourceHref = getSourceUrl(activePreset.id, activePreset.region);

  return (
    <section
      id="ust"
      className="scroll-mt-16 bg-[#171615] text-[#F3EFE7] border-b border-[#2F2C29]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-3 pb-7 lg:pt-5 lg:pb-8">
        {/* Quiet editorial masthead line */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-4 border-b border-[#2F2C29] text-xs text-[#A69F95] font-mono">
          <span>2025 Resmi Devlet ve Şirket Kayıtları · TÜİK, Eurostat, KAP</span>
          <span>Sıfır Tahmin · Doğrulanabilir Kaynaklar</span>
        </div>

        {/* 2-Column Calm High-Authority Protest Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-[#D47A72] font-medium mb-2">
                Sabah 09:00’da işe gittin · Peki saat kaçtan sonra patrona çalışıyorsun?
              </p>
              <h1 className="font-poster text-[clamp(2.55rem,4.9vw,4.35rem)] leading-[0.95] font-bold tracking-tight text-[#F3EFE7] mb-3">
                Ömrünün yarısı <span className="text-[#D47A72]">senin değil.</span>
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#D2CCC2] max-w-[50ch] mb-4">
                2025’in resmi kayıtlarına göre maaşını öğleye bile gelmeden çıkarıyorsun. Günün geri
                kalanında harcadığın şey sadece mesai değil, şirket kasasına yazılan ömründür.
              </p>

              {/* Calm Matte Live Counter */}
              <div className="bg-[#201E1C] border border-[#322E2A] p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono text-[#C4BEB3]">
                    Sen bu satırları okurken ({elapsedSeconds} saniyede)
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-[#969086] tabular-nums">
                      Her 1 sn: +{formatTrNumber(TR_GOS_PER_SECOND_TL)} TL
                    </span>
                    <button
                      type="button"
                      data-testid="hero-formula-toggle"
                      aria-expanded={showFormula}
                      aria-controls="hero-formula-disclosure"
                      onClick={() => setShowFormula((prev) => !prev)}
                      title="Bu sayı nasıl hesaplanıyor?"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[#D47A72] hover:text-[#F3EFE7] underline underline-offset-2 transition-colors whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nasıl hesaplandı?</span>
                    </button>
                  </div>
                </div>

                <p
                  data-testid="live-surplus-counter"
                  className="font-mono text-2xl sm:text-3xl font-bold text-[#F3EFE7] tabular-nums tracking-tight"
                >
                  +{formatTrNumber(liveSurplusTl)} TL
                </p>

                <p className="text-xs text-[#B8B2A7] mt-1 leading-relaxed">
                  Türkiye’de 20,1 milyon çalışanın emeğiyle üretilip, maaşlar ödendikten sonra
                  şirketlerin kasasına ilk kâr olarak yazılan tutar (sadece fabrikalarda her saniye{' '}
                  <span className="font-mono text-[#F3EFE7] tabular-nums">
                    {formatTrNumber(TR_MFG_PER_SECOND_TL)} TL
                  </span>
                  ).
                </p>

                {showFormula && (
                  <div
                    id="hero-formula-disclosure"
                    data-testid="hero-formula-box"
                    className="mt-2.5 pt-2.5 border-t border-[#322E2A] text-[11px] font-mono text-[#D2CCC2] space-y-1"
                  >
                    <p className="text-[#D47A72] font-semibold">Açık Hesaplama (TÜİK 2025):</p>
                    <p className="tabular-nums">
                      Yıllık Brüt İşletme Artığı (10.843.450.000.000 TL) ÷ 1 yıldaki saniye
                      (31.536.000) = <strong className="text-[#F3EFE7]">343.844 TL / saniye</strong>
                    </p>
                    <p className="text-[#969086]">
                      Not: Bu tutar vergi, banka faizi ve makine yenileme payı düşülmeden önceki ilk
                      kârdır.{' '}
                      <a
                        href={getSourceUrl('tuik', 'TR')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F3EFE7] underline underline-offset-2 hover:text-[#D47A72] inline-flex items-center gap-0.5"
                      >
                        TÜİK Veri Portalı
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#vurgunlar"
                data-testid="hero-cta-primary"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#9E2A2B] text-[#F3EFE7] hover:bg-[#7D2021] transition-colors whitespace-nowrap"
              >
                6 Büyük Vurgunu Gör
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#hesaplayici"
                data-testid="hero-cta-secondary"
                onClick={() => onSelectPresetForCalculator(activePreset.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#F3EFE7] border border-[#4A453F] hover:bg-[#F3EFE7] hover:text-[#181715] transition-colors whitespace-nowrap"
              >
                Kendi Ömür Faturanı Çıkar
              </a>
            </div>
          </div>

          {/* Right Dominant Visual Anchor: Calm Archival Paper Clock Card */}
          <div className="lg:col-span-6 bg-[#FAF8F3] text-[#181715] p-4 sm:p-5 flex flex-col justify-between border border-[#322E2A] min-w-0">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-3 pb-2.5 mb-3 border-b border-[#D4CEC2]">
                <h2 className="font-poster text-xl sm:text-2xl font-bold text-[#181715]">
                  Saat kaçta patrona çalışmaya başlıyorsun?
                </h2>
                <span className="font-mono text-xs font-semibold text-[#9E2A2B] tabular-nums shrink-0 whitespace-nowrap">
                  100 {unitSymbol} → {workerPer100} {unitSymbol} Sen · {bossPer100} {unitSymbol} Kâr
                </span>
              </div>

              {/* Preset selector & Profit Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs text-[#4F4B45]">
                  Bir işyeri seç (09:00–17:00 mesaisi):
                </p>

                <div
                  role="group"
                  aria-label="Kâr ölçümü modu"
                  className="inline-flex border border-[#C9C2B5] bg-[#EAE5DB]"
                >
                  <button
                    type="button"
                    data-testid="hero-mode-gross"
                    aria-pressed={profitMode === 'gross'}
                    onClick={() => setProfitMode('gross')}
                    className={`px-2.5 py-1 text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${
                      profitMode === 'gross'
                        ? 'bg-[#181715] text-[#F3EFE7]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    İlk Kâr (FAVÖK)
                  </button>
                  <button
                    type="button"
                    data-testid="hero-mode-net"
                    aria-pressed={profitMode === 'net'}
                    onClick={() => setProfitMode('net')}
                    className={`px-2.5 py-1 text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${
                      profitMode === 'net'
                        ? 'bg-[#9E2A2B] text-[#F3EFE7]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    Son Kâr (Net)
                  </button>
                </div>
              </div>

              <div
                role="group"
                aria-label="Örnek şirket veya sektör seçimi"
                className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3.5"
              >
                {HERO_WORKDAY_PRESETS.map((preset) => {
                  const isActive = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedId(preset.id)}
                      className={`px-2.5 py-1.5 text-left text-xs font-medium border transition-colors whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-[#181715] border-[#181715] text-[#F3EFE7]'
                          : 'bg-[#F5F2EB] border-[#D4CEC2] text-[#181715] hover:border-[#181715]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {profitMode === 'net' && !hasNetRatio && (
                <div className="mb-3 px-3 py-2 bg-[#EAE5DB] border border-[#C9C2B5] text-[11px] text-[#3F3C37] leading-snug">
                  <strong>Not:</strong>{' '}
                  {activePreset.netRatioNote ??
                    'Bu iş kolunda devlet kurumu yalnızca ilk kâr (vergi öncesi) verisini yayınlar.'}
                </div>
              )}

              {/* Calm Matte Charcoal Clock Callout (NO garish bright red box!) */}
              <div className="bg-[#1B1A18] text-[#F3EFE7] p-3.5 mb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border border-[#302D2A]">
                <div>
                  <p className="text-[11px] font-mono text-[#C4BEB3] whitespace-nowrap">
                    {effectiveNetMode
                      ? 'Vergi ve faiz çıktıktan sonra bile'
                      : 'Kendi maaşını çıkardığın saat'}
                  </p>
                  <p
                    data-testid="hero-boss-clock"
                    className="font-poster text-3xl sm:text-4xl font-bold leading-none mt-1 tabular-nums whitespace-nowrap text-[#F3EFE7]"
                  >
                    SAAT {split.bossStartTime}
                  </p>
                </div>
                <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#383430] pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[11px] font-mono text-[#C4BEB3] whitespace-nowrap">
                    35 yıllık çalışma ömründe
                  </p>
                  <p className="font-poster text-2xl sm:text-3xl font-bold leading-none mt-1 tabular-nums whitespace-nowrap text-[#D47A72]">
                    {formatTrNumber(lifetime.stolenYears, 1)} YIL ŞİRKETE
                  </p>
                </div>
              </div>

              {/* Exact Breakpoint-Aligned Timeline Bar */}
              <div className="mb-3.5">
                <div className="relative h-7 mb-0.5">
                  <span
                    data-testid="hero-timeline-breakpoint"
                    style={{ left: `${clampedMarkerLeft}%` }}
                    className="absolute bottom-2.5 -translate-x-1/2 text-xs font-mono font-semibold text-[#9E2A2B] whitespace-nowrap tabular-nums"
                  >
                    {split.bossStartTime} · Şirket kârına geçtin
                  </span>
                  <span
                    aria-hidden="true"
                    style={{ left: `${split.laborSharePct}%` }}
                    className="absolute bottom-0 w-0.5 h-2 bg-[#9E2A2B] -translate-x-1/2"
                  />
                </div>

                <div
                  className="w-full h-10 flex overflow-hidden border border-[#181715]"
                  role="img"
                  aria-label={`${activePreset.label}: Kendi maaşın için ${split.selfHoursFormatted} (%${formatTrNumber(split.laborSharePct, 1)}), şirket kârı için ${split.bossHoursFormatted} (%${formatTrNumber(split.capitalSharePct, 1)})`}
                >
                  <div
                    className="h-full bg-[#181715] text-[#F3EFE7] flex items-center justify-center px-2 text-xs font-mono font-semibold tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${split.laborSharePct}%` }}
                  >
                    <span className="truncate">Sen: %{formatTrNumber(split.laborSharePct, 1)}</span>
                  </div>
                  <div
                    className="h-full bg-[#9E2A2B] text-[#F3EFE7] flex items-center justify-center px-2 text-xs font-mono font-semibold tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${split.capitalSharePct}%` }}
                  >
                    <span className="truncate">
                      Şirket: %{formatTrNumber(split.capitalSharePct, 1)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#6E6962] mt-1 tabular-nums">
                  <span className="whitespace-nowrap">09:00 · İşe giriş</span>
                  <span className="whitespace-nowrap">17:00 · İşten çıkış</span>
                </div>
              </div>

              {/* Exact Minute Breakdown */}
              <div className="grid grid-cols-2 gap-4 py-2.5 border-y border-[#D4CEC2] mb-2.5">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-[#4F4B45] font-medium">Kendi maaşın için</p>
                    <button
                      type="button"
                      aria-expanded={showGrossCostNote}
                      aria-label="Maaş ve sigorta (brüt işveren maliyeti) açıklaması"
                      onClick={() => setShowGrossCostNote((prev) => !prev)}
                      className="text-[#6E6962] hover:text-[#9E2A2B] transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-[#181715] tabular-nums">
                    {split.selfHoursFormatted}
                  </p>
                  <p className="text-[11px] text-[#6E6962] font-mono tabular-nums">
                    09:00 – {split.bossStartTime} (Maaş + Sigorta)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#9E2A2B] font-semibold">
                    {effectiveNetMode ? 'Vergi sonrası net kâr için' : 'Şirketin ilk kârı için'}
                  </p>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-[#9E2A2B] tabular-nums">
                    {split.bossHoursFormatted}
                  </p>
                  <p className="text-[11px] text-[#6E6962] font-mono tabular-nums">
                    Her 1 {unitSymbol} maaşa → {formatTrNumber(split.surplusPerUnitWage, 2)} {unitSymbol} kâr
                  </p>
                </div>
              </div>

              {showGrossCostNote && (
                <div className="mb-2.5 p-2.5 bg-[#EAE5DB] border border-[#C9C2B5] text-[11px] text-[#3F3C37] leading-relaxed">
                  <strong>Maaş + Sigorta nedir?</strong> İşverenin bir çalışan için ödediği toplam
                  brüt maliyettir (SGK primi ve gelir vergisi dâhil). Eline geçen net maaş bunun da
                  altındadır; yani kendi net maaşını çıkarma saatin aslında daha da erkendir.
                </div>
              )}
            </div>

            <div>
              <p className="text-xs leading-relaxed text-[#3F3C37] mb-1.5">
                {effectiveNetMode && activePreset.netRatioNote
                  ? activePreset.netRatioNote
                  : activePreset.summaryFact}
              </p>
              <p className="text-[11px] font-mono text-[#6E6962]">
                Kaynak:{' '}
                <a
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-[#181715] hover:text-[#9E2A2B] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{activePreset.source}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
