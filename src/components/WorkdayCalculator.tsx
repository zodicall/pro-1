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
  return `İşçi Payı: ${prefixW}%${workerPct} · Şirket Kârı: ${prefixB}%${bossPct}`;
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
      'BMW’de vergi ve finansman çıktıktan sonraki 7,45 Mr € Son Kâr (Net Kâr), 15,63 Mr € maaş toplamının %47,7’sine denk gelir.',
    avgCostEur: 101411,
    source: 'BMW 2025 Resmi Mali Tabloları',
    note: 'İşçi başına yılda 101.411 € gibi çok yüksek bir maliyet ödemesine rağmen şirket 18,88 milyar € ilk kâr çıkardı: üretilen değerin %55’i şirkete kaldı.',
  },
  {
    id: 'ulker',
    label: 'Ülker Bisküvi (Türkiye)',
    region: 'TR',
    group: '2025 Dev Şirketleri',
    ratio: 0.71,
    netRatio: 2.6,
    netRatioNote:
      'Ülker’de yüksek finansman gideri ve vergiler çıktıktan sonra bile 5,20 Mr TL Son Kâr (Net Kâr) kalıyor (13,52 Mr TL maaş toplamına karşılık).',
    avgCostEur: 29401,
    avgCostTlK: 1314.7,
    source: 'Ülker 2025 Resmi KAP Tabloları',
    note: '10.285 çalışana toplam 13,52 milyar TL maaş+sigorta ödenirken şirket 19,18 milyar TL ilk kâr elde etti.',
  },
  {
    id: 'vw',
    label: 'Volkswagen (Almanya)',
    region: 'EU',
    group: '2025 Dev Şirketleri',
    ratio: 1.06,
    netRatio: 7.11,
    netRatioNote:
      'Volkswagen’de yeniden yapılanma ve ceza kalemleri sonrası Net Kâr 6,90 Mr €’ya geriledi (49,08 Mr € maaşa karşılık); İlk Kâr (46,34 Mr €) ise maaşlara hâlâ başa baş.',
    avgCostEur: 81400,
    source: 'Volkswagen 2025 Resmi Yıllık Raporu',
    note: '49,08 milyar € maaş toplamına karşılık 46,34 milyar € ilk kâr üretildi.',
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
        : 'TÜİK bu alt sektör için yalnızca ilk kâr (vergi öncesi) verisini yayınlar; vergi sonrası Net Kâr verisi 2025 Dev Şirketleri ve Türkiye İmalat Sanayii seçimlerinde mevcuttur.',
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
      'Eurostat sektör tabloları yalnızca ilk kâr (vergi öncesi) verisini yayınlar; vergi sonrası Net Kâr kıyaslaması için yukarıdaki 2025 Dev Şirketlerinden birini seçebilirsin.',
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
  const activeProfitModeLabel = effectiveNetMode
    ? 'Son Kâr (Vergi Sonrası Net Kâr)'
    : 'İlk Kâr (Vergi Öncesi FAVÖK)';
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
      `• Saat ${result.bossStartTime} olunca kendi maaşımı çıkarıp şirket kârı için çalışmaya başlıyorum.`,
      `• Her gün ${result.bossHoursFormatted} (%${formatTrNumber(result.capitalSharePct, 1)}) şirket kârına gidiyor.`,
      `• ${careerYears} yıllık çalışma hayatımın ${formatTrNumber(lifetime.stolenYears, 1)} TAM YILI şirket kârına gidiyor.`,
      `• Bu kâr payının sadece yarısı izin olarak verilse, aynı maaşla haftada ${formatTrNumber(result.shorterWeekDaysIfHalfSurplusReturned, 1)} gün çalışmak yeterdi.`,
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
      profitModeLabel: effectiveNetMode ? 'Son Kâr (Net)' : 'İlk Kâr (FAVÖK)',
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
      className="scroll-mt-16 py-14 lg:py-20 border-b border-[#D4CEC2] bg-[#EAE5DB]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
            02 · Ömür faturası hesaplayıcısı
          </p>
          <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#181715] leading-[1.02] mb-3">
            Bir ömürde şirketin kârına kaç yılını veriyorsun?
          </h2>
          <p className="text-base text-[#3F3C37] leading-relaxed">
            Günde birkaç saat gözüne küçük görünebilir. Bunu {careerYears} yıllık çalışma hayatına
            çarptığında aşağıda göreceğin <strong>her koyu kırmızı kutu</strong>, bir daha asla geri
            alamayacağın <strong>tam 1 yılın</strong> demek. İstersen{' '}
            <strong>Son Kâr (Net Kâr)</strong> seçeneğine geçip vergi sonrası tabloyu da gör.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#D4CEC2] p-6">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#D4CEC2]">
              <h3 className="font-poster text-xl font-bold text-[#181715]">
                Kendi çalışma düzenini seç
              </h3>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F4B45] hover:text-[#9E2A2B] transition-colors"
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
                  className="block text-xs font-bold text-[#181715] mb-1.5"
                >
                  Hangi iş kolunda veya şirkette çalışıyorsun?
                </label>
                <select
                  id="calc-benchmark"
                  value={benchmark.id}
                  onChange={(e) => onChangeBenchmarkId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#F5F2EB] border border-[#C9C2B5] text-[#181715] font-medium focus:outline-none focus:ring-2 focus:ring-[#9E2A2B]"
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
                            {option.label} (İlk Kâr %{bossPct})
                          </option>
                        );
                      })}
                    </optgroup>
                  ))}
                </select>
                <p className="mt-1.5 text-xs font-mono font-semibold text-[#9E2A2B]">
                  {makePlainShareLabel(activeRatio, !effectiveNetMode && benchmark.isUpperBound)}
                </p>
              </div>

              {/* Profit Mode Toggle */}
              <div>
                <span className="block text-xs font-bold text-[#181715] mb-1.5">
                  Hangi kâr üzerinden hesaplansın?
                </span>
                <div
                  role="group"
                  aria-label="Hesaplayıcı kâr modu"
                  className="grid grid-cols-2 border border-[#C9C2B5] bg-[#EAE5DB]"
                >
                  <button
                    type="button"
                    data-testid="calc-mode-gross"
                    aria-pressed={profitMode === 'gross'}
                    onClick={() => setProfitMode('gross')}
                    className={`px-3 py-2 text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                      profitMode === 'gross'
                        ? 'bg-[#181715] text-[#F3EFE7]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    İlk Kâr (FAVÖK)
                  </button>
                  <button
                    type="button"
                    data-testid="calc-mode-net"
                    aria-pressed={profitMode === 'net'}
                    onClick={() => setProfitMode('net')}
                    className={`px-3 py-2 text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                      profitMode === 'net'
                        ? 'bg-[#9E2A2B] text-[#F3EFE7]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    Son Kâr (Net Kâr)
                  </button>
                </div>
                {profitMode === 'net' && !hasNetRatio && (
                  <p className="mt-1.5 text-[11px] text-[#4F4B45] bg-[#EAE5DB] border border-[#C9C2B5] p-2 leading-snug">
                    {benchmark.netRatioNote}
                  </p>
                )}
                {effectiveNetMode && benchmark.netRatioNote && (
                  <p className="mt-1.5 text-[11px] text-[#3F3C37] bg-[#F5F2EB] border border-[#C9C2B5] p-2 leading-snug">
                    <strong>Vergi ve faiz çıktıktan sonra:</strong> {benchmark.netRatioNote}
                  </p>
                )}
              </div>

              {/* Shift hours slider */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="calc-hours" className="text-xs font-bold text-[#181715]">
                    Günde kaç saat çalışıyorsun?
                  </label>
                  <span className="font-mono text-sm font-bold text-[#9E2A2B] tabular-nums">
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
                  className="w-full accent-[#9E2A2B]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#6E6962] mt-1 tabular-nums">
                  <span>4 sa</span>
                  <span>8 sa</span>
                  <span>10 sa</span>
                  <span>14 sa</span>
                </div>
              </div>

              {/* Career years slider */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="calc-career-years" className="text-xs font-bold text-[#181715]">
                    Hayatın boyunca kaç yıl çalışacaksın?
                  </label>
                  <span className="font-mono text-sm font-bold text-[#181715] tabular-nums">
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
                  className="w-full accent-[#181715]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#6E6962] mt-1 tabular-nums">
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
                    className="block text-xs font-bold text-[#181715] mb-1.5"
                  >
                    Sabah kaçta başlıyorsun?
                  </label>
                  <input
                    id="calc-start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#F5F2EB] border border-[#C9C2B5] text-[#181715] tabular-nums"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <label htmlFor="calc-monthly-tl" className="text-xs font-bold text-[#181715]">
                      Aylık maaş + sigorta (TL)
                    </label>
                    <button
                      type="button"
                      aria-expanded={showCostInfo}
                      aria-label="Brüt işveren maliyeti açıklaması"
                      onClick={() => setShowCostInfo((prev) => !prev)}
                      className="text-[#6E6962] hover:text-[#9E2A2B] transition-colors"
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
                    className="w-full px-3 py-2 text-sm font-mono bg-[#F5F2EB] border border-[#C9C2B5] text-[#181715] tabular-nums"
                  />
                  <p className="text-[11px] text-[#6E6962] mt-1">
                    Örn: 30 bin TL net maaş ≈ 45 bin TL işveren maliyeti
                  </p>
                </div>
              </div>

              {showCostInfo && (
                <div className="p-3 bg-[#EAE5DB] border border-[#C9C2B5] text-xs text-[#3F3C37] leading-relaxed">
                  <strong>Neden maaş + sigorta?</strong> Şirket kayıtlarında “personel gideri” SGK
                  primleri ve vergi dâhil yazılır. Banka hesabına yatan net maaş bunun da
                  altındadır; yani gerçek net payın daha da düşüktür.
                </div>
              )}

              {/* Sector context */}
              <div className="pt-4 border-t border-[#D4CEC2] text-xs text-[#4F4B45] leading-relaxed">
                <p className="font-bold text-[#181715] mb-1">Bu iş kolundan kısa özet</p>
                <p>{benchmark.note}</p>
                {benchmark.avgCostTlK ? (
                  <p className="mt-2 font-mono text-[#181715] tabular-nums">
                    Bu sektörde 1 işçinin aylık ortalama maliyeti (sigorta dâhil):{' '}
                    <strong>
                      {formatTrNumber(Math.round((benchmark.avgCostTlK * 1000) / 12))} TL/ay
                    </strong>
                  </p>
                ) : benchmark.avgCostEur !== null ? (
                  <p className="mt-2 font-mono text-[#181715] tabular-nums">
                    Bu sektörde 1 işçinin yıllık ortalama maliyeti:{' '}
                    <strong>{formatTrNumber(benchmark.avgCostEur)} € / yıl</strong>
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {/* Results Column: Matte Charcoal Receipt + Lifetime Grid + PNG Export */}
          <div className="lg:col-span-7 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 mb-5 border-b border-[#2F2C29]">
              <div>
                <p className="text-xs font-mono text-[#D47A72]">
                  Senin ömür faturan · {activeProfitModeLabel}
                </p>
                <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7]">
                  {benchmark.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F3EFE7] text-[#181715] hover:bg-[#D47A72] hover:text-[#181715] transition-colors whitespace-nowrap"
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

            {/* Psychological Lifetime Callout */}
            <div className="mb-6">
              <p
                data-testid="boss-clock-headline"
                className="font-poster text-2xl sm:text-4xl font-bold leading-tight text-[#F3EFE7]"
              >
                {careerYears} yıllık çalışma hayatının{' '}
                <span data-testid="stolen-years-value" className="text-[#D47A72] tabular-nums">
                  {formatTrNumber(lifetime.stolenYears, 1)} tam yılı
                </span>{' '}
                {effectiveNetMode ? 'vergi sonrası net kâra gidiyor.' : 'şirket kârına gidiyor.'}
              </p>
              <p className="text-sm text-[#C4BEB3] mt-2 leading-relaxed">
                Her gün saat{' '}
                <strong
                  data-testid="calc-boss-time"
                  className="font-mono text-[#F3EFE7] tabular-nums"
                >
                  {result.bossStartTime}
                </strong>{' '}
                olduğunda kendi maaşını çoktan çıkardın. Yılda tam{' '}
                <strong className="font-mono text-[#F3EFE7] tabular-nums">
                  {formatTrNumber(lifetime.annualStolenHours)} saat
                </strong>{' '}
                (gece gündüz durmadan{' '}
                <strong className="font-mono text-[#D47A72] tabular-nums">
                  {formatTrNumber(lifetime.annualStolenFullDays, 1)} tam gün
                </strong>
                ) sadece şirket kârı için çalışıyorsun.
              </p>
            </div>

            {/* VISUAL LIFETIME WAFFLE MATRIX */}
            <div className="bg-[#201E1C] border border-[#302D2A] p-4 sm:p-5 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono">
                <span className="text-[#F3EFE7] font-semibold">
                  Her kutu = ömründen 1 tam yıl ({careerYears} yıl)
                </span>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[#C4BEB3]">
                    <span className="w-3 h-3 bg-[#F3EFE7] inline-block" aria-hidden="true" />
                    Kendin için ({lifetime.selfYearBlocks} yıl)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#D47A72]">
                    <span className="w-3 h-3 bg-[#9E2A2B] inline-block" aria-hidden="true" />
                    Şirket kârı ({lifetime.stolenYearBlocks} yıl)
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
                          ? 'bg-[#F3EFE7] text-[#181715]'
                          : 'bg-[#9E2A2B] text-[#F3EFE7]'
                      }`}
                    >
                      {index + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Quantitative Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#2F2C29] mb-5">
              <div>
                <p className="text-xs text-[#C4BEB3] mb-1">
                  Sen 1 {unitSymbol} alırken kâra kalan
                </p>
                <p className="font-mono text-2xl font-bold text-[#D47A72] tabular-nums">
                  {formatTrNumber(result.surplusPerUnitWage, 2)} {unitSymbol}
                </p>
                <p className="text-xs text-[#969086] mt-1">
                  {effectiveNetMode ? 'vergi ve faiz sonrası net kâr' : 'vergi öncesi ilk kâr'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#C4BEB3] mb-1">Yılda şirkete bıraktığın kâr</p>
                <p className="font-mono text-2xl font-bold text-[#F3EFE7] tabular-nums">
                  {result.estimatedAnnualSurplusPerWorker
                    ? `${formatTrNumber(result.estimatedAnnualSurplusPerWorker)} TL`
                    : '—'}
                </p>
                <p className="text-xs text-[#969086] mt-1">
                  {annualWageTl
                    ? `Yıllık ${formatTrNumber(annualWageTl)} TL maliyet üzerinden`
                    : 'Sol tarafa aylık maliyetini yaz'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#C4BEB3] mb-1">Bu kârın yarısı sana izin olsa</p>
                <p
                  data-testid="shorter-week-result"
                  className="font-mono text-2xl font-bold text-[#F3EFE7] tabular-nums"
                >
                  Haftada {formatTrNumber(result.shorterWeekDaysIfHalfSurplusReturned, 1)} gün
                </p>
                <p className="text-xs text-[#969086] mt-1">
                  Aynı maaşla günde {formatTrNumber(result.shorterDayHoursIfHalfSurplusReturned, 1)}{' '}
                  saat çalışmak yeterdi.
                </p>
              </div>
            </div>

            {/* Viral Share PNG Export Strip */}
            <div className="bg-[#201E1C] border border-[#302D2A] p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-semibold text-[#D47A72]">
                  Bu tabloyu görsel kart olarak indir ve paylaş
                </p>
                <p className="text-xs text-[#C4BEB3] mt-0.5">
                  “Ben saat {result.bossStartTime}’{getTurkishClockAblative(result.bossStartTime)}{' '}
                  sonra patrona çalışıyorum” — hazır afiş kartı
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="download-story-png"
                  onClick={() => handleDownloadPoster('story')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#9E2A2B] text-[#F3EFE7] hover:bg-[#7D2021] transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#4A453F] text-[#F3EFE7] hover:bg-[#F3EFE7] hover:text-[#181715] transition-colors whitespace-nowrap"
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
            <p className="text-xs text-[#969086] leading-relaxed">
              <strong className="text-[#F3EFE7]">Bu hesap nasıl yapılıyor?</strong> Devletin (TÜİK,
              Eurostat) ve şirketlerin kendi açıkladığı “çalışanlara ödenen toplam brüt maliyet” ile
              seçtiğin kâr katmanı ({activeProfitModeLabel}) karşılaştırılır. Ürettiğin paranın
              yüzde kaçı sana dönüyorsa, gününün o kadarını kendin için; kalanını şirket kârı için
              çalışırsın (yılda 250 iş günü üzerinden). Kaynak:{' '}
              <a
                href={getSourceUrl(benchmark.id, benchmark.region)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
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
