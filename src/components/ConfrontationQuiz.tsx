import { useState } from 'react';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { getSourceUrl } from '../data/sourceLinks';

interface QuizBarItem {
  label: string;
  valueLabel: string;
  widthPct: number;
  highlight?: boolean;
}

interface ConfrontationQuestion {
  id: string;
  sourceId: string;
  step: string;
  prompt: string;
  subprompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  shockFigure: string;
  shockHeadline: string;
  visualBars: QuizBarItem[];
  psychologicalHit: string;
  citation: string;
}

const QUESTIONS: ConfrontationQuestion[] = [
  {
    id: 'q-inditex',
    sourceId: 'inditex',
    step: 'Soru 01 / 03',
    prompt:
      'Zara’nın sahibi şirket, 162 bin çalışanının TAMAMINA ödediği maaşlardan daha fazla temiz kâr (vergi sonrası net kâr) kazanmış olabilir mi?',
    subprompt: 'Önce tahminini seç. Tıkladığın anda 2025’in resmi grafiği açılacak.',
    options: [
      { id: 'a', label: 'İmkânsız — maaşlar kârın en az iki katıdır' },
      { id: 'b', label: 'Aşağı yukarı eşit çıkıyordur' },
      { id: 'c', label: 'Evet — vergi sonrası net kâr bile tüm maaşlardan büyüktür' },
    ],
    correctOptionId: 'c',
    shockFigure: 'Net Kâr (6,22 Mr €) > Tüm Maaşlar (5,91 Mr €)',
    shockHeadline: 'Vergi sonrası temiz kâr bile 162 bin kişinin tüm maaşını geçti.',
    visualBars: [
      { label: '162 bin çalışana ödenen maaş', valueLabel: '5,91 Milyar €', widthPct: 52 },
      { label: 'Vergi sonrası net kâr', valueLabel: '6,22 Milyar €', widthPct: 55, highlight: true },
      { label: 'İlk kâr (vergi öncesi)', valueLabel: '11,27 Milyar €', widthPct: 100, highlight: true },
    ],
    psychologicalHit:
      'Üstelik dikişin büyük bölümü Türkiye gibi düşük ücretli fason atölyelere yaptırıldığı için gerçek üretim emeği bu maaş satırında bile görünmüyor.',
    citation: 'Inditex 2025 Resmi Yıllık Raporu, Not 6 (s. 42)',
  },
  {
    id: 'q-iso500',
    sourceId: 'iso-500',
    step: 'Soru 02 / 03',
    prompt:
      'Türkiye’nin en büyük 500 fabrikasında, üretimden kazanılan her 100 TL kârın kaç TL’si işçiye zam yerine bankalara faiz diye gitti?',
    subprompt: '“Kârımız eridi, zam yapamıyoruz” denildiğinde para aslında kime ödeniyor?',
    options: [
      { id: 'a', label: '15 – 25 TL arası bir kısmıdır' },
      { id: 'b', label: 'Yaklaşık yarısı (50 TL)' },
      { id: 'c', label: '85 TL — neredeyse kârın tamamı bankalara gitti' },
    ],
    correctOptionId: 'c',
    shockFigure: '100 TL’de 85 TL Bankalara Faiz',
    shockHeadline: 'Fabrikaların kârını işçi maaşı değil, bankaların faiz faturası yuttu.',
    visualBars: [
      { label: 'Bankalara ödenen faiz (İSO 500)', valueLabel: '85 TL', widthPct: 85, highlight: true },
      { label: 'Fabrikada kalan kâr', valueLabel: '15 TL', widthPct: 15 },
    ],
    psychologicalHit:
      'Türkiye’deki tüm fabrikalarda üretimden 2,24 trilyon TL kâr edildi; bunun 1,55 trilyon TL’si (her 100 TL’de 69 TL) bankalara faiz diye ödendi.',
    citation: 'İSO 500 2025 Resmi Özeti & TCMB-TÜİK 2025 Sektör Bilançoları',
  },
  {
    id: 'q-pharma',
    sourceId: 'eu-pharma',
    step: 'Soru 03 / 03',
    prompt:
      'Avrupa’da en yüksek maaşı alan ilaç fabrikası işçileri bile, kendi elleriyle ürettikleri her 100 TL’nin kaç TL’sini maaş olarak geri alabiliyor?',
    subprompt: '“İşçiye çok maaş verirsek şirket batar” sözünü resmi kayıtla test et.',
    options: [
      { id: 'a', label: '65 TL’den fazlasını işçi alır' },
      { id: 'b', label: 'Yarı yarıya (50 TL) paylaşılır' },
      { id: 'c', label: '28 TL’den bile azını — kalan 72 TL şirkete kalır' },
    ],
    correctOptionId: 'c',
    shockFigure: 'İşçiye 28 TL · Şirkete 72 TL',
    shockHeadline: 'En yüksek maaşı ödeyenler zaten en büyük kârı topluyor.',
    visualBars: [
      { label: 'İşçiye kalan pay (en fazla)', valueLabel: '28 TL', widthPct: 28 },
      { label: 'Şirketin kasasına kalan kâr', valueLabel: '72 TL', widthPct: 72, highlight: true },
    ],
    psychologicalHit:
      'Avrupa ilaç fabrikalarında 1 işçi yılda 316.880 € üretiyor; Türkiye’nin en yüksek maaş veren Tüpraş’ında bile net kâr tüm maaşları geçti.',
    citation: 'Eurostat SBS 2023–2024 & Tüpraş 2025 Resmi Mali Tabloları',
  },
];

