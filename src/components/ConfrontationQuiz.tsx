import { useState } from 'react';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { getSourceUrl } from '../data/sourceLinks';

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
  psychologicalHit: string;
  citation: string;
}

const QUESTIONS: ConfrontationQuestion[] = [
  {
    id: 'q-inditex',
    sourceId: 'inditex',
    step: '01 / 03',
    prompt:
      'Zara’nın sahibi şirket, 2025 yılında 162 bin çalışanının TAMAMINA ödediği maaşlardan daha fazla net kâr kazanmış olabilir mi?',
    subprompt: 'Önce tahminini işaretle. Tıkladığın anda 2025’in resmi rakamı açılacak.',
    options: [
      { id: 'a', label: 'İmkânsız — maaşlar kârın en az iki katıdır' },
      { id: 'b', label: 'Aşağı yukarı eşit çıkıyordur' },
      { id: 'c', label: 'Evet — net kâr tüm maaş toplamından bile büyüktür' },
    ],
    correctOptionId: 'c',
    shockFigure: 'Maaşlar: 5,91 Mr € · Net Kâr: 6,22 Mr €',
    shockHeadline: 'Vergiler çıktıktan sonra bile kalan net kâr, 162 bin kişinin tüm maaşını geçti!',
    psychologicalHit:
      'Vergi ve faiz kesilmeden önceki ham kârı (11,27 milyar €) ise tüm maaşların neredeyse 2 katı! Mağazadaki kasiyer de, Türkiye’de ucuz fason atölyede (yıllık 8.982 € işveren maliyetine) dikiş diken işçi de “kazanamıyoruz” sözüne inanırken şirket kasasını dolduruyor.',
    citation: 'Inditex 2025 Resmi Yıllık Raporu, Not 6 (s. 42)',
  },
  {
    id: 'q-iso500',
    sourceId: 'iso-500',
    step: '02 / 03',
    prompt:
      'Türkiye’nin en büyük 500 fabrikasında, üretimden kazanılan her 100 TL kârın kaç TL’si işçiye zam yerine bankalara faiz diye gitti?',
    subprompt: 'Patron “kâr kalmadı, zam yapamıyoruz” dediğinde para aslında kime gidiyor?',
    options: [
      { id: 'a', label: '15 – 25 TL arası bir kısmıdır' },
      { id: 'b', label: 'Yaklaşık yarısı (50 TL)' },
      { id: 'c', label: '85 TL — neredeyse kârın tamamı bankalara gitti!' },
    ],
    correctOptionId: 'c',
    shockFigure: '100 TL’de 85 TL Bankaya! (2024’te 97 TL’ydi)',
    shockHeadline: 'Fabrikaların kârını işçi maaşı değil, bankaların faizi yutuyor.',
    psychologicalHit:
      'Merkez Bankası ve TÜİK kayıtlarına göre Türkiye’deki tüm fabrikalar 2025’te üretimden 2,24 trilyon TL kâr etti; bunun 1,55 trilyon TL’si (her 100 TL’nin 69 TL’si) bankalara faiz diye gitti. En büyük 500 fabrikada bu oran %84,9, ikinci 500 fabrikada %86,25! Sen kemer sıkarken patron bankaya faiz ödüyor.',
    citation: 'İSO 500 2025 Resmi Özeti & TCMB-TÜİK 2025 Sektör Bilançoları',
  },
  {
    id: 'q-pharma',
    sourceId: 'eu-pharma',
    step: '03 / 03',
    prompt:
      'Avrupa’da en yüksek maaşı alan ilaç ve petrol işçileri bile, kendi elleriyle ürettikleri her 100 TL’nin kaç TL’sini maaş olarak geri alabiliyor?',
    subprompt: '“İşçi çok maaş alırsa patrona bir şey kalmaz” sözünü test et.',
    options: [
      { id: 'a', label: '65 TL’den fazlasını işçi alır' },
      { id: 'b', label: 'Yarı yarıya (50 TL) paylaşılır' },
      { id: 'c', label: '28 TL’den bile azını — kalan 72 TL patrona kalır!' },
    ],
    correctOptionId: 'c',
    shockFigure: 'İşçiye En Fazla 28 TL · Patrona En Az 72 TL',
    shockHeadline: 'Yüksek maaş patronu batırmıyor — en büyük kârı zaten en yüksek maaş verenler topluyor.',
    psychologicalHit:
      'Avrupa ilaç fabrikalarında bir işçi yılda 316.880 € değer üretiyor ama eline geçen pay en fazla %27,6. Türkiye’de de en yüksek maaş veren Tüpraş (yıllık 4,13 milyon TL işveren maliyeti), vergi sonrası net kârında bile tüm çalışanlarının maaş toplamını geçti. Düşük maaş “imkânsızlık” değil, tercihtir.',
    citation: 'Eurostat SBS 2023–2024 & Tüpraş 2025 Resmi Mali Tabloları',
  },
];

