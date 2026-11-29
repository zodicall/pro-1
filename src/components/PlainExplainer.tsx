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
      'Masraflar çıktıktan sonra bir çalışanın emeğiyle kasaya giren her 100 TL’nin 34 TL’si çalışana (maaş + sigorta), 66 TL’si şirketin ilk kârına ayrılır. 8 saatlik iş gününün ilk 2 saat 44 dakikasında maaşın çıkar; saat 11:44’ten 17:00’ye kadar şirket kârı için çalışırsın. Vergi ve faiz düştükten sonraki Net Kâr bile tüm maaşlardan büyüktür.',
    source: 'Inditex 2025 Resmi Raporu (5,91 Mr € maaş · 11,27 Mr € ilk kâr · 6,22 Mr € net kâr)',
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
      'Türkiye’deki 4,9 milyon fabrika işçisi ürettiği her 100 TL’nin 49 TL’sini (maaş + sigorta) alıyor, 51 TL’si şirketin ilk kârına kalıyor. Yani öğle yemeği biter bitmez saat 12:56’dan akşam çıkışına kadar sadece şirket kârı için çalışılıyor.',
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
      'Avrupa’daki bir fabrika işçisi hem Türkiye’deki işçinin 3 katından fazla maaş alıyor hem de ürettiği her 100 TL’nin 59 TL’sini geri alabiliyor. Türkiye’de işçilik 3 kat ucuz olduğu halde şirketin aldığı pay Avrupa’dan 10 TL daha fazla.',
    source: 'Avrupa İstatistik Kurumu (Eurostat SBS 2023–2024)',
  },
];

