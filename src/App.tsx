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
import { MythBusterAndBlackout } from './components/MythBusterAndBlackout';
import { MethodologyFooter } from './components/MethodologyFooter';

export default function App() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>('inditex');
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
    <div className="min-h-screen bg-[#F4EFE6] text-[#0F0D0C]">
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
          kicker="GERÇEK 01 · TÜRKİYE VE AVRUPA FARKI"
          statement="TÜRKİYE İŞÇİSİ AVRUPA’NIN ÜÇTE BİRİ MALİYETLE ÇALIŞIYOR — AMA ÜRETTİĞİ 100 TL’DEN DAHA AZ PAY ALIYOR."
          subline="Türkiye fabrikalarında 100 TL’nin 49 TL’si işçiye, 51 TL’si patrona kalıyor. Avrupa’da ise 59 TL işçiye, 41 TL patrona."
        />

        <MacroAtlas />

        <CorporateDossier onSendToCalculator={setSelectedBenchmarkId} />

        <PosterBanner
          variant="ink"
          kicker="GERÇEK 02 · ZAM YAPAMAYIZ YALANI"
          statement="“ZAM YAPARSAK BATARIZ” DİYENLER, KAZANDIKLARI HER 100 TL KÂRIN 85 TL’SİNİ BANKALARA FAİZ DİYE VERDİ."
          subline="Türkiye’nin en büyük 500 fabrikası (İSO 500, 2025): Kazanılan kârın %84,9’u işçiye değil, bankalara faiz olarak gitti."
        />

        <FinanceDrainSection />

        <MythBusterAndBlackout />
      </main>

      <MethodologyFooter />
    </div>
  );
}