export function ConfrontationQuiz() {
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

  return (
    <section
      id="yuzlesme"
      className="scroll-mt-16 py-14 lg:py-20 bg-[#F4EFE6] border-b-2 border-[#0F0D0C]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-6 border-b-2 border-[#0F0D0C]">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#CC1414] font-bold mb-2">
              01 · 3 SORUDA GERÇEKLE YÜZLEŞ
            </p>
            <h2 className="font-poster text-4xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98] mb-3">
              Sana anlatılan hikâyeye ne kadar inanıyorsun?
            </h2>
            <p className="text-base text-[#3E3A35] leading-relaxed">
              Aşağıdaki 3 soruda önce kendi tahminine tıkla. Cevap verdiğin anda 2025’in resmi
              devlet ve şirket kayıtları önüne açılacak.
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
            <span className="text-[#4D4842] tabular-nums">
              Cevaplanan: <strong className="text-[#0F0D0C]">{answeredCount} / 3</strong>
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#0F0D0C] hover:text-[#F4EFE6] transition-colors"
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
                className={`border-2 flex flex-col justify-between transition-colors ${
                  isAnswered
                    ? 'bg-[#0F0D0C] text-[#F4EFE6] border-[#0F0D0C]'
                    : 'bg-[#E9E2D4] text-[#0F0D0C] border-[#0F0D0C]'
                }`}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-current/20 font-mono text-xs">
                    <span className={isAnswered ? 'text-[#F87171] font-bold' : 'text-[#CC1414] font-bold'}>
                      SORU {q.step}
                    </span>
                    {isAnswered && (
                      <span className="font-semibold">
                        {isCorrect ? 'Doğru Bildin' : 'Ezber Bozuldu'}
                      </span>
                    )}
                  </div>

                  <h3 className="font-poster text-xl sm:text-2xl font-bold leading-snug mb-2">
                    {q.prompt}
                  </h3>
                  {!isAnswered && (
                    <p className="text-xs text-[#4D4842] mb-5">{q.subprompt}</p>
                  )}

                  {!isAnswered ? (
                    <div className="space-y-2.5 mt-4">
                      {q.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelect(q.id, opt.id)}
                          className="w-full text-left px-4 py-3 text-sm font-medium bg-[#F4EFE6] border border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#CC1414] hover:text-[#F4EFE6] hover:border-[#CC1414] transition-colors"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4">
                      <div className="bg-[#CC1414] text-[#F4EFE6] p-4 mb-4">
                        <p className="text-[11px] font-mono text-[#FEE2E2] mb-1">
                          2025 RESMİ GERÇEĞİ
                        </p>
                        <p className="font-poster text-2xl font-bold tabular-nums">
                          {q.shockFigure}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-[#F4EFE6] mb-2">
                        {q.shockHeadline}
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#D6CFC3] mb-4">
                        {q.psychologicalHit}
                      </p>
                    </div>
                  )}
                </div>

                {isAnswered && (
                  <div className="px-6 py-3 border-t border-[#2E2926] text-[11px] font-mono text-[#A89F93]">
                    Kaynak:{' '}
                    <a
                      href={getSourceUrl(q.sourceId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#F4EFE6] hover:text-[#F87171] inline-flex items-center gap-1"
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

        {/* Verdict Banner when all 3 answered */}
        {allAnswered && (
          <div
            data-testid="quiz-verdict"
            className="mt-8 bg-[#CC1414] text-[#F4EFE6] p-6 sm:p-8 border-2 border-[#0F0D0C] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#FEE2E2] mb-1">
                YÜZLEŞME TAMAMLANDI · {correctCount} / 3 DOĞRU TAHMİN
              </p>
              <h3 className="font-poster text-2xl sm:text-3xl font-bold mb-2">
                {correctCount === 3
                  ? 'Gerçekleri zaten görüyorsun — şimdi kendi ömür faturanı çıkar.'
                  : 'Yıllardır söylenen “para yok” masalı resmi kayıtlarda çöktü.'}
              </h3>
              <p className="text-sm text-[#FEE2E2] leading-relaxed">
                Sorun “az çalışmamız” değil, çalıştığımız saatlerin kimin kasasına yazıldığı.
                Aşağıda kendi iş kolunu seç ve ömrünün kaç yılını patrona verdiğini gözlerinle gör.
              </p>
            </div>
            <a
              href="#hesaplayici"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-[#0F0D0C] text-[#F4EFE6] hover:bg-[#F4EFE6] hover:text-[#0F0D0C] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              Ömür Faturanı Gör
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
