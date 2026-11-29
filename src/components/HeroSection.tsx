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

const PROOF_METRICS = [
  {
    figure: '2 Katı',
    subject: 'Zara’da Patron İşçiden 2 Kat Fazla Alıyor',
    detail:
      '162 bin çalışana ödenen her 1 € maaşa karşılık patronun kasasına 1,91 € ham kâr giriyor. Vergi sonrası net kâr bile tüm maaşlardan büyük.',
  },
  {
    figure: '100 TL’de 85 TL',
    subject: 'Kârı İşçi Değil Bankalar Yuttu',
    detail:
      'Türkiye’nin en büyük 500 fabrikasında kazanılan her 100 TL iş kârının 85 TL’si işçiye zam diye değil, bankalara faiz diye ödendi.',
  },
  {
    figure: '1000’de 2 Dev',
    subject: 'Pastanın Yarısını Tek Başına Alıyor',
    detail:
      'Avrupa’da her 1.000 işyerinden 998’i küçük esnaf/KOBİ. Ama geri kalan sadece 2 dev şirket, tüm ekonomideki paranın neredeyse yarısını (%49,1) topluyor.',
  },
  {
    figure: '17 Dev Şirket',
    subject: 'İşçiye Ne Ödediğini Saklıyor',
    detail:
      'Koç, Arçelik, Erdemir, Nestlé ve H&M milyarlarca kârını gururla açıklıyor ama “işçiye toplam kaç para verdik” satırını raporda gizliyor.',
  },
];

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
      className="scroll-mt-16 bg-[#0F0D0C] text-[#F4EFE6] border-b-2 border-[#CC1414] relative overflow-hidden"
    >
      {/* Subtle geometric constructivist poster wedge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.09]"
      >
        <polygon points="940,0 1440,0 1440,600 720,600" fill="#CC1414" />
        <line x1="0" y1="540" x2="1440" y2="60" stroke="#F4EFE6" strokeWidth="1" />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 pt-4 pb-8 lg:pt-6 lg:pb-10">
        {/* Plain masthead line */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 border-b border-[#3A3430] text-xs text-[#C8C0B4] font-mono">
          <span>2025 Resmi Devlet ve Şirket Kayıtları · TÜİK, Eurostat, KAP ve Şirket Raporları</span>
          <span>Tahmin Yok · Uydurma Yok · Doğrulanabilir Birincil Kaynaklar</span>
        </div>

        {/* 2-Column Stark Agitprop Poster Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono tracking-wider text-[#F87171] font-semibold mb-2">
                SABAH 09:00’DA İŞE GİTTİN · PEKİ KİMİN HAYATINI YAŞIYORSUN?
              </p>
              <h1 className="font-poster text-[clamp(2.6rem,5.1vw,4.55rem)] leading-[0.94] font-bold tracking-tight text-[#F4EFE6] mb-3.5">
                Ömrünün yarısı <span className="text-[#EF4444]">senin değil.</span>
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#DCD5C9] max-w-[54ch] mb-4">
                Sabah işe giderken “ekmek parası” diyorsun. Oysa devletin ve şirketlerin 2025
                resmi kayıtları, kendi maaşını daha öğle yemeğine bile oturmadan çıkardığını
                gösteriyor. Günün geri kalanında harcadığın şey emeğin değil, bir daha geri
                gelmeyecek ömründür.
              </p>

              {/* Live Real-Math Per-Second Surplus Counter */}
              <div className="bg-[#1A1614] border border-[#3A3430] p-3.5 sm:p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono text-[#C8C0B4]">
                    Sen bu yazıyı okurken ({elapsedSeconds} saniyede)
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-[#A89F93] tabular-nums">
                      Her 1 sn: +{formatTrNumber(TR_GOS_PER_SECOND_TL)} TL
                    </span>
                    <button
                      type="button"
                      data-testid="hero-formula-toggle"
                      aria-expanded={showFormula}
                      aria-controls="hero-formula-disclosure"
                      onClick={() => setShowFormula((prev) => !prev)}
                      title="Bu sayı nasıl hesaplanıyor?"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[#F87171] hover:text-[#F4EFE6] underline underline-offset-2 transition-colors whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Formül</span>
                    </button>
                  </div>
                </div>

                <p
                  data-testid="live-surplus-counter"
                  className="font-mono text-2xl sm:text-3xl font-bold text-[#EF4444] tabular-nums tracking-tight"
                >
                  +{formatTrNumber(liveSurplusTl)} TL
                </p>

                <p className="text-xs text-[#C8C0B4] mt-1 leading-relaxed">
                  Türkiye’de 20,1 milyon çalışanın ürettiği paradan, maaşlar ödendikten sonra
                  patronların kasasına yazılan ham kâr (sadece fabrikalarda her saniye{' '}
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    {formatTrNumber(TR_MFG_PER_SECOND_TL)} TL
                  </span>
                  ).
                </p>

                {showFormula && (
                  <div
                    id="hero-formula-disclosure"
                    data-testid="hero-formula-box"
                    className="mt-2.5 pt-2.5 border-t border-[#3A3430] text-[11px] font-mono text-[#DCD5C9] space-y-1"
                  >
                    <p className="text-[#F87171] font-semibold">Doğrulanabilir Hesaplama:</p>
                    <p className="tabular-nums">
                      TÜİK 2025 Yıllık Brüt İşletme Artığı (10.843.450.000.000 TL) ÷ 31.536.000 sn
                      (365 gün) = <strong className="text-[#F4EFE6]">343.844 TL / saniye</strong>
                    </p>
                    <p className="text-[#A89F93]">
                      Not: Brüt İşletme Artığı (FAVÖK dengi) içinde vergi, banka faizi ve makine
                      amortismanı da bulunur.{' '}
                      <a
                        href={getSourceUrl('tuik', 'TR')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F4EFE6] underline underline-offset-2 hover:text-[#F87171] inline-flex items-center gap-0.5"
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
                href="#basit-ozet"
                data-testid="hero-cta-primary"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#CC1414] text-[#F4EFE6] hover:bg-[#A00F0F] transition-colors whitespace-nowrap"
              >
                30 Saniyede Nasıl Çalışıyor?
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#hesaplayici"
                data-testid="hero-cta-secondary"
                onClick={() => onSelectPresetForCalculator(activePreset.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#F4EFE6] border border-[#F4EFE6] hover:bg-[#F4EFE6] hover:text-[#0F0D0C] transition-colors whitespace-nowrap"
              >
                Kendi Ömür Faturanı Çıkar
              </a>
            </div>
          </div>

          {/* Right Dominant Visual Anchor: Stark Paper-and-Red Agitprop Clock Poster */}
          <div className="lg:col-span-6 bg-[#F4EFE6] text-[#0F0D0C] p-4 sm:p-5 flex flex-col justify-between border-2 border-[#CC1414] min-w-0">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-3 pb-2.5 mb-3 border-b-2 border-[#0F0D0C]">
                <h2 className="font-poster text-xl sm:text-2xl font-bold text-[#0F0D0C]">
                  SAAT KAÇTA PATRONA ÇALIŞMAYA BAŞLIYORSUN?
                </h2>
                <span className="font-mono text-xs font-bold text-[#CC1414] tabular-nums shrink-0 whitespace-nowrap">
                  100 {unitSymbol} → {workerPer100} {unitSymbol} Sen · {bossPer100} {unitSymbol} Patron
                </span>
              </div>

              {/* Preset selector buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs text-[#4D4842]">
                  Bir işyeri seç (09:00–17:00 mesaisi):
                </p>

                {/* Profit Mode Switcher: FAVÖK vs Net Kâr */}
                <div
                  role="group"
                  aria-label="Kâr ölçümü modu"
                  className="inline-flex border border-[#0F0D0C] bg-[#E9E2D4]"
                >
                  <button
                    type="button"
                    data-testid="hero-mode-gross"
                    aria-pressed={profitMode === 'gross'}
                    onClick={() => setProfitMode('gross')}
                    className={`px-2.5 py-1 text-[11px] font-mono font-bold transition-colors whitespace-nowrap ${
                      profitMode === 'gross'
                        ? 'bg-[#0F0D0C] text-[#F4EFE6]'
                        : 'text-[#0F0D0C] hover:bg-[#DDD4C3]'
                    }`}
                  >
                    Ham Kâr (FAVÖK)
                  </button>
                  <button
                    type="button"
                    data-testid="hero-mode-net"
                    aria-pressed={profitMode === 'net'}
                    onClick={() => setProfitMode('net')}
                    className={`px-2.5 py-1 text-[11px] font-mono font-bold transition-colors whitespace-nowrap ${
                      profitMode === 'net'
                        ? 'bg-[#CC1414] text-[#F4EFE6]'
                        : 'text-[#0F0D0C] hover:bg-[#DDD4C3]'
                    }`}
                  >
                    Temiz Kâr (Net)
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
                      className={`px-2.5 py-1.5 text-left text-xs font-semibold border transition-colors whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-[#0F0D0C] border-[#0F0D0C] text-[#F4EFE6]'
                          : 'bg-[#E9E2D4] border-[#C9C0B0] text-[#0F0D0C] hover:border-[#0F0D0C]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Missing Net Ratio graceful notice when Net mode selected on macro sector */}
              {profitMode === 'net' && !hasNetRatio && (
                <div className="mb-3 px-3 py-2 bg-[#E9E2D4] border border-[#0F0D0C] text-[11px] text-[#262320] leading-snug">
                  <strong>Not:</strong> {activePreset.netRatioNote ?? 'Bu makro sektörde sadece Ham Kâr açıklanır; aşağıda Ham Kâr gösteriliyor.'}
                </div>
              )}

              {/* Stark Confrontation Clock Stamp */}
              <div className="bg-[#CC1414] text-[#F4EFE6] p-3.5 mb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <p className="text-[11px] font-mono tracking-wide text-[#FEE2E2] whitespace-nowrap">
                    {effectiveNetMode
                      ? 'VERGİ SONRASI NET KÂRA GÖRE BİLE'
                      : 'KENDİ MAAŞINI ÇIKARDIĞIN AN'}
                  </p>
                  <p
                    data-testid="hero-boss-clock"
                    className="font-poster text-3xl sm:text-4xl font-bold leading-none mt-1 tabular-nums whitespace-nowrap"
                  >
                    SAAT {split.bossStartTime}
                  </p>
                </div>
                <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#F4EFE6]/30 pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[11px] font-mono text-[#FEE2E2] whitespace-nowrap">
                    35 YIL ÇALIŞIRSAN
                  </p>
                  <p className="font-poster text-2xl sm:text-3xl font-bold leading-none mt-1 tabular-nums whitespace-nowrap">
                    {formatTrNumber(lifetime.stolenYears, 1)} YIL PATRONA
                  </p>
                </div>
              </div>

              {/* Main Visual Timeline Clock Bar with Exact Breakpoint Alignment */}
              <div className="mb-3.5">
                {/* Breakpoint callout anchored above the exact split seam */}
                <div className="relative h-7 mb-0.5">
                  <span
                    data-testid="hero-timeline-breakpoint"
                    style={{ left: `${clampedMarkerLeft}%` }}
                    className="absolute bottom-2.5 -translate-x-1/2 text-xs font-mono font-bold text-[#CC1414] whitespace-nowrap tabular-nums"
                  >
                    {split.bossStartTime} · Patrona Başladın
                  </span>
                  <span
                    aria-hidden="true"
                    style={{ left: `${split.laborSharePct}%` }}
                    className="absolute bottom-0 w-0.5 h-2 bg-[#CC1414] -translate-x-1/2"
                  />
                </div>

                <div
                  className="w-full h-11 flex overflow-hidden border-2 border-[#0F0D0C]"
                  role="img"
                  aria-label={`${activePreset.label}: Kendi maaşın için ${split.selfHoursFormatted} (%${formatTrNumber(split.laborSharePct, 1)}), patronun kasası için ${split.bossHoursFormatted} (%${formatTrNumber(split.capitalSharePct, 1)})`}
                >
                  <div
                    className="h-full bg-[#0F0D0C] text-[#F4EFE6] flex items-center justify-center px-2 text-xs font-mono font-semibold tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${split.laborSharePct}%` }}
                  >
                    <span className="truncate">Sen: %{formatTrNumber(split.laborSharePct, 1)}</span>
                  </div>
                  <div
                    className="h-full bg-[#CC1414] text-[#F4EFE6] flex items-center justify-center px-2 text-xs font-mono font-bold tabular-nums transition-all duration-200 overflow-hidden"
                    style={{ width: `${split.capitalSharePct}%` }}
                  >
                    <span className="truncate">
                      Patron: %{formatTrNumber(split.capitalSharePct, 1)}
                    </span>
                  </div>
                </div>

                {/* Flush-left 09:00 and Flush-right 17:00 */}
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#4D4842] mt-1 tabular-nums">
                  <span className="whitespace-nowrap">09:00 · Giriş</span>
                  <span className="whitespace-nowrap">17:00 · Çıkış</span>
                </div>
              </div>

              {/* Exact Minute Breakdown */}
              <div className="grid grid-cols-2 gap-4 py-2.5 border-y border-[#C9C0B0] mb-3">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-[#4D4842] font-medium">Kendi maaşın için</p>
                    <button
                      type="button"
                      aria-expanded={showGrossCostNote}
                      aria-label="Maaş ve sigorta (brüt işveren maliyeti) açıklaması"
                      onClick={() => setShowGrossCostNote((prev) => !prev)}
                      className="text-[#4D4842] hover:text-[#CC1414] transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-[#0F0D0C] tabular-nums">
                    {split.selfHoursFormatted}
                  </p>
                  <p className="text-[11px] text-[#4D4842] font-mono tabular-nums">
                    09:00 – {split.bossStartTime} (Maaş + Sigorta)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#CC1414] font-semibold">
                    {effectiveNetMode ? 'Patronun Net Kârı için' : 'Patronun Ham Kârı için'}
                  </p>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-[#CC1414] tabular-nums">
                    {split.bossHoursFormatted}
                  </p>
                  <p className="text-[11px] text-[#4D4842] font-mono tabular-nums">
                    1 {unitSymbol} maaşa → {formatTrNumber(split.surplusPerUnitWage, 2)} {unitSymbol}
                  </p>
                </div>
              </div>

              {showGrossCostNote && (
                <div className="mb-3 p-2.5 bg-[#E9E2D4] border border-[#0F0D0C] text-[11px] text-[#262320] leading-relaxed">
                  <strong>Maaş + Sigorta (İşveren Maliyeti) nedir?</strong> Bu tutar işverenin
                  ödediği toplam brüt maliyettir (SGK primi ve gelir vergisi dâhil). Çalışanın eline
                  geçen net maaş kesintiler sonrası bunun da altındadır; yani kendi net maaşını
                  çıkarma saatin aslında daha da erkendir.
                </div>
              )}
            </div>

            <div>
              <p className="text-xs leading-relaxed text-[#262320] mb-1.5">
                {effectiveNetMode && activePreset.netRatioNote
                  ? activePreset.netRatioNote
                  : activePreset.summaryFact}
              </p>
              <p className="text-[11px] font-mono text-[#5C564F]">
                Kaynak:{' '}
                <a
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-[#0F0D0C] hover:text-[#CC1414] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{activePreset.source}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip below hero split */}
        <div className="mt-7 pt-6 border-t border-[#3A3430] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROOF_METRICS.map((item, idx) => (
            <div
              key={item.subject}
              className={`${idx > 0 ? 'lg:border-l lg:border-[#3A3430] lg:pl-5' : ''}`}
            >
              <p className="font-poster text-3xl sm:text-4xl font-bold text-[#EF4444] tabular-nums tracking-tight mb-1">
                {item.figure}
              </p>
              <p className="text-sm font-semibold text-[#F4EFE6] mb-1">{item.subject}</p>
              <p className="text-xs leading-relaxed text-[#C8C0B4]">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
