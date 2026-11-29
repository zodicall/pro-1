import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, HelpCircle, RotateCcw } from 'lucide-react';
import { HERO_WORKDAY_PRESETS, MACRO_SECTORS, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import {
  downloadSharePosterPng,
  getTurkishClockAblative,
  type PosterFormat,
} from '../lib/posterCanvas';
import {
  calculateLifetimeTheft,
  calculateWorkdaySplit,
  formatTrNumber,
} from '../lib/surplusMath';

interface WorkdayCalculatorProps {
  selectedBenchmarkId: string;
  onChangeBenchmarkId: (id: string) => void;
}

interface BenchmarkOption {
  id: string;
  label: string;
  region: RegionCode;
  group:
    | '2025 Dev Şirketleri'
    | 'Türkiye İş Kolları (TÜİK 2025)'
    | 'Avrupa İş Kolları (Eurostat)';
  ratio: number;
  netRatio: number | null;
  netRatioNote?: string;
  avgCostEur: number | null;
  avgCostTlK?: number | null;
  source: string;
  note: string;
  isUpperBound?: boolean;
}

function makePlainShareLabel(ratio: number, isUpperBound?: boolean): string {
  const workerPct = Math.round((ratio / (ratio + 1)) * 100);
  const bossPct = 100 - workerPct;
  const prefixW = isUpperBound ? 'en fazla ' : '';
  const prefixB = isUpperBound ? 'en az ' : '';
  return `İşçi Payı: ${prefixW}%${workerPct} · Kâr Payı: ${prefixB}%${bossPct}`;
}

const BENCHMARK_OPTIONS: BenchmarkOption[] = [
  ...HERO_WORKDAY_PRESETS.filter((p) => p.category === 'company').map((p) => ({
    id: p.id,
    label: p.label,
    region: p.region,
    group: '2025 Dev Şirketleri' as const,
    ratio: p.payrollToSurplusRatio,
    netRatio: p.netRatio ?? null,
    netRatioNote: p.netRatioNote,
    avgCostEur: p.avgAnnualCostEur,
    avgCostTlK: p.avgAnnualCostTlK,
    source: p.source,
    note: p.summaryFact,
  })),
  {
    id: 'bmw',
    label: 'BMW (Almanya)',
    region: 'EU',
    group: '2025 Dev Şirketleri',
    ratio: 0.83,
    netRatio: 2.1,
    netRatioNote:
      'BMW’de vergi ve finansman çıktıktan sonraki 7,45 Mr € Temiz Net Kâr, 15,63 Mr € maaş toplamının %47,7’sine denk gelir.',
    avgCostEur: 101411,
    source: 'BMW 2025 Resmi Mali Tabloları',
    note: 'İşçi başına yılda 101.411 € gibi çok yüksek bir maliyet ödemesine rağmen şirket 18,88 milyar € ham kâr (FAVÖK) çıkardı: üretilen değerin %55’i şirkete kaldı.',
  },
  {
    id: 'ulker',
    label: 'Ülker Bisküvi (Türkiye)',
    region: 'TR',
    group: '2025 Dev Şirketleri',
    ratio: 0.71,
    netRatio: 2.6,
    netRatioNote:
      'Ülker’de yüksek finansman gideri ve vergiler çıktıktan sonra bile 5,20 Mr TL Temiz Net Kâr kalıyor (13,52 Mr TL maaş toplamına karşılık).',
    avgCostEur: 29401,
    avgCostTlK: 1314.7,
    source: 'Ülker 2025 Resmi KAP Tabloları',
    note: '10.285 çalışana toplam 13,52 milyar TL maaş+sigorta ödenirken şirket 19,18 milyar TL ham kâr (FAVÖK) elde etti.',
  },
  {
    id: 'vw',
    label: 'Volkswagen (Almanya)',
    region: 'EU',
    group: '2025 Dev Şirketleri',
    ratio: 1.06,
    netRatio: 7.11,
    netRatioNote:
      'Volkswagen’de yeniden yapılanma ve ceza kalemleri sonrası Net Kâr 6,90 Mr €’ya geriledi (49,08 Mr € maaşa karşılık); Ham Kâr (46,34 Mr €) ise maaşlara hâlâ başa baş.',
    avgCostEur: 81400,
    source: 'Volkswagen 2025 Resmi Yıllık Raporu',
    note: '49,08 milyar € maaş toplamına karşılık 46,34 milyar € ham kâr (FAVÖK) üretildi.',
  },
  ...MACRO_SECTORS.filter((s) => s.region === 'TR').map((s) => ({
    id: s.id,
    label: s.shortName,
    region: s.region,
    group: 'Türkiye İş Kolları (TÜİK 2025)' as const,
    ratio: s.payrollToGos,
    netRatio: s.id === 'tr-c' ? 4.14 : null,
    netRatioNote:
      s.id === 'tr-c'
        ? 'TCMB-TÜİK 2025 Sektör Bilançolarına göre imalatta faiz ve vergiler çıktıktan sonraki 872 Mr TL Net Kâr, 3,61 Trilyon TL maaşın %24,2’sine denk geliyor.'
        : 'TÜİK bu alt sektör için yalnızca Brüt İşletme Artığı (Ham Kâr) yayınlar; vergi sonrası Net Kâr verisi 2025 Dev Şirketleri ve Türkiye İmalat Sanayii seçimlerinde mevcuttur.',
    avgCostEur: s.avgCostEur,
    avgCostTlK: s.avgCostTl,
    source: s.source,
    note: s.propagandaNote,
    isUpperBound: s.isUpperBound,
  })),
  ...MACRO_SECTORS.filter((s) => s.region === 'EU').map((s) => ({
    id: s.id,
    label: s.shortName,
    region: s.region,
    group: 'Avrupa İş Kolları (Eurostat)' as const,
    ratio: s.payrollToGos,
    netRatio: null,
    netRatioNote:
      'Eurostat SBS sektör tabloları yalnızca Brüt İşletme Artığı (Ham Kâr) yayınlar; vergi sonrası Net Kâr kıyaslaması için yukarıdaki 2025 Dev Şirketlerinden birini seçebilirsin.',
    avgCostEur: s.avgCostEur,
    source: s.source,
    note: s.propagandaNote,
    isUpperBound: s.isUpperBound,
  })),
];

export function WorkdayCalculator({
  selectedBenchmarkId,
  onChangeBenchmarkId,
}: WorkdayCalculatorProps) {
  const [shiftHours, setShiftHours] = useState<number>(9);
  const [careerYears, setCareerYears] = useState<number>(35);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [monthlyGrossTl, setMonthlyGrossTl] = useState<string>('45000');
  const [profitMode, setProfitMode] = useState<'gross' | 'net'>('gross');
  const [showCostInfo, setShowCostInfo] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [downloadedFormat, setDownloadedFormat] = useState<PosterFormat | null>(null);

  const benchmark =
    BENCHMARK_OPTIONS.find((b) => b.id === selectedBenchmarkId) ??
    BENCHMARK_OPTIONS.find((b) => b.id === 'tr-c') ??
    BENCHMARK_OPTIONS[0];

  const hasNetRatio = benchmark.netRatio !== null;
  const effectiveNetMode = profitMode === 'net' && hasNetRatio;
  const activeRatio = effectiveNetMode ? benchmark.netRatio! : benchmark.ratio;
  const activeProfitModeLabel = effectiveNetMode ? 'Temiz Kâr (Net Kâr)' : 'Ham Kâr (FAVÖK)';
  const unitSymbol = benchmark.region === 'EU' ? '€' : 'TL';

  const parsedMonthly = Number(monthlyGrossTl.replace(/[^\d.]/g, ''));
  const annualWageTl =
    Number.isFinite(parsedMonthly) && parsedMonthly > 0 ? parsedMonthly * 12 : null;

  const result = calculateWorkdaySplit({
    payrollToSurplusRatio: activeRatio,
    shiftHours,
    startTime,
    annualWageInput: annualWageTl,
  });

  const lifetime = calculateLifetimeTheft({
    payrollToSurplusRatio: activeRatio,
    shiftHours,
    careerYears,
  });

  const handleCopySummary = async () => {
    const summaryText = [
      `ARTI DEĞER — ÖMÜR FATURAM (${benchmark.label} · ${activeProfitModeLabel})`,
      `Günde ${shiftHours} saat çalışınca (${startTime} başlangıç):`,
      `• Saat ${result.bossStartTime} olunca kendi maaşımı çıkarıp patrona çalışmaya başlıyorum.`,
      `• Her gün ${result.bossHoursFormatted} (%${formatTrNumber(result.capitalSharePct, 1)}) şirketin kârı için çalışıyorum.`,
      `• ${careerYears} yıllık çalışma hayatımın ${formatTrNumber(lifetime.stolenYears, 1)} TAM YILI kâra gidiyor.`,
      `• Bu kâr payının sadece yarısı bana izin olarak verilse, aynı maaşla haftada ${formatTrNumber(result.shorterWeekDaysIfHalfSurplusReturned, 1)} gün çalışmak yeterdi.`,
      `Kaynak: ${benchmark.source}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownloadPoster = (format: PosterFormat) => {
    downloadSharePosterPng({
      format,
      benchmarkLabel: benchmark.label,
      profitModeLabel: activeProfitModeLabel,
      bossStartTime: result.bossStartTime,
      shiftHours,
      careerYears,
      stolenYears: lifetime.stolenYears,
      selfYearBlocks: lifetime.selfYearBlocks,
      stolenYearBlocks: lifetime.stolenYearBlocks,
      laborSharePct: result.laborSharePct,
      capitalSharePct: result.capitalSharePct,
      shorterWeekDays: result.shorterWeekDaysIfHalfSurplusReturned,
      source: benchmark.source,
    });
    setDownloadedFormat(format);
    window.setTimeout(() => setDownloadedFormat(null), 2600);
  };

  const handleReset = () => {
    onChangeBenchmarkId('tr-c');
    setShiftHours(9);
    setCareerYears(35);
    setStartTime('09:00');
    setMonthlyGrossTl('45000');
    setProfitMode('gross');
  };

  return (
    <section
      id="hesaplayici"
      className="scroll-mt-16 py-14 lg:py-20 border-b-2 border-[#0F0D0C] bg-[#E9E2D4]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
            02 · ÖMÜR FATURASI HESAPLAYICISI
          </p>
          <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98] mb-3">
            Bir ömürde patrona kaç yılını bedavaya veriyorsun?
          </h2>
          <p className="text-base text-[#3E3A35] leading-relaxed">
            Günde birkaç saat gözüne küçük görünebilir. Bunu 35 yıllık bir çalışma ömrüne
            çarptığında aşağıda göreceğin <strong>her kırmızı kutu</strong>, bir daha asla geri
            alamayacağın <strong>tam 1 yılın</strong> demek. İstersen{' '}
            <strong>Temiz Kâr (Net Kâr)</strong> moduna geçip vergi sonrası tabloyu da test et.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 bg-[#F4EFE6] border-2 border-[#0F0D0C] p-6">
            <div className="flex items-center justify-between pb-4 mb-5 border-b-2 border-[#0F0D0C]">
              <h3 className="font-poster text-xl font-bold text-[#0F0D0C]">
                KENDİ BİLGİLERİNİ SEÇ
              </h3>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4D4842] hover:text-[#CC1414] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Sıfırla
              </button>
            </div>

            <div className="space-y-5">
              {/* Benchmark select */}
              <div>
                <label
                  htmlFor="calc-benchmark"
                  className="block text-xs font-bold text-[#0F0D0C] mb-1.5"
                >
                  Hangi İş Kolunda veya Şirkette Çalışıyorsun?
                </label>
                <select
                  id="calc-benchmark"
                  value={benchmark.id}
                  onChange={(e) => onChangeBenchmarkId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#F4EFE6] border-2 border-[#0F0D0C] text-[#0F0D0C] font-medium focus:outline-none focus:ring-2 focus:ring-[#CC1414]"
                >
                  {(
                    [
                      '2025 Dev Şirketleri',
                      'Türkiye İş Kolları (TÜİK 2025)',
                      'Avrupa İş Kolları (Eurostat)',
                    ] as const
                  ).map((groupName) => (
                    <optgroup key={groupName} label={groupName}>
                      {BENCHMARK_OPTIONS.filter((o) => o.group === groupName).map((option) => {
                        const bossPct = Math.round((1 / (option.ratio + 1)) * 100);
                        return (
                          <option key={option.id} value={option.id}>
                            {option.label} (Ham Kâr %{bossPct})
                          </option>
                        );
                      })}
                    </optgroup>
                  ))}
                </select>
                <p className="mt-1.5 text-xs font-mono font-semibold text-[#CC1414]">
                  {makePlainShareLabel(activeRatio, !effectiveNetMode && benchmark.isUpperBound)}
                </p>
              </div>

              {/* Profit Mode Toggle: Ham Kâr (FAVÖK) vs Temiz Kâr (Net Kâr) */}
              <div>
                <span className="block text-xs font-bold text-[#0F0D0C] mb-1.5">
                  Hesaplama Modu (Finans İtirazlarına Karşı Çift Kontrol)
                </span>
                <div
                  role="group"
                  aria-label="Hesaplayıcı kâr modu"
                  className="grid grid-cols-2 border-2 border-[#0F0D0C] bg-[#E9E2D4]"
                >
                  <button
                    type="button"
                    data-testid="calc-mode-gross"
                    aria-pressed={profitMode === 'gross'}
                    onClick={() => setProfitMode('gross')}
                    className={`px-3 py-2 text-xs font-mono font-bold transition-colors whitespace-nowrap ${
                      profitMode === 'gross'
                        ? 'bg-[#0F0D0C] text-[#F4EFE6]'
                        : 'text-[#0F0D0C] hover:bg-[#DDD4C3]'
                    }`}
                  >
                    Ham Kâr (FAVÖK)
                  </button>
                  <button
                    type="button"
                    data-testid="calc-mode-net"
                    aria-pressed={profitMode === 'net'}
                    onClick={() => setProfitMode('net')}
                    className={`px-3 py-2 text-xs font-mono font-bold transition-colors whitespace-nowrap ${
                      profitMode === 'net'
                        ? 'bg-[#CC1414] text-[#F4EFE6]'
                        : 'text-[#0F0D0C] hover:bg-[#DDD4C3]'
                    }`}
                  >
                    Temiz Kâr (Net Kâr)
                  </button>
                </div>
                {profitMode === 'net' && !hasNetRatio && (
                  <p className="mt-1.5 text-[11px] text-[#4D4842] bg-[#E9E2D4] border border-[#0F0D0C] p-2 leading-snug">
                    {benchmark.netRatioNote}
                  </p>
                )}
                {effectiveNetMode && benchmark.netRatioNote && (
                  <p className="mt-1.5 text-[11px] text-[#262320] bg-[#E9E2D4] border border-[#CC1414] p-2 leading-snug">
                    <strong>Vergi ve faiz sonrası:</strong> {benchmark.netRatioNote}
                  </p>
                )}
              </div>

              {/* Shift hours slider */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="calc-hours" className="text-xs font-bold text-[#0F0D0C]">
                    Günde Kaç Saat Çalışıyorsun?
                  </label>
                  <span className="font-mono text-sm font-bold text-[#CC1414] tabular-nums">
                    {shiftHours} saat / gün
                  </span>
                </div>
                <input
                  id="calc-hours"
                  type="range"
                  min={4}
                  max={14}
                  step={0.5}
                  value={shiftHours}
                  onChange={(e) => setShiftHours(Number(e.target.value))}
                  className="w-full accent-[#CC1414]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#736C64] mt-1 tabular-nums">
                  <span>4 sa</span>
                  <span>8 sa</span>
                  <span>10 sa</span>
                  <span>14 sa</span>
                </div>
              </div>

              {/* Career years slider */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="calc-career-years" className="text-xs font-bold text-[#0F0D0C]">
                    Hayatın Boyunca Kaç Yıl Çalışacaksın?
                  </label>
                  <span className="font-mono text-sm font-bold text-[#0F0D0C] tabular-nums">
                    {careerYears} yıl
                  </span>
                </div>
                <input
                  id="calc-career-years"
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={careerYears}
                  onChange={(e) => setCareerYears(Number(e.target.value))}
                  className="w-full accent-[#0F0D0C]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#736C64] mt-1 tabular-nums">
                  <span>5 yıl</span>
                  <span>20 yıl</span>
                  <span>35 yıl</span>
                  <span>45 yıl</span>
                </div>
              </div>

              {/* Start time + optional monthly gross */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="calc-start-time"
                    className="block text-xs font-bold text-[#0F0D0C] mb-1.5"
                  >
                    Sabah Kaçta Başlıyorsun?
                  </label>
                  <input
                    id="calc-start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#F4EFE6] border border-[#0F0D0C] text-[#0F0D0C] tabular-nums"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <label htmlFor="calc-monthly-tl" className="text-xs font-bold text-[#0F0D0C]">
                      Aylık Maaş + Sigortan (TL)
                    </label>
                    <button
                      type="button"
                      aria-expanded={showCostInfo}
                      aria-label="Brüt işveren maliyeti açıklaması"
                      onClick={() => setShowCostInfo((prev) => !prev)}
                      className="text-[#4D4842] hover:text-[#CC1414] transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    id="calc-monthly-tl"
                    type="number"
                    min={0}
                    step={1000}
                    value={monthlyGrossTl}
                    onChange={(e) => setMonthlyGrossTl(e.target.value)}
                    placeholder="45000"
                    className="w-full px-3 py-2 text-sm font-mono bg-[#F4EFE6] border border-[#0F0D0C] text-[#0F0D0C] tabular-nums"
                  />
                  <p className="text-[11px] text-[#5C564F] mt-1">
                    Örn: 30 bin TL net maaş ≈ 45 bin TL işveren maliyeti
                  </p>
                </div>
              </div>

              {showCostInfo && (
                <div className="p-3 bg-[#E9E2D4] border border-[#0F0D0C] text-xs text-[#262320] leading-relaxed">
                  <strong>Neden brüt işveren maliyeti?</strong> Bilançolarda “personel gideri” SGK
                  primleri ve gelir vergisi dâhil yazılır. Çalışanın eline geçen net maaş bunun da
                  altındadır; yani gerçek net payın daha da düşüktür.
                </div>
              )}

              {/* Sector context */}
              <div className="pt-4 border-t border-[#C9C0B0] text-xs text-[#4D4842] leading-relaxed">
                <p className="font-bold text-[#0F0D0C] mb-1">Bu İş Kolundan Kısa Not</p>
                <p>{benchmark.note}</p>
                {benchmark.avgCostTlK ? (
                  <p className="mt-2 font-mono text-[#0F0D0C] tabular-nums">
                    Bu sektörde 1 işçinin aylık ortalama maliyeti (sigorta dâhil):{' '}
                    <strong>
                      {formatTrNumber(Math.round((benchmark.avgCostTlK * 1000) / 12))} TL/ay
                    </strong>
                  </p>
                ) : benchmark.avgCostEur !== null ? (
                  <p className="mt-2 font-mono text-[#0F0D0C] tabular-nums">
                    Bu sektörde 1 işçinin yıllık ortalama maliyeti:{' '}
                    <strong>{formatTrNumber(benchmark.avgCostEur)} € / yıl</strong>
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {/* Results Column: Stark Poster Receipt + Visual Lifetime Grid + Viral PNG Export */}
          <div className="lg:col-span-7 bg-[#0F0D0C] text-[#F4EFE6] border-2 border-[#0F0D0C] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 mb-5 border-b border-[#3A3430]">
              <div>
                <p className="text-xs font-mono text-[#F87171]">
                  SENİN ÖMÜR FATURAN · {activeProfitModeLabel.toUpperCase()}
                </p>
                <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F4EFE6]">
                  {benchmark.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F4EFE6] text-[#0F0D0C] hover:bg-[#CC1414] hover:text-[#F4EFE6] transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Metin Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Özeti Kopyala
                  </>
                )}
              </button>
            </div>

            {/* Psychological Lifetime Shock Callout */}
            <div className="mb-6">
              <p
                data-testid="boss-clock-headline"
                className="font-poster text-2xl sm:text-4xl font-bold leading-tight text-[#F4EFE6]"
              >
                {careerYears} yıllık çalışma hayatının{' '}
                <span data-testid="stolen-years-value" className="text-[#EF4444] tabular-nums">
                  {formatTrNumber(lifetime.stolenYears, 1)} TAM YILI
                </span>{' '}
                {effectiveNetMode ? 'vergi sonrası net kâra gidiyor.' : 'patronun kasasına gidiyor.'}
              </p>
              <p className="text-sm text-[#D6CFC3] mt-2 leading-relaxed">
                Her gün saat{' '}
                <strong
                  data-testid="calc-boss-time"
                  className="font-mono text-[#F4EFE6] tabular-nums"
                >
                  {result.bossStartTime}
                </strong>{' '}
                olduğunda kendi maaşını çoktan çıkardın. Yılda tam{' '}
                <strong className="font-mono text-[#FCA5A5] tabular-nums">
                  {formatTrNumber(lifetime.annualStolenHours)} saat
                </strong>{' '}
                (gece gündüz durmadan{' '}
                <strong className="font-mono text-[#FCA5A5] tabular-nums">
                  {formatTrNumber(lifetime.annualStolenFullDays, 1)} tam gün
                </strong>
                ) sadece şirket kârı için çalışıyorsun.
              </p>
            </div>

            {/* VISUAL LIFETIME WAFFLE MATRIX */}
            <div className="bg-[#1A1614] border border-[#3A3430] p-4 sm:p-5 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono">
                <span className="text-[#F4EFE6] font-semibold">
                  HER KUTU = ÖMRÜNDEN 1 TAM YIL ({careerYears} YIL)
                </span>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[#D6CFC3]">
                    <span className="w-3 h-3 bg-[#F4EFE6] inline-block" aria-hidden="true" />
                    Kendin İçin ({lifetime.selfYearBlocks} yıl)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#FCA5A5]">
                    <span className="w-3 h-3 bg-[#CC1414] inline-block" aria-hidden="true" />
                    Kâra Giden ({lifetime.stolenYearBlocks} yıl)
                  </span>
                </div>
              </div>

              <div
                data-testid="lifetime-waffle-grid"
                className="grid grid-cols-7 sm:grid-cols-10 gap-1.5"
                role="img"
                aria-label={`${careerYears} yıllık çalışma hayatında ${lifetime.selfYearBlocks} yıl kendi maaşın için, ${lifetime.stolenYearBlocks} yıl şirket kârı için`}
              >
                {Array.from({ length: lifetime.careerYears }).map((_, index) => {
                  const isSelfYear = index < lifetime.selfYearBlocks;
                  return (
                    <div
                      key={index}
                      className={`h-7 sm:h-8 flex items-center justify-center font-mono text-[10px] font-semibold tabular-nums transition-colors ${
                        isSelfYear
                          ? 'bg-[#F4EFE6] text-[#0F0D0C]'
                          : 'bg-[#CC1414] text-[#F4EFE6]'
                      }`}
                    >
                      {index + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Quantitative Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#3A3430] mb-5">
              <div>
                <p className="text-xs text-[#C8C0B4] mb-1">
                  Sen 1 {unitSymbol} alırken kâra kalan
                </p>
                <p className="font-mono text-2xl font-bold text-[#EF4444] tabular-nums">
                  {formatTrNumber(result.surplusPerUnitWage, 2)} {unitSymbol}
                </p>
                <p className="text-xs text-[#A89F93] mt-1">
                  {effectiveNetMode ? 'vergi ve faiz sonrası net kâr' : 'vergi öncesi ham kâr (FAVÖK)'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#C8C0B4] mb-1">Yılda şirkete bıraktığın kâr</p>
                <p className="font-mono text-2xl font-bold text-[#F4EFE6] tabular-nums">
                  {result.estimatedAnnualSurplusPerWorker
                    ? `${formatTrNumber(result.estimatedAnnualSurplusPerWorker)} TL`
                    : '—'}
                </p>
                <p className="text-xs text-[#A89F93] mt-1">
                  {annualWageTl
                    ? `Yıllık ${formatTrNumber(annualWageTl)} TL maliyet üzerinden`
                    : 'Sol tarafa aylık maliyetini yaz'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#C8C0B4] mb-1">Bu kârın yarısı sana izin olsa</p>
                <p
                  data-testid="shorter-week-result"
                  className="font-mono text-2xl font-bold text-[#F4EFE6] tabular-nums"
                >
                  Haftada {formatTrNumber(result.shorterWeekDaysIfHalfSurplusReturned, 1)} gün
                </p>
                <p className="text-xs text-[#A89F93] mt-1">
                  Aynı maaşla günde {formatTrNumber(result.shorterDayHoursIfHalfSurplusReturned, 1)}{' '}
                  saat çalışmak yeterdi!
                </p>
              </div>
            </div>

            {/* Viral Share PNG Export Strip */}
            <div className="bg-[#1A1614] border border-[#3A3430] p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-bold text-[#F87171]">
                  ÖMÜR FATURANI AFİŞ OLARAK İNDİR & PAYLAŞ
                </p>
                <p className="text-xs text-[#D6CFC3] mt-0.5">
                  “Ben saat {result.bossStartTime}’{getTurkishClockAblative(result.bossStartTime)}{' '}
                  sonra patrona çalışıyorum” — hazır görsel kart
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="download-story-png"
                  onClick={() => handleDownloadPoster('story')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#CC1414] text-[#F4EFE6] hover:bg-[#A00F0F] transition-colors whitespace-nowrap"
                >
                  {downloadedFormat === 'story' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Story PNG İndirildi
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Story (9:16) PNG
                    </>
                  )}
                </button>
                <button
                  type="button"
                  data-testid="download-landscape-png"
                  onClick={() => handleDownloadPoster('landscape')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border border-[#F4EFE6] text-[#F4EFE6] hover:bg-[#F4EFE6] hover:text-[#0F0D0C] transition-colors whitespace-nowrap"
                >
                  {downloadedFormat === 'landscape' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      X Kartı İndirildi
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      X / Yatay PNG
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Plain-Language Method Note */}
            <p className="text-xs text-[#A89F93] leading-relaxed">
              <strong className="text-[#F4EFE6]">Bu hesap nasıl yapılıyor?</strong> Devletin (TÜİK,
              Eurostat) ve şirketlerin kendi açıkladığı “işçilere ödenen toplam brüt maliyet” ile
              seçtiğin kâr katmanı ({activeProfitModeLabel}) karşılaştırılır. Ürettiğin değerin ne
              kadarı sana dönüyorsa, gününün o kadarını kendin için; kalanını şirket kârı için
              çalışırsın (yılda 250 iş günü üzerinden). Kaynak:{' '}
              <a
                href={getSourceUrl(benchmark.id, benchmark.region)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono underline underline-offset-2 text-[#F4EFE6] hover:text-[#F87171] inline-flex items-center gap-1"
              >
                <span>{benchmark.source}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
