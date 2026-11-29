import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';

const ACTION_STEPS = [
  {
    number: '01',
    title: 'Sessizliği boz: Ücret ve kâr tabusunu yık',
    plainWhy:
      'İşyerlerinde çalışanların birbirinin maaşını ve şirketin gerçek kârını bilmemesi tesadüf değil; pazarlık gücünü zayıflatan en büyük duvardır.',
    concreteStep:
      'Yemek molasında ya da iş arkadaşlarının grubunda şu basit soruyu sor: “Bizim ürettiğimiz her 100 TL’nin ne kadarı bize, ne kadarı şirkete kalıyor?”',
    ctaLabel: 'Ömür Hesaplayıcısına Git',
    ctaHref: '#hesaplayici',
  },
  {
    number: '02',
    title: 'Kendi ömür faturanı indir, görünür kıl',
    plainWhy:
      'İnsanlar karmaşık ekonomi tablolarını okumaz; ama “Saat 11:44’ten sonra patrona çalışıyorum” cümlesini herkes 3 saniyede anlar.',
    concreteStep:
      'Yukarıdaki hesaplayıcıdan kendi iş kolunu seçip hazır görsel kartı (Story veya X formatında) indir. Kendi çevrende paylaşarak bu soruyu çoğalt.',
    ctaLabel: 'Görsel Kartını Hazırla',
    ctaHref: '#hesaplayici',
  },
  {
    number: '03',
    title: 'Çalıştığın şirketin kaydını kontrol et',
    plainWhy:
      '“Paramız yok, krizdeyiz” sözünü sorgulamadan kabul etmek yerine, şirketin devlete sunduğu resmi tabloya bakmak en temel hakkındır.',
    concreteStep:
      'Şirketin borsadaysa KAP sayfasından kârını ve çalışan giderini incele. İşçiye ne ödediğini gizleyen 17 devden biriyse bu şeffaflık eksikliğini dile getir.',
    ctaLabel: '13 Dev Şirket & Kara Kutu',
    ctaHref: '#sirket-karnesi',
  },
  {
    number: '04',
    title: 'Tek başına değil, birlikte pazarlık et',
    plainWhy:
      'Avrupa fabrikalarında işçilerin aynı üretimden %59, Türkiye’de %49 pay almasının sebebi patronların cömertliği değil; örgütlü toplu pazarlık gücüdür.',
    concreteStep:
      'Tek başına zam istemek kolayca geri çevrilir. İş kolundaki sendikaları araştır, e-Devlet üzerinden üyelik haklarını incele ve işyerinde yan yana dur.',
    ctaLabel: 'TR ve Avrupa Farkına Bak',
    ctaHref: '#makro-atlas',
  },
];

const SHAREABLE_MESSAGE = `Bugün resmi 2025 TÜİK ve şirket kayıtlarına baktım: Türkiye fabrikalarında işçilerin ürettiği her 100 TL’nin 49 TL’si işçiye (maaş+sigorta), 51 TL’si şirketin ilk kârına gidiyor. Zara’da bu oran 34 TL işçiye, 66 TL şirkete — yani çalışan saat 11:44’te kendi maaşını çıkarıp akşama kadar patronun kârına çalışıyor. Sen kendi iş kolunda saat kaçta patrona çalışmaya başlıyorsun?`;

export function ProtestActionSection() {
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
      className="scroll-mt-16 py-16 lg:py-24 bg-[#EAE5DB] text-[#181715] border-b border-[#D4CEC2]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
            08 · DÜŞÜNMEKTEN EYLEME · ŞİMDİ NE YAPABİLİRSİN?
          </p>
          <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#181715] leading-[1.02] mb-4">
            Bu sayıları bilmek yetmez. Susmadığında düzen değişmeye başlar.
          </h2>
          <p className="text-base text-[#3F3C37] leading-relaxed">
            Öfkeni sadece ekrana bakıp kapatma. İster bir fabrikada, ister bir mağazada, ister bir
            ofiste çalış — emeğinin hakkını sormak için bugün atabileceğin 4 somut, gerçekçi adım:
          </p>
        </div>

        {/* 4 Concrete Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {ACTION_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#FAF8F3] border border-[#D4CEC2] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#9E2A2B] mb-2">
                  Adım {step.number}
                </p>
                <h3 className="font-poster text-2xl font-bold text-[#181715] leading-snug mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-[#4F4B45] leading-relaxed mb-3">
                  <strong className="text-[#181715]">Neden önemli?</strong> {step.plainWhy}
                </p>
                <p className="text-sm text-[#181715] leading-relaxed bg-[#F5F2EB] border border-[#DDD7CB] p-3.5 mb-5">
                  <strong className="text-[#9E2A2B]">Bugün ne yapabilirsin?</strong>{' '}
                  {step.concreteStep}
                </p>
              </div>

              <a
                href={step.ctaHref}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181715] hover:text-[#9E2A2B] underline underline-offset-4 transition-colors self-start"
              >
                <span>{step.ctaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>

        {/* Ready-to-Share Workplace / WhatsApp Discussion Starter */}
        <div className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#D47A72] font-semibold mb-2">
              İŞ ARKADAŞLARINLA PAYLAŞMAK İÇİN HAZIR KISA METİN
            </p>
            <p className="text-sm sm:text-base text-[#E6E0D6] leading-relaxed">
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
                Paylaşım Metni Kopyalandı
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                Bu Metni Kopyala & Paylaş
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
