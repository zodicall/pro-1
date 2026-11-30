import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { EXCHANGE_RATES } from '../data/reportData';

export function MethodologyFooter() {
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <footer className="bg-[#F5F2EB] text-[#181715]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        {/* Methodology Disclosure Accordion */}
        <div className="border border-[#C9C2B5] bg-[#EAE5DB] mb-10">
          <button
            type="button"
            aria-expanded={showMethodology}
            onClick={() => setShowMethodology((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#E1DBD0] transition-colors"
          >
            <div>
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold">
                Kanıt ve Resmi Kaynaklar
              </p>
              <p className="font-poster text-xl font-bold text-[#181715]">
                Bu sayılar nereden geliyor? (Resmi kurumlar, döviz kurları ve sıfır tahmin kuralı)
              </p>
            </div>
            <span className="text-[#4F4B45] shrink-0" aria-hidden="true">
              {showMethodology ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </span>
          </button>

          {showMethodology && (
            <div className="px-5 pb-6 pt-4 border-t border-[#C9C2B5] bg-[#FAF8F3] grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-3 text-xs sm:text-sm leading-relaxed text-[#2C2A27]">
                <p>
                  <strong className="text-[#181715]">1. Sadece Resmi Kayıtlar Kullanıldı:</strong>{' '}
                  Bu sitedeki tek bir sayı bile tahmini değildir. Tüm veriler Avrupa İstatistik
                  Kurumu (Eurostat), Fransa İstatistik Kurumu (INSEE), Türkiye İstatistik Kurumu
                  (TÜİK 2025), Merkez Bankası (TCMB 2025), İSO 500 2025, GİB, KGK, OECD, EU Tax
                  Observatory, PCAOB, FRC, ESMA ve 13 dev şirketin bağımsız denetimden geçmiş 2025
                  KAP / IFRS / URD mali tablolarından alınmıştır.
                </p>
                <p>
                  <strong className="text-[#181715]">2. Enflasyon ve Kur Hesabı:</strong> Türkiye
                  borsasındaki şirketlerin 2025 tabloları enflasyon düzeltmesine (TMS 29) göre
                  hazırlanmıştır. Türk Lirası rakamların Euro karşılıkları Merkez Bankası’nın 2025
                  resmi yıllık ortalama kuru (1 € = 44,7141 TL) ile çevrilmiştir.
                </p>
                <p>
                  <strong className="text-[#181715]">3. Saklanan Veri İçin Uydurma Yok:</strong>{' '}
                  Resmi istatistiklerde gizli tutulan alanlar veya işçi maaşını raporunda açıklamayan
                  17 şirket için hiçbir tahminde bulunulmamış, doğrudan “açıklanmadı” diye
                  gösterilmiştir.
                </p>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-mono font-semibold text-[#181715] mb-2">
                  Kullanılan Resmi 2025 Döviz Kurları
                </p>
                <div className="overflow-x-auto border border-[#C9C2B5]">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#171615] font-mono text-[#F3EFE7]">
                      <tr>
                        <th className="py-2 px-3 font-medium">Kur Çifti</th>
                        <th className="py-2 px-3 font-medium">2025</th>
                        <th className="py-2 px-3 font-medium">2024</th>
                        <th className="py-2 px-3 font-medium">Kaynak</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD7CB] font-mono tabular-nums bg-[#FAF8F3]">
                      {EXCHANGE_RATES.map((row) => (
                        <tr key={row.pair}>
                          <td className="py-2 px-3 font-sans font-semibold text-[#181715]">
                            {row.pair}
                          </td>
                          <td className="py-2 px-3 text-[#181715] font-bold">{row.rate2025}</td>
                          <td className="py-2 px-3 text-[#4F4B45]">{row.rate2024}</td>
                          <td className="py-2 px-3 font-sans text-[#4F4B45]">{row.source}</td>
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#C9C2B5]">
          <div>
            <p className="font-poster text-2xl font-bold text-[#181715]">ARTI DEĞER</p>
            <p className="text-xs text-[#6E6962] mt-0.5">
              2025 Türkiye ve Avrupa Emek – Kâr Gerçekleri · Herkes İçin Sadeleştirilmiş Resmi Veri Dosyası
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/assets/aistudio/2025_Mali_Y_l__13_Dev__irket_B_t_nle_ik_Finansal_Analiz_Raporu_d5cd5a4f.pdf"
              download="2025-13-Dev-Sirket-Butunlesik-Finansal-Analiz-Raporu.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-[#FAF8F3] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              13 Dev Bütünleşik Rapor (PDF)
            </a>
            <a
              href="/assets/aistudio/AB-TR-Personel-Maliyeti-Karlilik-Analizi-2025_fd2d626f.txt"
              download="AB-TR-Personel-Maliyeti-Karlilik-Analizi-2025.txt"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#181715] text-[#181715] hover:bg-[#171615] hover:text-[#F3EFE7] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Ham Makro Rapor (.txt)
            </a>
            <a
              href="#ust"
              className="text-xs font-semibold text-[#4F4B45] hover:text-[#9E2A2B] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Başa Dön
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
