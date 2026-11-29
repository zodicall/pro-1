import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { EXCHANGE_RATES } from '../data/reportData';

export function MethodologyFooter() {
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <footer className="bg-[#F4EFE6] text-[#0F0D0C]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
        {/* Methodology Disclosure Accordion */}
        <div className="border-2 border-[#0F0D0C] bg-[#E9E2D4] mb-10">
          <button
            type="button"
            aria-expanded={showMethodology}
            onClick={() => setShowMethodology((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#DDD4C3] transition-colors"
          >
            <div>
              <p className="text-xs font-mono text-[#CC1414] font-bold">
                KANIT VE RESMİ KAYNAKLAR
              </p>
              <p className="font-poster text-xl font-bold text-[#0F0D0C]">
                Bu sayılar nereden geliyor? (Resmi kurumlar, döviz kurları ve sıfır tahmin kuralı)
              </p>
            </div>
            <span className="text-[#0F0D0C] shrink-0" aria-hidden="true">
              {showMethodology ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </span>
          </button>

          {showMethodology && (
            <div className="px-5 pb-6 pt-4 border-t-2 border-[#0F0D0C] bg-[#F4EFE6] grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-3 text-xs sm:text-sm leading-relaxed text-[#262320]">
                <p>
                  <strong className="text-[#0F0D0C]">1. Sadece Resmi Kayıtlar Kullanıldı:</strong>{' '}
                  Bu sitedeki tek bir sayı bile tahmini değildir. Tüm veriler Avrupa İstatistik
                  Kurumu (Eurostat), Fransa İstatistik Kurumu (INSEE), Türkiye İstatistik Kurumu
                  (TÜİK 2025), Merkez Bankası (TCMB 2025), İSO 500 2025 ve şirketlerin devlete
                  verdiği resmi 2025 gelir tablolarından (KAP / IFRS) alınmıştır.
                </p>
                <p>
                  <strong className="text-[#0F0D0C]">2. Enflasyon ve Kur Hesabı:</strong> Türkiye
                  borsasındaki şirketlerin 2025 tabloları enflasyon düzeltmesine (TMS 29) göre
                  hazırlanmıştır. Türk Lirası rakamların Euro karşılıkları Merkez Bankası’nın 2025
                  resmi yıllık ortalama kuru (1 € = 44,7141 TL) ile çevrilmiştir.
                </p>
                <p>
                  <strong className="text-[#0F0D0C]">3. Saklanan Veri İçin Uydurma Yok:</strong>{' '}
                  Resmi istatistiklerde gizli tutulan alanlar veya işçi maaşını raporunda açıklamayan
                  17 şirket için hiçbir tahminde bulunulmamış, doğrudan “açıklanmadı” diye
                  gösterilmiştir.
                </p>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-mono font-bold text-[#0F0D0C] mb-2">
                  Kullanılan Resmi 2025 Döviz Kurları
                </p>
                <div className="overflow-x-auto border-2 border-[#0F0D0C]">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#0F0D0C] font-mono text-[#F4EFE6]">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Kur Çifti</th>
                        <th className="py-2 px-3 font-semibold">2025</th>
                        <th className="py-2 px-3 font-semibold">2024</th>
                        <th className="py-2 px-3 font-semibold">Kaynak</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C9C0B0] font-mono tabular-nums">
                      {EXCHANGE_RATES.map((row) => (
                        <tr key={row.pair}>
                          <td className="py-2 px-3 font-sans font-semibold text-[#0F0D0C]">
                            {row.pair}
                          </td>
                          <td className="py-2 px-3 text-[#0F0D0C] font-bold">{row.rate2025}</td>
                          <td className="py-2 px-3 text-[#4D4842]">{row.rate2024}</td>
                          <td className="py-2 px-3 font-sans text-[#4D4842]">{row.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Clean Archival Footer Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t-2 border-[#0F0D0C]">
          <div>
            <p className="font-poster text-2xl font-bold text-[#0F0D0C]">ARTI DEĞER</p>
            <p className="text-xs text-[#4D4842] mt-0.5">
              2025 Türkiye ve Avrupa Emek – Kâr Gerçekleri · Herkes İçin Sadeleştirilmiş Resmi Veri Dosyası
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/assets/aistudio/AB-TR-Personel-Maliyeti-Karlilik-Analizi-2025_fd2d626f.txt"
              download="AB-TR-Personel-Maliyeti-Karlilik-Analizi-2025.txt"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold border-2 border-[#0F0D0C] text-[#0F0D0C] hover:bg-[#0F0D0C] hover:text-[#F4EFE6] transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Tüm Ham Raporu İndir (.txt)
            </a>
            <a
              href="#ust"
              className="text-xs font-bold text-[#4D4842] hover:text-[#CC1414] underline underline-offset-4 whitespace-nowrap"
            >
              Başa Dön
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
