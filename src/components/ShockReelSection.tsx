import { useState } from 'react';
import { ArrowDownRight, ChevronDown, ChevronUp, ExternalLink, HelpCircle } from 'lucide-react';
import type { ProfitRealityLens } from '../data/blackBoxRealityData';
import { getSourceUrl } from '../data/sourceLinks';
import type { EvidenceTabId } from './EvidenceHub';

interface ShockReelSectionProps {
  onJumpToEvidence: (opts: {
    tab: EvidenceTabId;
    realityLens?: ProfitRealityLens;
    macroView?: 'sectors' | 'finance';
  }) => void;
}

const BILL_EXAMPLES = [
  {
    id: 'zara',
    sourceId: 'inditex',
    region: 'EU' as const,
    label: 'Zara (Inditex)',
    workerTl: 34,
    bossTl: 66,
    punchline: 'Saat 11:44’te maaşın çıkıyor — akşama kadar patrona çalışıyorsun.',
    source: 'Inditex 2025 Raporu',
  },
  {
    id: 'tr-fabrika',
    sourceId: 'tr-imalat',
    region: 'TR' as const,
    label: 'Türkiye Fabrikası',
    workerTl: 49,
    bossTl: 51,
    punchline: '4,9 milyon fabrika işçisinde öğlen 12:56’dan sonra kâr patronun.',
    source: 'TÜİK 2025 Sanayi',
  },
  {
    id: 'ab-fabrika',
    sourceId: 'eurostat',
    region: 'EU' as const,
    label: 'Avrupa Fabrikası',
    workerTl: 59,
    bossTl: 41,
    punchline: 'Avrupa’da işçi hem 3 kat fazla maaş alıyor hem ürettiğinden 10 TL fazla pay alıyor.',
    source: 'Eurostat SBS',
  },
];

const QUICK_GLOSSARY = [
  {
    term: 'İlk Kâr (FAVÖK)',
    meaning: 'Ham madde ve işçi maaşları çıktıktan sonra kasada kalan ilk büyük kâr (vergi ve faiz öncesi).',
  },
  {
    term: 'Son Kâr (Net Kâr)',
    meaning: 'Banka faizi ve vergi ödendikten sonra kalan temiz kâr.',
  },
  {
    term: 'Maaş + Sigorta',
    meaning: 'İşverenin ödediği toplam brüt maliyet. Eline geçen net maaş bunun da altındadır.',
  },
];

