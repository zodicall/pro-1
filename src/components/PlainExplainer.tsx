import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, HelpCircle } from 'lucide-react';
import { getSourceUrl } from '../data/sourceLinks';

interface BillExample {
  id: string;
  sourceId: string;
  region: 'EU' | 'TR';
  label: string;
  workerTl: number;
  bossTl: number;
  bossStartTime: string;
  plainStory: string;
  source: string;
}

const BILL_EXAMPLES: BillExample[] = [
  {
    id: 'zara',
    sourceId: 'inditex',
    region: 'EU',
    label: 'Zara (Inditex)',
    workerTl: 34,
    bossTl: 66,
    bossStartTime: '11:44',
    plainStory:
      'Bir çalışan kasaya net 100 TL yeni değer kazandırdığında, bunun 34 TL’si çalışana (maaş+sigorta), 66 TL’si şirketin kasasına ham kâr olarak gider. 8 saatlik iş gününün ilk 2 saat 44 dakikasında kendi maaşını çıkarır; saat 11:44’ten 17:00’ye kadar patrona çalışır. Vergi ve faiz çıktıktan sonraki Net Kâr bile maaşlardan büyüktür.',
    source: 'Inditex 2025 Resmi Raporu (5,91 Mr € maaş · 11,27 Mr € ham kâr · 6,22 Mr € net kâr)',
  },
  {
    id: 'tr-fabrika',
    sourceId: 'tr-imalat',
    region: 'TR',
    label: 'Türkiye Fabrikası',
    workerTl: 49,
    bossTl: 51,
    bossStartTime: '12:56',
    plainStory:
      'Türkiye’deki 4,9 milyon fabrika işçisi ürettiği her 100 TL’nin 49 TL’sini (maaş+sigorta) alıyor, 51 TL’si patronun kasasına ham kâr olarak kalıyor. Yani öğle yemeği biter bitmez saat 12:56’dan akşam çıkışına kadar sadece şirket kârı için çalışılıyor.',
    source: 'TÜİK 2025 Resmi Sanayi İstatistikleri (4,90 milyon çalışan)',
  },
  {
    id: 'ab-fabrika',
    sourceId: 'eurostat',
    region: 'EU',
    label: 'Avrupa Fabrikası',
    workerTl: 59,
    bossTl: 41,
    bossStartTime: '13:42',
    plainStory:
      'Avrupa’daki bir fabrika işçisi hem Türkiye işçisinin 3 katından fazla maaş alıyor hem de ürettiği her 100 TL’nin 59 TL’sini geri alabiliyor. Türkiye’de işçilik 3 kat ucuz olduğu halde patronun aldığı pay Avrupa’dan 10 TL daha fazla!',
    source: 'Avrupa İstatistik Kurumu (Eurostat SBS 2023–2024)',
  },
];

const PLAIN_GLOSSARY = [
  {
    term: 'Ürettiğin Yeni Değer (Katma Değer)',
    meaning:
      'Dükkânda veya fabrikada ham madde, elektrik ve malzeme parası çıktıktan sonra, senin elinin emeğiyle ortaya çıkan temiz paradır. Bu para sadece iki yere gider: İşçinin maaşına ve şirketin ham kârına.',
  },
  {
    term: 'Ham Kâr (FAVÖK / Brüt İşletme Artığı)',
    meaning:
      'Çalışanların maaşı ve ham madde ödendikten sonra kasada kalan ilk gerçek kârdır. Bu tutarın tamamı patronun kişisel cebi değildir; içinden makine yıpranma payı, banka faizi ve devlet vergisi de ödenir.',
  },
  {
    term: 'İşletme Kârı (EBIT)',
    meaning:
      'Ham kârdan sadece makinelerin ve binaların eskime payı (amortisman) düşüldükten sonra kalan kârdır. Fabrikanın gerçekten ne kadar kazandırdığını gösterir.',
  },
  {
    term: 'Temiz Kâr (Net Kâr)',
    meaning:
      'Şirketin banka faizlerini, devlet vergisini ve varsa ceza/dava paralarını ödedikten sonra en sonda kasada kalan saf kârdır. Yukarıdaki ve aşağıdaki hesaplayıcıda “Temiz Kâr (Net)” moduna geçip bu oranı da tek tıkla görebilirsin.',
  },
  {
    term: 'İşveren Maliyeti (Maaş + Sigorta)',
    meaning:
      'Sadece işçinin cebine giren net maaş değil; SGK primi ve gelir vergisi dâhil işverenin bir işçi için ödediği toplam brüt maliyettir. Çalışanın eline geçen net maaş bunun da altındadır.',
  },
];

