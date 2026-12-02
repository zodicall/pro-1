import { useEffect, useState } from 'react';
import type { ProfitRealityLens } from './data/blackBoxRealityData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ShockReelSection } from './components/ShockReelSection';
import { WorkdayCalculator } from './components/WorkdayCalculator';
import { EvidenceHub, type EvidenceTabId } from './components/EvidenceHub';
import { ProtestActionSection } from './components/ProtestActionSection';
import { MethodologyFooter } from './components/MethodologyFooter';

export default function App() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>('inditex');
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTabId>('companies');
  const [realityLens, setRealityLens] = useState<ProfitRealityLens>('all');
  const [macroView, setMacroView] = useState<'sectors' | 'finance'>('sectors');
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

  const handleJumpToEvidence = (opts: {
    tab: EvidenceTabId;
    realityLens?: ProfitRealityLens;
    macroView?: 'sectors' | 'finance';
  }) => {
    setEvidenceTab(opts.tab);
    if (opts.realityLens) setRealityLens(opts.realityLens);
    if (opts.macroView) setMacroView(opts.macroView);
    const hub = document.getElementById('kanit-arsivi');
    if (hub) {
      hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#181715]">
      <Header scrollProgress={scrollProgress} />

      <main>
        {/* Beat 01: Opening Shock & Live Boss Clock (Dark) */}
        <HeroSection onSelectPresetForCalculator={setSelectedBenchmarkId} />

        {/* Beat 02: 6 High-Contrast Outrage Poster Cards + 100 TL Bar (Paper) */}
        <ShockReelSection onJumpToEvidence={handleJumpToEvidence} />

        {/* Beat 03: Personal Lifetime Bill & PNG Poster Generator (Warm Paper) */}
        <WorkdayCalculator
          selectedBenchmarkId={selectedBenchmarkId}
          onChangeBenchmarkId={setSelectedBenchmarkId}
        />

        {/* Beat 04: All 5 Deep-Dive Visual Explorers in One Compact Tabbed Archive (Dark) */}
        <EvidenceHub
          activeTab={evidenceTab}
          onChangeTab={setEvidenceTab}
          realityLens={realityLens}
          onChangeRealityLens={setRealityLens}
          macroView={macroView}
          onChangeMacroView={setMacroView}
          onSendToCalculator={setSelectedBenchmarkId}
        />

        {/* Beat 05: Crisp Closing Punch & 1-Click Share (Warm Paper) */}
        <ProtestActionSection onJumpToEvidence={handleJumpToEvidence} />
      </main>

      <MethodologyFooter />
    </div>
  );
}