const PLAIN_GLOSSARY = [
  {
    term: 'Emeğinle Oluşan 100 TL (Katma Değer)',
    meaning:
      'Bir dükkanın ya da fabrikanın sattığı maldan kumaş, elektrik, kira ve ham madde parasını düş. Geriye sadece çalışanların emeğiyle yaratılan yeni para kalır. Bu para yalnızca iki yere gider: İşçinin maaşına ve şirketin ilk kârına.',
  },
  {
    term: 'İlk Kâr (Muhasebe adı: FAVÖK)',
    meaning:
      'Ham madde ve işçi maaşları ödendikten sonra kasada kalan ilk büyük kârdır. Bunun tamamı patronun cebi değildir; şirket içinden makine yıpranması, banka faizi ve devlet vergisi de öder.',
  },
  {
    term: 'Fabrika Kârı (Muhasebe adı: EBIT)',
    meaning:
      'İlk kârdan sadece makinelerin ve binaların eskime (yenileme) payı düşüldükten sonra kalan tutardır. İşyerinin kendi işinden gerçekte ne kadar kazandığını gösterir.',
  },
  {
    term: 'Son Kâr (Muhasebe adı: Net Kâr)',
    meaning:
      'Banka faizleri, devlet vergisi ve tüm kesintiler ödendikten sonra en sonda kalan temiz kârdır. Yukarıdaki ve aşağıdaki hesaplayıcıda “Son Kâr (Net)” seçeneğine tıklayıp vergi sonrası tabloyu da kendin görebilirsin.',
  },
  {
    term: 'Maaş + Sigorta (İşveren Maliyeti)',
    meaning:
      'Sadece işçinin banka hesabına yatan net maaş değil; SGK primi ve gelir vergisi dâhil işverenin bir çalışan için ödediği toplam tutardır. Çalışanın cebine giren net maaş bunun da altındadır.',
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
      className="scroll-mt-16 py-14 lg:py-20 bg-[#EAE5DB] border-b border-[#D4CEC2]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#C9C2B5]">
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1.5">
              Başlamadan önce · 1 dakikada en sade anlatım
            </p>
            <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#181715] leading-[1.02]">
              Ekonomi bilmene gerek yok: Çalıştığın gün nasıl bölünüyor?
            </h2>
          </div>
          <p className="text-sm text-[#4F4B45] max-w-md leading-relaxed">
            Bilanço kelimelerini unut. Bir mağazada ya da fabrikada dönen hesap, aslında bir
            bakkalın akşam kasa sayması kadar basittir:
          </p>
        </div>

        {/* 3 Everyday-Language Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-6">
            <p className="font-mono text-xs font-semibold text-[#9E2A2B] mb-1.5">Adım 01</p>
            <h3 className="font-poster text-2xl font-bold text-[#181715] mb-2">
              Önce dükkanın masrafı çıkar
            </h3>
            <p className="text-sm leading-relaxed text-[#3F3C37]">
              Bir pantolon diktin, bir parça ürettin ya da kasada satış yaptın. Kumaş, elektrik,
              malzeme ve kira parasını düştüğünde geriye sadece senin emeğinle ortaya çıkan{' '}
              <strong className="text-[#181715]">100 TL</strong> kalır.
            </p>
          </div>

          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-6">
            <p className="font-mono text-xs font-semibold text-[#9E2A2B] mb-1.5">Adım 02</p>
            <h3 className="font-poster text-2xl font-bold text-[#181715] mb-2">
              Bu 100 TL ikiye bölünür
            </h3>
            <p className="text-sm leading-relaxed text-[#3F3C37]">
              Bir bölümü senin <strong className="text-[#181715]">maaşın ve sigortan</strong> olur.
              Kalanı şirkete <strong className="text-[#181715]">ilk kâr</strong> olarak yazılır.
              Şirket bunun içinden makine yenileme, banka faizi ve vergi de öder — ama dev
              şirketlerde vergi sonrası <strong className="text-[#181715]">son kâr (Net Kâr)</strong>{' '}
              bile devasa kalır.
            </p>
          </div>

          <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-6">
            <p className="font-mono text-xs font-semibold text-[#9E2A2B] mb-1.5">Adım 03</p>
            <h3 className="font-poster text-2xl font-bold text-[#181715] mb-2">
              Saat hesabı buradan çıkar
            </h3>
            <p className="text-sm leading-relaxed text-[#3F3C37]">
              Örneğin aşağıdaki <strong className="text-[#181715]">Zara (Inditex)</strong> örneğinde
              100 TL’nin <strong className="text-[#181715]">34 TL</strong>’si işçiye gidiyor. 8
              saatlik mesainin %34’ü <strong className="text-[#181715]">2 saat 44 dakika</strong>{' '}
              eder: 09:00’da başlayınca saat <strong className="text-[#9E2A2B]">11:44</strong>’te
              kendi maaşını çoktan çıkardın.
            </p>
          </div>
        </div>

        {/* Interactive 100 TL Visual Split Box */}
        <div className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 sm:p-7 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-mono text-[#D47A72] font-medium">
                Canlı örnek · Ürettiğin her 100 TL’yi gözünle gör
              </p>
              <h3 className="font-poster text-2xl sm:text-3xl font-bold text-[#F3EFE7] mt-0.5">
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
                        ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#F3EFE7]'
                        : 'bg-[#201E1C] border-[#3F3B36] text-[#D2CCC2] hover:border-[#F3EFE7]'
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
            className="w-full h-14 flex border border-[#3F3B36] overflow-hidden mb-3"
            role="img"
            aria-label={`${activeExample.label}: 100 TL'nin ${activeExample.workerTl} TL'si işçiye (maaş ve sigorta), ${activeExample.bossTl} TL'si şirketin ilk kârına gider`}
          >
            <div
              className="h-full bg-[#F3EFE7] text-[#181715] flex items-center justify-center px-3 font-poster text-lg sm:text-xl font-bold tabular-nums transition-all duration-200 overflow-hidden"
              style={{ width: `${activeExample.workerTl}%` }}
            >
              <span className="truncate">İŞÇİYE: {activeExample.workerTl} TL</span>
            </div>
            <div
              className="h-full bg-[#9E2A2B] text-[#F3EFE7] flex items-center justify-center px-3 font-poster text-lg sm:text-xl font-bold tabular-nums transition-all duration-200 overflow-hidden"
              style={{ width: `${activeExample.bossTl}%` }}
            >
              <span className="truncate">ŞİRKET KÂRI: {activeExample.bossTl} TL</span>
            </div>
          </div>

          {/* Employer Gross Cost Clarification Trigger */}
          <div className="mb-3">
            <button
              type="button"
              aria-expanded={showCostTooltip}
              onClick={() => setShowCostTooltip((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D47A72] hover:text-[#F3EFE7] underline underline-offset-2 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>“İşçiye” yazan pay elime geçen net maaş mı, sigorta dâhil mi?</span>
            </button>
            {showCostTooltip && (
              <p className="mt-2 p-3 bg-[#201E1C] border border-[#322E2A] text-xs text-[#D2CCC2] leading-relaxed">
                Bu tutar işverenin ödediği <strong>toplam brüt personel maliyetidir</strong> (SGK
                primi ve gelir vergisi dâhil). Banka hesabına yatan net maaş kesintiler sonrası
                bunun da altındadır; yani gerçek net payın daha da küçüktür.
              </p>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-sm text-[#D2CCC2]">
            <p className="leading-relaxed max-w-3xl">{activeExample.plainStory}</p>
            <p className="text-xs font-mono text-[#969086] shrink-0">
              Kaynak:{' '}
              <a
                href={getSourceUrl(activeExample.sourceId, activeExample.region)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
              >
                <span>{activeExample.source}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </p>
          </div>

          {/* Reflective Protest Prompt */}
          <p className="mt-4 pt-3.5 border-t border-[#2F2C29] text-xs sm:text-sm text-[#D47A72] font-medium">
            Kendine sor: Akşam eve yorgun döndüğünde, o yorgunluğun kaç saati senin cebine, kaç
            saati şirketin kasasına yazıldı?
          </p>
        </div>

        {/* Collapsible Plain-Turkish Mini Glossary */}
        <div className="bg-[#FAF8F3] border border-[#D4CEC2]">
          <button
            type="button"
            aria-expanded={glossaryOpen}
            onClick={() => setGlossaryOpen((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F5F2EB] transition-colors"
          >
            <div>
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold">
                Kısa sözlük · 5 temel kelime
              </p>
              <p className="font-poster text-xl font-bold text-[#181715]">
                Raporda geçen “FAVÖK, EBIT, Net Kâr, İşveren Maliyeti” tam olarak ne demek?
              </p>
            </div>
            <span className="text-[#181715] shrink-0" aria-hidden="true">
              {glossaryOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </span>
          </button>

          {glossaryOpen && (
            <div
              data-testid="plain-glossary-panel"
              className="px-5 pb-6 pt-4 border-t border-[#D4CEC2] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {PLAIN_GLOSSARY.map((entry) => (
                <div key={entry.term} className="bg-[#F5F2EB] border border-[#DDD7CB] p-4">
                  <p className="font-bold text-sm text-[#181715] mb-1.5">{entry.term}</p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#3F3C37]">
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
