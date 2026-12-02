import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { EvidenceTabId } from './EvidenceHub';

interface ProtestActionSectionProps {
  onJumpToEvidence?: (opts: { tab: EvidenceTabId; macroView?: 'sectors' | 'finance' }) => void;
}

const ACTION_STEPS: {
  number: string;
  title: string;
  shortText: string;
  ctaLabel: string;
  ctaHref: string;
  targetTab?: EvidenceTabId;
}[] = [
  {
    number: '01',
    title: 'Sessizliği boz',
    shortText:
      'Maaş ve kâr tabusunu yık. Yemek molasında sor: “Bizim ürettiğimiz 100 TL’nin kaçı bize, kaçı kasaya kalıyor?”',
    ctaLabel: 'Ömür Hesabına Dön',
    ctaHref: '#hesaplayici',
  },
  {
    number: '02',
    title: 'Ömür kartını paylaş',
    shortText:
      'Kimse 50 sayfa bilanço okumaz ama “Saat 11:44’ten sonra patrona çalışıyorum” cümlesini herkes 3 saniyede anlar.',
    ctaLabel: 'Story / X Kartı İndir',
    ctaHref: '#hesaplayici',
  },
  {
    number: '03',
    title: 'Şirketinin kaydını aç',
    shortText:
      '“Para yok” diyen şirketin kârını, ödediği nakit vergiyi ve holding faturasını resmi kanıt arşivinden çıkar.',
    ctaLabel: 'Kanıt Arşivini Aç',
    ctaHref: '#kanit-arsivi',
    targetTab: 'companies',
  },
  {
    number: '04',
    title: 'Tek başına değil, yan yana dur',
    shortText:
      'Avrupa’da işçiye 100 TL’de 59 TL, Türkiye’de 49 TL kalmasının sebebi cömertlik değil — örgütlü toplu pazarlıktır.',
    ctaLabel: 'TR vs Avrupa Grafiği',
    ctaHref: '#kanit-arsivi',
    targetTab: 'macro',
  },
];

const SHAREABLE_MESSAGE = `2025 resmi TÜİK ve şirket kayıtlarına baktım: Türkiye fabrikalarında işçilerin ürettiği 100 TL’nin 49’u işçiye, 51’i şirkete gidiyor. Zara’da net kâr bile 162 bin işçinin maaşını geçti — saat 11:44’ten sonra patrona çalışıyorlar. İSO 500’de kârın %85’i bankaya faiz gitti, devler %4–9 nakit vergi ödedi. Sen saat kaçta patrona çalışmaya başlıyorsun?`;

export function ProtestActionSection({ onJumpToEvidence }: ProtestActionSectionProps = {}) {
  const [copiedMessage, setCopiedMessage] = useState(false);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(SHAREABLE_MESSAGE);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2600);
    } catch {
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2600);
    }
  };

  return (
    <section
      id="eylem"
      className="scroll-mt-14 py-12 lg:py-16 bg-[#EAE5DB] text-[#181715] border-b border-[#D4CEC2]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#D4CEC2]">
          <div>
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1">
              04 · SUSMA, PAYLAŞ · ÖFKENİ EKRANDA BIRAKMA
            </p>
            <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#181715] leading-[0.98]">
              Bunu bilmek yetmez. Göster ki herkes görsün.
            </h2>
          </div>
          <p className="text-sm text-[#3F3C37] max-w-sm">
            Bu sayıları tek tıkla iş arkadaşlarının grubuna at — düzen sessizlikten beslenir.
          </p>
        </div>

        {/* Prominent 1-Click Share Box */}
        <div className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 sm:p-6 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#D47A72] font-semibold mb-1.5">
              WHATSAPP / X İÇİN HAZIR KISA METİN
            </p>
            <p className="text-sm sm:text-[15px] text-[#E6E0D6] leading-relaxed">
              “{SHAREABLE_MESSAGE}”
            </p>
          </div>
          <button
            type="button"
            data-testid="copy-protest-message"
            onClick={handleCopyMessage}
            className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold bg-[#9E2A2B] text-[#F3EFE7] hover:bg-[#7D2021] transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            {copiedMessage ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Kopyalandı — Şimdi Gönder
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                Metni Kopyala &amp; Paylaş
              </>
            )}
          </button>
        </div>

        {/* 4 Ultra-Concise Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACTION_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#FAF8F3] border border-[#D4CEC2] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#9E2A2B] mb-1">
                  {step.number}
                </p>
                <h3 className="font-poster text-xl font-bold text-[#181715] leading-snug mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4F4B45] leading-relaxed">
                  {step.shortText}
                </p>
              </div>

              {step.targetTab && onJumpToEvidence ? (
                <button
                  type="button"
                  onClick={() =>
                    onJumpToEvidence({
                      tab: step.targetTab!,
                      macroView: step.targetTab === 'macro' ? 'sectors' : undefined,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#181715] hover:text-[#9E2A2B] underline underline-offset-4 transition-colors self-start"
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={step.ctaHref}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#181715] hover:text-[#9E2A2B] underline underline-offset-4 transition-colors self-start"
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