export function ShockReelSection({ onJumpToEvidence }: ShockReelSectionProps) {
  const [selectedBillId, setSelectedBillId] = useState<string>('zara');
  const [showGlossary, setShowGlossary] = useState<boolean>(false);

  const activeBill = BILL_EXAMPLES.find((b) => b.id === selectedBillId) ?? BILL_EXAMPLES[0];

  return (
    <section
      id="vurgunlar"
      className="scroll-mt-14 py-10 lg:py-14 bg-[#F5F2EB] text-[#181715] border-b border-[#D4CEC2]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Tight High-Impact Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-5 mb-6 border-b border-[#D4CEC2]">
          <div>
            <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-1">
              01 · 30 SANİYEDE GERÇEK TABLO · 2025 RESMİ KAYITLARI
            </p>
            <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#181715] leading-[0.98]">
              Sana “para yok” derken kasada ne oluyor?
            </h2>
          </div>
          <p className="text-sm text-[#4F4B45] max-w-sm">
            6 resmi gerçek, sıfır tahmin. İstediğin karta tıkla, belgesini ve tüm şirketleri aç.
          </p>
        </div>

        {/* 6 High-Contrast Visual Outrage Poster Cards */}
        <div
          data-testid="shock-reel-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"
        >
          {/* CARD 1: ZARA */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  01 · ZARA (INDITEX)
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  2 KATI
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                Net kâr bile 162 bin işçinin maaşını geçti
              </h3>

              <div className="space-y-2 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div>
                  <div className="flex justify-between text-[#C4BEB3] mb-0.5">
                    <span>162 bin işçi (tüm maaşlar)</span>
                    <span className="text-[#F3EFE7] font-semibold">5,91 Mr €</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#6E6962]" style={{ width: '52%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[#F3EFE7] mb-0.5">
                    <span>Vergi sonrası net kâr</span>
                    <span className="font-bold">6,22 Mr €</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#EAE5DB]" style={{ width: '55%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[#D47A72] mb-0.5">
                    <span>İlk kâr (FAVÖK)</span>
                    <span className="font-bold">11,27 Mr €</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">100 € üretimin 66 €’su şirkete kaldı.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'companies' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                13 Dev <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 2: CEO 381x */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  02 · CEO vs. İŞÇİ
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  381 KATI
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                1 işçinin 381 yıllık emeğini CEO 1 yılda aldı
              </h3>

              <div className="space-y-2 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[#F3EFE7]">Carrefour CEO</span>
                    <span className="text-[#D47A72] font-bold">381x · 9,16 Mn €</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '96%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[#F3EFE7]">Zara (Inditex) CEO</span>
                    <span className="text-[#D47A72] font-bold">318x · 11,55 Mn €</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '80%' }} />
                  </div>
                </div>
                <div className="h-5 w-full border border-dashed border-[#9E2A2B] bg-[#9E2A2B]/15 px-2 flex items-center justify-between text-[10px] text-[#D47A72]">
                  <span>5 Türk Devi (Tüpraş, Ülker, Ford...)</span>
                  <span className="font-bold">CEO GİZLİ</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">Türkiye’de 5 devin hiçbiri CEO maaşını açıklamıyor.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'reality', realityLens: 'exec' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                CEO Tablosu <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 3: CASH TAX %3,98 */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  03 · GERÇEK VERGİ
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  %3,98
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                Maaşından peşin kesilirken devler %4 vergi ödedi
              </h3>

              <div className="space-y-2 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div className="flex justify-between text-[10px] text-[#969086]">
                  <span>Devlete nakit ödenen vergi</span>
                  <span className="text-[#F3EFE7]">│ Yasal %25</span>
                </div>
                {[
                  { name: 'Ford Otosan', pct: 3.98, label: '%3,98' },
                  { name: 'Tüpraş', pct: 9.0, label: '%9,00' },
                  { name: 'Ülker', pct: 16.82, label: '%16,82' },
                ].map((row) => (
                  <div key={row.name}>
                    <div className="flex justify-between mb-0.5">
                      <span className="text-[#F3EFE7]">{row.name}</span>
                      <span className="text-[#D47A72] font-bold">{row.label}</span>
                    </div>
                    <div className="relative h-2.5 bg-[#2B2825] w-full">
                      <div
                        className="h-full bg-[#9E2A2B]"
                        style={{ width: `${Math.max(10, (row.pct / 30) * 100)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-[#F3EFE7]"
                        style={{ left: '83.3%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">Kâr eden 4 Türk devi de yasal %25’in altında.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'reality', realityLens: 'tax' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                Vergi Karnesi <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 4: HOLDING INVOICES %102 */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  04 · HOLDİNG FATURASI
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  %102
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                Kâr işçiye değil, kendi holdingine fatura oldu
              </h3>

              <div className="space-y-2 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[#F3EFE7]">Ülker → Yıldız / pladis</span>
                    <span className="text-[#D47A72] font-bold">%102 · 4,97 Mr TL</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '98%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[#F3EFE7]">Ford → Ford / Koç</span>
                    <span className="text-[#D47A72] font-bold">%14,8 · 5,02 Mr TL</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#9E2A2B]" style={{ width: '16%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[#C4BEB3]">8 Avrupa Devi (Ana Holding)</span>
                    <span className="text-[#C4BEB3]">&lt;%1</span>
                  </div>
                  <div className="h-2.5 bg-[#2B2825] w-full">
                    <div className="h-full bg-[#6E6962]" style={{ width: '3%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">Ülker’de holding faturaları net kârı bile aştı.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'reality', realityLens: 'related' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                Faturalar <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 5: ISO 500 BANK INTEREST 85 TL */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  05 · İSO 500 FABRİKALARI
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  85 TL
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                “Zam yok” derken 100 TL kârın 85’i bankaya gitti
              </h3>

              <div className="space-y-2.5 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div className="flex justify-between">
                  <span className="text-[#D47A72] font-bold">Bankalara Faiz: 849 Mr TL</span>
                  <span className="text-[#C4BEB3]">Kalan: 15 TL</span>
                </div>
                <div className="h-7 w-full flex overflow-hidden border border-[#4A4640] text-xs font-bold">
                  <div
                    className="bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center"
                    style={{ width: '85%' }}
                  >
                    85 TL BANKAYA FAİZ
                  </div>
                  <div
                    className="bg-[#EAE5DB] text-[#171615] flex items-center justify-center"
                    style={{ width: '15%' }}
                  >
                    15
                  </div>
                </div>
                <p className="text-[10.5px] text-[#969086]">
                  152 dev fabrika faiz yüzünden zarar yazdı — faturayı işçi ödedi.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">Kârı eriten işçi maaşı değil, banka faizi.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'macro', macroView: 'finance' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                Faiz Grafiği <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 6: 17/30 HIDE PAYROLL + PAPER LOSS / REAL CASH */}
          <article className="bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono text-[#D47A72] font-semibold">
                  06 · KARARTMA &amp; NAKİT
                </span>
                <span className="font-poster text-3xl font-bold text-[#D47A72] tabular-nums leading-none">
                  17 / 30
                </span>
              </div>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] leading-tight mb-3">
                Kârı reklam edip işçi maaşını saklıyorlar
              </h3>

              <div className="space-y-2.5 font-mono text-[11px] tabular-nums bg-[#201E1C] border border-[#302D2A] p-3">
                <div className="flex justify-between">
                  <span className="text-[#C4BEB3]">13 Açıkladı</span>
                  <span className="text-[#D47A72] font-bold">17 Dev Gizledi</span>
                </div>
                <div className="grid grid-cols-15 gap-0.5" aria-hidden="true">
                  {Array.from({ length: 30 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2.5 block ${idx < 13 ? 'bg-[#6E6962]' : 'bg-[#9E2A2B]'}`}
                    />
                  ))}
                </div>
                <div className="pt-1 border-t border-[#302D2A] flex items-center justify-between text-[10.5px]">
                  <span className="text-[#D47A72]">Vestel: -31,1 Mr zarar</span>
                  <span className="text-[#EAE5DB] font-bold">Kasaya +8,28 Mr nakit</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2B2825]">
              <p className="text-xs text-[#C4BEB3]">Koç, Arçelik, Nestlé, H&amp;M maaşı gizliyor.</p>
              <button
                type="button"
                onClick={() => onJumpToEvidence({ tab: 'blackout' })}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#D47A72] hover:text-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                17 Liste <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* Compact 1-Strip Live 100 TL Split Explainer */}
        <div className="bg-[#FAF8F3] border border-[#D4CEC2] p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-[11px] font-mono text-[#9E2A2B] font-semibold">
                10 SANİYEDE ANLA · ÜRETTİĞİN HER 100 TL NASIL BÖLÜNÜYOR?
              </p>
              <p className="font-poster text-xl sm:text-2xl font-bold text-[#181715]">
                {activeBill.label}: {activeBill.punchline}
              </p>
            </div>

            <div role="group" aria-label="100 TL örneği seçimi" className="flex flex-wrap gap-1.5 shrink-0">
              {BILL_EXAMPLES.map((item) => {
                const isActive = item.id === activeBill.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedBillId(item.id)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#181715] border-[#181715] text-[#F3EFE7]'
                        : 'bg-[#F5F2EB] border-[#C9C2B5] text-[#181715] hover:border-[#181715]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            data-testid="explainer-100tl-bar"
            className="w-full h-11 flex border border-[#181715] overflow-hidden mb-2.5"
            role="img"
            aria-label={`${activeBill.label}: 100 TL'nin ${activeBill.workerTl} TL'si işçiye, ${activeBill.bossTl} TL'si şirkete`}
          >
            <div
              className="h-full bg-[#181715] text-[#F3EFE7] flex items-center justify-center px-3 font-poster text-base sm:text-lg font-bold tabular-nums transition-all duration-200 whitespace-nowrap"
              style={{ width: `${activeBill.workerTl}%` }}
            >
              İŞÇİYE: {activeBill.workerTl} TL
            </div>
            <div
              className="h-full bg-[#9E2A2B] text-[#FAF8F3] flex items-center justify-center px-3 font-poster text-base sm:text-lg font-bold tabular-nums transition-all duration-200 whitespace-nowrap"
              style={{ width: `${activeBill.bossTl}%` }}
            >
              ŞİRKETE: {activeBill.bossTl} TL
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6E6962]">
            <button
              type="button"
              aria-expanded={showGlossary}
              onClick={() => setShowGlossary((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[#9E2A2B] hover:text-[#181715] underline underline-offset-2"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Maaş + sigorta dâhil mi? (3 kelimelik kısa sözlük)</span>
              {showGlossary ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <a
              href={getSourceUrl(activeBill.sourceId, activeBill.region)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#181715] hover:text-[#9E2A2B] underline underline-offset-2 inline-flex items-center gap-1"
            >
              <span>Kaynak: {activeBill.source}</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {showGlossary && (
            <div className="mt-3 pt-3 border-t border-[#D4CEC2] grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {QUICK_GLOSSARY.map((item) => (
                <div key={item.term} className="bg-[#F5F2EB] border border-[#DDD7CB] p-3">
                  <p className="font-bold text-[#181715] mb-1">{item.term}</p>
                  <p className="text-[#4F4B45] leading-relaxed">{item.meaning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