export function ConfrontationQuiz({ embedded = false }: { embedded?: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUESTIONS.filter((q) => answers[q.id] === q.correctOptionId).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  const handleSelect = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id="yuzlesme"
      className={
        embedded
          ? 'scroll-mt-20'
          : 'scroll-mt-16 py-14 lg:py-20 bg-[#F5F2EB] border-b border-[#D4CEC2]'
      }
    >
      <div className={embedded ? '' : 'max-w-[1240px] mx-auto px-4 sm:px-6'}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#D4CEC2]">
          <div className="max-w-3xl">
            {!embedded && (
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
                01 · 3 soruda gerçekle yüzleş
              </p>
            )}
            <h3
              className={`font-poster font-bold text-[#181715] leading-[1.02] mb-2 ${
                embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
              }`}
            >
              Sana anlatılan “para yok” hikâyesine ne kadar inanıyorsun?
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4B45] leading-relaxed">
              Önce kendi tahminini seç; tıkladığın anda 2025’in resmi grafiği açılacak.
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
            <span className="text-[#4F4B45] tabular-nums">
              Cevaplanan: <strong className="text-[#181715]">{answeredCount} / 3</strong>
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9C2B5] text-[#181715] hover:bg-[#181715] hover:text-[#F3EFE7] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Baştan Başla
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {QUESTIONS.map((q) => {
            const chosen = answers[q.id];
            const isAnswered = Boolean(chosen);
            const isCorrect = chosen === q.correctOptionId;

            return (
              <div
                key={q.id}
                data-testid={`quiz-card-${q.id}`}
                className={`border flex flex-col justify-between transition-colors ${
                  isAnswered
                    ? 'bg-[#171615] text-[#F3EFE7] border-[#302D2A]'
                    : 'bg-[#FAF8F3] text-[#181715] border-[#D4CEC2]'
                }`}
              >
                <div className="p-6">
                  <div
                    className={`flex items-center justify-between gap-2 pb-3 mb-4 border-b font-mono text-xs ${
                      isAnswered ? 'border-[#2F2C29]' : 'border-[#E2DCD0]'
                    }`}
                  >
                    <span
                      className={
                        isAnswered ? 'text-[#D47A72] font-semibold' : 'text-[#9E2A2B] font-semibold'
                      }
                    >
                      {q.step}
                    </span>
                    {isAnswered && (
                      <span className="font-semibold text-[#C4BEB3]">
                        {isCorrect ? 'Doğru bildin' : 'Ezber bozuldu'}
                      </span>
                    )}
                  </div>

                  <h3 className="font-poster text-xl sm:text-2xl font-bold leading-snug mb-2">
                    {q.prompt}
                  </h3>
                  {!isAnswered && <p className="text-xs text-[#6E6962] mb-5">{q.subprompt}</p>}

                  {!isAnswered ? (
                    <div className="space-y-2.5 mt-4">
                      {q.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelect(q.id, opt.id)}
                          className="w-full text-left px-4 py-3 text-sm font-medium bg-[#F5F2EB] border border-[#D4CEC2] text-[#181715] hover:bg-[#181715] hover:text-[#F3EFE7] hover:border-[#181715] transition-colors"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4">
                      <div className="bg-[#23201E] border border-[#3A3530] p-4 mb-4">
                        <p className="text-[11px] font-mono text-[#D47A72] mb-1">
                          2025 resmi kaydı
                        </p>
                        <p className="font-poster text-xl sm:text-2xl font-bold tabular-nums text-[#F3EFE7] mb-3">
                          {q.shockFigure}
                        </p>
                        <div className="space-y-2.5 font-mono text-[11px] tabular-nums">
                          {q.visualBars.map((bar) => (
                            <div key={bar.label}>
                              <div className="flex justify-between gap-2 mb-1">
                                <span className="text-[#C4BEB3]">{bar.label}</span>
                                <span
                                  className={
                                    bar.highlight
                                      ? 'text-[#D47A72] font-semibold'
                                      : 'text-[#F3EFE7] font-semibold'
                                  }
                                >
                                  {bar.valueLabel}
                                </span>
                              </div>
                              <div className="h-3 bg-[#171615] border border-[#322E2A] w-full">
                                <div
                                  className={
                                    bar.highlight ? 'h-full bg-[#9E2A2B]' : 'h-full bg-[#6E6962]'
                                  }
                                  style={{ width: `${bar.widthPct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-[#F3EFE7] mb-1.5">
                        {q.shockHeadline}
                      </p>
                      <p className="text-xs leading-relaxed text-[#C4BEB3]">
                        {q.psychologicalHit}
                      </p>
                    </div>
                  )}
                </div>

                {isAnswered && (
                  <div className="px-6 py-3 border-t border-[#2F2C29] text-[11px] font-mono text-[#969086]">
                    Kaynak:{' '}
                    <a
                      href={getSourceUrl(q.sourceId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
                    >
                      <span>{q.citation}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Calm, Piercing Verdict Banner when all 3 answered */}
        {allAnswered && (
          <div
            data-testid="quiz-verdict"
            className="mt-8 bg-[#171615] text-[#F3EFE7] p-6 sm:p-8 border border-[#322E2A] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#D47A72] mb-1">
                Yüzleşme tamamlandı · {correctCount} / 3 doğru tahmin
              </p>
              <h3 className="font-poster text-2xl sm:text-3xl font-bold mb-2">
                {correctCount === 3
                  ? 'Gerçekleri zaten görüyorsun — şimdi kendi ömür faturanı çıkar.'
                  : 'Yıllardır anlatılan “para yok” hikâyesi resmi kayıtlarda çöktü.'}
              </h3>
              <p className="text-sm text-[#C4BEB3] leading-relaxed">
                Sorun az çalışmamız değil; çalıştığımız saatlerin kimin kasasına yazıldığı. Aşağıda
                kendi iş kolunu seç ve ömründen kaç yılın şirket kârına gittiğini kendi gözünle gör.
              </p>
            </div>
            <a
              href="#hesaplayici"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#9E2A2B] text-[#F3EFE7] hover:bg-[#7D2021] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              Ömür Faturanı Gör
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </Wrapper>
  );
}
