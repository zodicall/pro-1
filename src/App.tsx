import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PlainExplainer } from './components/PlainExplainer';
import { ConfrontationQuiz } from './components/ConfrontationQuiz';
import { PosterBanner } from './components/PosterBanner';
import { WorkdayCalculator } from './components/WorkdayCalculator';
import { MacroAtlas } from './components/MacroAtlas';
import { CorporateDossier } from './components/CorporateDossier';
import { FinanceDrainSection } from './components/FinanceDrainSection';
import { MythBusterAndBlackout, type BlackBoxTabId } from './components/MythBusterAndBlackout';
import { ProtestActionSection } from './components/ProtestActionSection';
import { MethodologyFooter } from './components/MethodologyFooter';

export default function App() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>('inditex');
  const [karaKutuTab, setKaraKutuTab] = useState<BlackBoxTabId>('blackout');
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#181715]">
      <Header scrollProgress={scrollProgress} />

      <main>
        <HeroSection onSelectPresetForCalculator={setSelectedBenchmarkId} />

        <PlainExplainer />

        <ConfrontationQuiz />

        <WorkdayCalculator
          selectedBenchmarkId={selectedBenchmarkId}
          onChangeBenchmarkId={setSelectedBenchmarkId}
        />

        <PosterBanner
          variant="crimson"
          kicker="Gerçek 01 · Türkiye ve Avrupa farkı"
          statement="Türkiye işçisi Avrupa’nın üçte biri maliyetle çalışıyor — ama ürettiği her 100 TL’den daha az pay alıyor."
          subline="Türkiye fabrikalarında ürettiğin her 100 TL’nin 49 TL’si işçiye (maaş ve sigorta), 51 TL’si şirketin ilk kârına kalıyor. Avrupa’da ise 59 TL işçiye, 41 TL şirkete."
          question="Soru: İşçilik 3 kat ucuzsa, aradaki bu fark kimin cebinde kalıyor?"
        />

        <MacroAtlas />

        <CorporateDossier
          onSendToCalculator={setSelectedBenchmarkId}
          onOpenProfitReality={() => setKaraKutuTab('reality')}
        />

        <PosterBanner
          variant="ink"
          kicker="Gerçek 02 · “Zam yaparsak batarız” sözü"
          statement="“İşçiye zam verecek para yok” denilen 2025’te, en büyük 500 fabrikanın kârının %85’i bankalara faiz diye gitti."
          subline="İSO 500 resmi kayıtlarına göre 500 dev fabrikanın üretimden kazandığı her 100 TL kârın 85 TL’sini işçiler değil, bankalar faiz olarak aldı."
          question="Soru: Bankalara 85 TL ödenirken, kemer sıkma faturası neden hep çalışana kesiliyor?"
        />

        <FinanceDrainSection />

        <MythBusterAndBlackout
          activeBlackBoxTab={karaKutuTab}
          onChangeBlackBoxTab={setKaraKutuTab}
        />

        <ProtestActionSection />
      </main>

      <MethodologyFooter />
    </div>
  );
}