export function PlainExplainer() {
  const [selectedExampleId, setSelectedExampleId] = useState<string>('zara');
  const [glossaryOpen, setGlossaryOpen] = useState<boolean>(false);
  const [showCostTooltip, setShowCostTooltip] = useState<boolean>(false);

  const activeExample =
    BILL_EXAMPLES.find((item) => item.id === selectedExampleId) ?? BILL_EXAMPLES[0];

  return (
    <section
      id="basit-ozet"
      className="scroll-mt-16 py-12 lg:py-16 bg-[#E9E2D4] border-b-2 border-[#0F0D0C]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-8 border-b-2 border-[#0F0D0C]">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#CC1414] font-bold mb-1.5">
              BAŞLAMADAN ÖNCE · 30 SANİYEDE SADE TÜRKÇE
            </p>
            <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#0F0D0C] leading-[0.98]">
              Ekonomi bilmene gerek yok: 100 TL nasıl bölünüyor?
            </h2>
          </div>
          <p className="text-sm text-[#3E3A35] max-w-md leading-relaxed">
            Bilançolardaki karmaşık kelimeleri bir kenara bırak. İşyerinde dönen düzen aslında
            ilkokul matematiği kadar basit:
          </p>
        </div>

        {/* 3 Plain-Language Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-5">
            <p className="font-poster text-2xl font-bold text-[#CC1414] mb-1">1. SEN ÜRETİRSİN</p>
            <p className="text-sm font-bold text-[#0F0D0C] mb-2">
              Masraflar çıkınca ortada 100 TL kalır
            </p>
            <p className="text-sm leading-relaxed text-[#3E3A35]">
              Bir ayakkabı diktin, araba topladın ya da kasadan satış yaptın. Kumaş, elektrik ve
              malzeme parası çıktıktan sonra senin emeğinle ortaya temiz <strong>100 TL</strong>{' '}
              yeni değer çıkar.
            </p>
          </div>

          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-5">
            <p className="font-poster text-2xl font-bold text-[#CC1414] mb-1">
              2. PARA İKİYE BÖLÜNÜR
            </p>
            <p className="text-sm font-bold text-[#0F0D0C] mb-2">
              Bir kısmı maaşın, kalanı şirketin ham kârı
            </p>
            <p className="text-sm leading-relaxed text-[#3E3A35]">
              O 100 TL’nin bir kısmı sana <strong>maaş + sigorta</strong> olarak ayrılır. Geri
              kalanı şirket kasasına <strong>ham kâr (FAVÖK)</strong> diye yazılır; makine yıpranma
              payı, banka faizi ve kurumlar vergisi daha sonra bu paydan ödenir. Yine de dev
              şirketlerde vergi sonrası <strong>Temiz Net Kâr</strong> bile devasa kalır.
            </p>
          </div>

          <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C] p-5">
            <p className="font-poster text-2xl font-bold text-[#CC1414] mb-1">
              3. ZAMANIN ÇALINIR
            </p>
            <p className="text-sm font-bold text-[#0F0D0C] mb-2">
              Maaşını öğleden önce çıkarırsın
            </p>
            <p className="text-sm leading-relaxed text-[#3E3A35]">
              Örneğin aşağıda seçili olan <strong>Zara (Inditex)</strong> örneğinde 100 TL’nin
              sadece <strong>34 TL</strong>’sini alıyorsan, 8 saatlik mesainin ilk{' '}
              <strong>2 saat 44 dakikasında</strong> (11:44’te) kendi maaşını zaten çıkardın.
              Akşama kadar kalan 5 saat 16 dakika şirketin kârıdır.
            </p>
          </div>
        </div>

        {/* Interactive 100 TL Visual Split Box */}
        <div className="bg-[#0F0D0C] text-[#F4EFE6] border-2 border-[#0F0D0C] p-5 sm:p-7 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-mono text-[#F87171] font-semibold">
                CANLI ÖRNEK · ÜRETTİĞİN HER 100 TL’Yİ GÖZÜNLE GÖR
              </p>
              <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F4EFE6] mt-0.5">
                {activeExample.label}: 100 TL nasıl bölünüyor?
              </h3>
            </div>
            <div
              role="group"
              aria-label="100 TL örneği seçimi"
              className="flex flex-wrap gap-2"
            >
              {BILL_EXAMPLES.map((item) => {
                const isActive = item.id === activeExample.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedExampleId(item.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#CC1414] border-[#CC1414] text-[#F4EFE6]'
                        : 'bg-[#1A1614] border-[#4A443D] text-[#D6CFC3] hover:border-[#F4EFE6]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 100 TL Split Visual Bar */}
          <div
            data-testid="explainer-100tl-bar"
            className="w-full h-14 flex border-2 border-[#F4EFE6] overflow-hidden mb-3"
            role="img"
            aria-label={`${activeExample.label}: 100 TL'nin ${activeExample.workerTl} TL'si işçiye (maaş ve sigorta), ${activeExample.bossTl} TL'si şirketin ham kârına gider`}
          >
            <div
              className="h-full bg-[#F4EFE6] text-[#0F0D0C] flex items-center justify-center px-3 font-poster text-lg sm:text-xl font-bold tabular-nums transition-all duration-200 overflow-hidden"
              style={{ width: `${activeExample.workerTl}%` }}
            >
              <span className="truncate">İŞÇİYE: {activeExample.workerTl} TL</span>
            </div>
            <div
              className="h-full bg-[#CC1414] text-[#F4EFE6] flex items-center justify-center px-3 font-poster text-lg sm:text-xl font-bold tabular-nums transition-all duration-200 overflow-hidden"
              style={{ width: `${activeExample.bossTl}%` }}
            >
              <span className="truncate">HAM KÂR: {activeExample.bossTl} TL</span>
            </div>
          </div>

          {/* Employer Gross Cost Clarification Trigger */}
          <div className="mb-3">
            <button
              type="button"
              aria-expanded={showCostTooltip}
              onClick={() => setShowCostTooltip((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FCA5A5] hover:text-[#F4EFE6] underline underline-offset-2 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>“İşçiye” yazan pay net maaş mı, sigorta dâhil mi?</span>
            </button>
            {showCostTooltip && (
              <p className="mt-2 p-3 bg-[#1A1614] border border-[#3A3430] text-xs text-[#DCD5C9] leading-relaxed">
                Bu tutar işverenin ödediği <strong>toplam brüt personel maliyetidir</strong> (SGK
                işveren/işçi primi ve gelir vergisi dâhil). Çalışanın eline geçen net maaş kesintiler
                sonrası bunun da altındadır; yani gerçek net pay daha da küçüktür.
              </p>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-sm text-[#DCD5C9]">
            <p className="leading-relaxed max-w-3xl">{activeExample.plainStory}</p>
            <p className="text-xs font-mono text-[#A89F93] shrink-0">
              Kaynak:{' '}
              <a
                href={getSourceUrl(activeExample.sourceId, activeExample.region)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-[#F4EFE6] hover:text-[#F87171] inline-flex items-center gap-1"
              >
                <span>{activeExample.source}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>

        {/* Collapsible Plain-Turkish Mini Glossary */}
        <div className="bg-[#F4EFE6] border-2 border-[#0F0D0C]">
          <button
            type="button"
            aria-expanded={glossaryOpen}
            onClick={() => setGlossaryOpen((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#DDD4C3]/60 transition-colors"
          >
            <div>
              <p className="text-xs font-mono text-[#CC1414] font-bold">
                KISA SÖZLÜK · 5 KAVRAM
              </p>
              <p className="font-poster text-xl font-bold text-[#0F0D0C]">
                Aşağıda göreceğin “FAVÖK, EBIT, Net Kâr, İşveren Maliyeti” ne demek? Tıkla, 1
                dakikada öğren
              </p>
            </div>
            <span className="text-[#0F0D0C] shrink-0" aria-hidden="true">
              {glossaryOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </span>
          </button>

          {glossaryOpen && (
            <div
              data-testid="plain-glossary-panel"
              className="px-5 pb-6 pt-4 border-t-2 border-[#0F0D0C] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {PLAIN_GLOSSARY.map((entry) => (
                <div key={entry.term} className="bg-[#E9E2D4] border border-[#0F0D0C] p-4">
                  <p className="font-bold text-sm text-[#0F0D0C] mb-1.5">{entry.term}</p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#3E3A35]">
                    {entry.meaning}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
