import type { ProfitRealityLens } from '../data/blackBoxRealityData';
import { ConfrontationQuiz } from './ConfrontationQuiz';
import { CorporateDossier } from './CorporateDossier';
import { FinanceDrainSection } from './FinanceDrainSection';
import { MacroAtlas } from './MacroAtlas';
import { MythBusterAndBlackout } from './MythBusterAndBlackout';
import { ProfitRealityPanel } from './ProfitRealityPanel';

export type EvidenceTabId = 'companies' | 'reality' | 'blackout' | 'macro' | 'quiz';

interface EvidenceHubProps {
  activeTab: EvidenceTabId;
  onChangeTab: (tab: EvidenceTabId) => void;
  realityLens: ProfitRealityLens;
  onChangeRealityLens: (lens: ProfitRealityLens) => void;
  macroView: 'sectors' | 'finance';
  onChangeMacroView: (view: 'sectors' | 'finance') => void;
  onSendToCalculator: (companyId: string) => void;
}

const HUB_TABS: { id: EvidenceTabId; label: string; count: string }[] = [
  { id: 'companies', label: '13 Dev Şirket', count: '13' },
  { id: 'reality', label: 'Nakit, Vergi & CEO', count: '4 Grafik' },
  { id: 'blackout', label: '17 Gizleyen & 5 Bahane', count: '17+5' },
  { id: 'macro', label: 'TR vs AB & Faiz', count: '27' },
  { id: 'quiz', label: '3 Soruda Test', count: '3' },
];

export function EvidenceHub({
  activeTab,
  onChangeTab,
  realityLens,
  onChangeRealityLens,
  macroView,
  onChangeMacroView,
  onSendToCalculator,
}: EvidenceHubProps) {
  return (
    <section
      id="kanit-arsivi"
      className="scroll-mt-14 py-12 lg:py-16 bg-[#171615] text-[#F3EFE7] border-b border-[#2F2C29]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Compact Hub Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#2F2C29]">
          <div>
            <p className="text-xs font-mono text-[#D47A72] font-semibold mb-1">
              03 · DERİN KANIT ARŞİVİ · TEK YERDE TÜM RESMİ GRAFİKLER
            </p>
            <h2 className="font-poster text-3xl sm:text-5xl font-bold text-[#F3EFE7] leading-[1.0]">
              Şirket şirket, kuruşu kuruşuna aç ve bak.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#C4BEB3] max-w-md">
            Uzun uzun kaydırmak yok. Görmek istediğin dosyayı aşağıdaki sekmelerden tek tıkla aç.
          </p>
        </div>

        {/* 5 Crisp Visual Archive Tabs */}
        <div
          role="tablist"
          aria-label="Kanıt arşivi sekmeleri"
          className="flex flex-wrap gap-2 mb-6"
        >
          {HUB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-testid={`evidence-tab-${tab.id}`}
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-[13px] font-semibold border transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                    : 'bg-[#201E1C] border-[#383430] text-[#D2CCC2] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 ${
                    isActive
                      ? 'bg-[#7D2021] text-[#FAF8F3]'
                      : 'bg-[#171615] text-[#969086]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Panel Container */}
        <div data-testid={`evidence-panel-${activeTab}`}>
          {activeTab === 'companies' && (
            <div className="bg-[#F5F2EB] text-[#181715] border border-[#302D2A] p-4 sm:p-6">
              <CorporateDossier
                embedded
                onSendToCalculator={onSendToCalculator}
                onOpenProfitReality={() => {
                  onChangeTab('reality');
                  onChangeRealityLens('all');
                }}
              />
            </div>
          )}

          {activeTab === 'reality' && (
            <div className="bg-[#1B1917] text-[#F3EFE7] border border-[#302D2A] p-4 sm:p-6">
              <ProfitRealityPanel
                controlledLens={realityLens}
                onLensChange={onChangeRealityLens}
              />
            </div>
          )}

          {activeTab === 'blackout' && (
            <MythBusterAndBlackout
              embedded
              activeBlackBoxTab="blackout"
              onChangeBlackBoxTab={(tab) => {
                if (tab === 'reality') {
                  onChangeTab('reality');
                }
              }}
            />
          )}

          {activeTab === 'macro' && (
            <div className="bg-[#F5F2EB] text-[#181715] border border-[#302D2A] p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4CEC2]">
                <div className="inline-flex border border-[#C9C2B5] bg-[#EAE5DB]" role="group" aria-label="Makro görünüm seçimi">
                  <button
                    type="button"
                    data-testid="macro-subtab-sectors"
                    aria-pressed={macroView === 'sectors'}
                    onClick={() => onChangeMacroView('sectors')}
                    className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      macroView === 'sectors'
                        ? 'bg-[#181715] text-[#F3EFE7]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    TR vs Avrupa (27 İş Kolu)
                  </button>
                  <button
                    type="button"
                    data-testid="macro-subtab-finance"
                    aria-pressed={macroView === 'finance'}
                    onClick={() => onChangeMacroView('finance')}
                    className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      macroView === 'finance'
                        ? 'bg-[#9E2A2B] text-[#FAF8F3]'
                        : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
                    }`}
                  >
                    İSO 500 Banka Faizi (%85)
                  </button>
                </div>
                <p className="text-xs font-mono text-[#6E6962]">
                  TÜİK 2025 · Eurostat SBS · İSO 500 &amp; TCMB Resmi Kayıtları
                </p>
              </div>

              {macroView === 'sectors' ? <MacroAtlas embedded /> : <FinanceDrainSection embedded />}
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="bg-[#F5F2EB] text-[#181715] border border-[#302D2A] p-4 sm:p-6">
              <ConfrontationQuiz embedded />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
