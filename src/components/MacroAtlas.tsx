import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { AUDITED_COMPANIES, MACRO_SECTORS, type MacroSector, type RegionCode } from '../data/reportData';
import { getSourceUrl } from '../data/sourceLinks';
import { filterAndSortMacroSectors, formatTrNumber, type MacroSortKey } from '../lib/surplusMath';

interface ScatterPoint {
  id: string;
  label: string;
  region: RegionCode;
  kind: 'İş Kolu' | 'Şirket';
  costEur: number;
  ratio: number;
  note: string;
  source: string;
}

const SCATTER_POINTS: ScatterPoint[] = [
  ...MACRO_SECTORS.filter((s) => s.avgCostEur !== null && s.id !== 'eu-c' && s.id !== 'tr-all').map(
    (s) => ({
      id: s.id,
      label: s.shortName,
      region: s.region,
      kind: 'İş Kolu' as const,
      costEur: s.avgCostEur!,
      ratio: s.payrollToGos,
      note: s.propagandaNote,
      source: s.source,
    })
  ),
  ...AUDITED_COMPANIES.filter(
    (c) =>
      c.costPerEmployeeEur !== null &&
      (c.payrollToEbitda !== null || c.payrollToEbit !== null) &&
      c.id !== 'bosch' &&
      c.id !== 'migros'
  ).map((c) => ({
    id: `co-${c.id}`,
    label: c.name.split(' ')[0],
    region: c.region,
    kind: 'Şirket' as const,
    costEur: c.costPerEmployeeEur!,
    ratio: c.payrollToEbitda ?? c.payrollToEbit!,
    note: c.critiqueBody,
    source: c.source,
  })),
];

export function MacroAtlas({ embedded = false }: { embedded?: boolean }) {
  const [activeTab, setActiveTab] = useState<'shares' | 'paradox'>('shares');
  const [regionFilter, setRegionFilter] = useState<'ALL' | RegionCode>('ALL');
  const [sortBy, setSortBy] = useState<MacroSortKey>('capital-desc');
  const [selectedSector, setSelectedSector] = useState<MacroSector>(MACRO_SECTORS[0]);
  const [selectedPoint, setSelectedPoint] = useState<ScatterPoint>(
    SCATTER_POINTS.find((p) => p.id === 'co-tupras') ?? SCATTER_POINTS[0]
  );

  const visibleSectors = filterAndSortMacroSectors(MACRO_SECTORS, regionFilter, sortBy);

  const svgW = 760;
  const svgH = 415;
  const padL = 68;
  const padR = 28;
  const padT = 36;
  const padB = 52;
  const maxCost = 140000;
  const maxBossShare = 80; // Out of 100 TL produced, up to 80 TL goes to company profit

  const getBossShareOf100 = (ratio: number) => (1 / (1 + ratio)) * 100;
  const mapX = (cost: number) => padL + (Math.min(cost, maxCost) / maxCost) * (svgW - padL - padR);
  const mapY = (bossShare: number) =>
    svgH - padB - (Math.min(bossShare, maxBossShare) / maxBossShare) * (svgH - padT - padB);

  const selectedBossPer1Tl = 1 / selectedSector.payrollToGos;

  const Wrapper = embedded ? 'div' : 'section';
  return (
    <Wrapper
      id="makro-atlas"
      className={
        embedded
          ? 'scroll-mt-20'
          : 'scroll-mt-16 py-16 lg:py-22 border-b border-[#D4CEC2] bg-[#F5F2EB]'
      }
    >
      <div className={embedded ? '' : 'max-w-[1200px] mx-auto px-4 sm:px-6'}>
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#D4CEC2]">
          <div className="max-w-2xl">
            {!embedded && (
              <p className="text-xs font-mono text-[#9E2A2B] font-semibold mb-2">
                03 · Türkiye ve Avrupa Karşılaştırması (Resmi Devlet Verileri)
              </p>
            )}
            <h3
              className={`font-poster font-bold text-[#181715] leading-[1.06] mb-2 ${
                embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl lg:text-5xl'
              }`}
            >
              Avrupa’da 100 TL’de 59 TL işçiye, Türkiye’de 49 TL
            </h3>
            <p className="text-xs sm:text-sm text-[#3F3C37] leading-relaxed">
              Türkiye’de işçi maliyeti Avrupa’nın üçte birinden düşük ama işçinin ürettiğinden aldığı
              pay da <strong>10 TL daha az</strong>. 27 resmi iş kolunu grafikte kıyasla.
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Karşılaştırma görünümleri"
            className="inline-flex border border-[#C9C2B5] bg-[#EAE5DB] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'shares'}
              onClick={() => setActiveTab('shares')}
              className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'shares'
                  ? 'bg-[#171615] text-[#F3EFE7]'
                  : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
              }`}
            >
              100 TL Kime Gidiyor?
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'paradox'}
              onClick={() => setActiveTab('paradox')}
              className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'paradox'
                  ? 'bg-[#171615] text-[#F3EFE7]'
                  : 'text-[#3F3C37] hover:bg-[#DDD7CB]'
              }`}
            >
              “Yüksek Maaş Batırır” İddiası
            </button>
          </div>
        </div>

        {activeTab === 'shares' ? (
          <div>
            {/* Filter & Sort Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Bölge filtresi">
                {(
                  [
                    { id: 'ALL', label: `Hepsi (${MACRO_SECTORS.length})` },
                    { id: 'TR', label: 'Sadece Türkiye (TÜİK 2025)' },
                    { id: 'EU', label: 'Sadece Avrupa (Eurostat)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={regionFilter === item.id}
                    onClick={() => setRegionFilter(item.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap ${
                      regionFilter === item.id
                        ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                        : 'bg-[#FAF8F3] border-[#C9C2B5] text-[#181715] hover:border-[#181715]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="macro-sort" className="text-xs font-semibold text-[#3F3C37]">
                  Sırala:
                </label>
                <select
                  id="macro-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as MacroSortKey)}
                  className="px-3 py-2 text-xs font-medium bg-[#FAF8F3] border border-[#C9C2B5] text-[#181715] focus:outline-none focus:border-[#181715]"
                >
                  <option value="capital-desc">Patronun Payı En Yüksek</option>
                  <option value="wage-desc">İşçi Maaşı En Yüksek</option>
                  <option value="ratio-asc">İşçinin Payı En Düşük</option>
                </select>
              </div>
            </div>

            {/* 2-Column Interactive Bar List + Selected Dossier Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-2.5">
                {/* Legend */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F4B45] pb-2.5 border-b border-[#D4CEC2]">
                  <span className="font-medium text-[#181715]">
                    Ayrıntısını görmek için herhangi bir iş koluna tıkla
                  </span>
                  <div className="flex items-center gap-4 font-mono">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-[#262422] inline-block" aria-hidden="true" />
                      İşçiye Kalan (TL)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-[#9E2A2B] inline-block" aria-hidden="true" />
                      Patrona Kalan (TL)
                    </span>
                  </div>
                </div>

                {visibleSectors.map((sector) => {
                  const isSelected = selectedSector.id === sector.id;
                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => setSelectedSector(sector)}
                      aria-pressed={isSelected}
                      className={`w-full text-left p-3.5 border transition-colors ${
                        isSelected
                          ? 'bg-[#EAE5DB] border-[#181715]'
                          : 'bg-[#FAF8F3] border-[#D4CEC2] hover:border-[#8C8478]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#9E2A2B]">
                            {sector.region === 'TR' ? 'Türkiye' : 'Avrupa'}
                          </span>
                          <span className="text-sm font-semibold text-[#181715]">{sector.name}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                          <span className="text-[#6E6962]">
                            {sector.avgCostTl
                              ? `Aylık ~${formatTrNumber(Math.round((sector.avgCostTl * 1000) / 12))} TL`
                              : sector.avgCostEur
                                ? `Yıllık ${formatTrNumber(sector.avgCostEur)} €`
                                : 'Ortalama maliyet açıklanmadı'}
                          </span>
                          <span className="font-semibold text-[#9E2A2B]">
                            Patrona {sector.isUpperBound ? 'en az ' : ''}
                            {formatTrNumber(sector.capitalSharePct, 0)} TL
                          </span>
                        </div>
                      </div>

                      {/* 100 TL Split Bar */}
                      <div className="w-full h-7 flex overflow-hidden border border-[#C9C2B5]">
                        <div
                          className="h-full bg-[#262422] text-[#F3EFE7] text-[11px] font-mono font-medium flex items-center pl-2.5 tabular-nums overflow-hidden"
                          style={{ width: `${sector.laborSharePct}%` }}
                        >
                          <span className="truncate">
                            İşçi: {sector.isUpperBound ? 'en çok ' : ''}
                            {formatTrNumber(sector.laborSharePct, 0)} TL
                          </span>
                        </div>
                        <div
                          className="h-full bg-[#9E2A2B] text-[#FAF8F3] text-[11px] font-mono font-semibold flex items-center justify-end pr-2.5 tabular-nums overflow-hidden"
                          style={{ width: `${sector.capitalSharePct}%` }}
                        >
                          <span className="truncate">
                            Patron: {sector.isUpperBound ? 'en az ' : ''}
                            {formatTrNumber(sector.capitalSharePct, 0)} TL
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sticky Right Sector Inspector */}
              <aside
                aria-label="Seçili iş kolu açıklaması"
                className="lg:col-span-4 lg:sticky lg:top-20 bg-[#171615] text-[#F3EFE7] border border-[#302D2A] p-6"
              >
                <p className="text-xs font-mono text-[#D47A72] font-medium mb-1">
                  {selectedSector.region === 'TR' ? 'Türkiye · TÜİK 2025' : 'Avrupa Birliği · Eurostat'}
                </p>
                <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] mb-4">
                  {selectedSector.name}
                </h3>

                {/* Calm Matte 100 TL Highlight Box */}
                <div className="bg-[#201E1C] border border-[#302D2A] p-4 mb-5">
                  <p className="text-[11px] font-mono text-[#969086] mb-1.5">
                    Bu iş kolunda üretilen her 100 TL’nin bölüşümü
                  </p>
                  <p className="font-poster text-xl sm:text-2xl font-bold tabular-nums text-[#F3EFE7]">
                    İşçiye {selectedSector.isUpperBound ? 'en fazla ' : ''}
                    {formatTrNumber(selectedSector.laborSharePct, 1)} TL
                    <span className="block text-[#D47A72] mt-0.5">
                      Patrona {selectedSector.isUpperBound ? 'en az ' : ''}
                      {formatTrNumber(selectedSector.capitalSharePct, 1)} TL
                    </span>
                  </p>
                </div>

                <dl className="divide-y divide-[#2B2825] text-sm mb-5">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#C4BEB3]">İşçi 1 TL alırken patrona kalan</dt>
                    <dd className="font-mono font-semibold text-[#D47A72] tabular-nums">
                      {selectedSector.isUpperBound ? 'en az ' : ''}
                      {formatTrNumber(selectedBossPer1Tl, 2)} TL
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#C4BEB3]">1 işçinin ortalama brüt maliyeti</dt>
                    <dd className="font-mono font-medium text-[#F3EFE7] tabular-nums text-right">
                      {selectedSector.avgCostTl ? (
                        <>
                          {formatTrNumber(Math.round((selectedSector.avgCostTl * 1000) / 12))} TL/ay
                          <span className="block text-xs text-[#969086]">
                            (Yıllık {formatTrNumber(selectedSector.avgCostEur ?? 0)} €)
                          </span>
                        </>
                      ) : selectedSector.avgCostEur ? (
                        `${formatTrNumber(selectedSector.avgCostEur)} € / yıl`
                      ) : (
                        'Açıklanmadı'
                      )}
                    </dd>
                  </div>
                  {selectedSector.employees && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#C4BEB3]">Toplam çalışan sayısı</dt>
                      <dd className="font-mono font-medium text-[#F3EFE7] tabular-nums">
                        {formatTrNumber(selectedSector.employees)} kişi
                      </dd>
                    </div>
                  )}
                  {selectedSector.gosTlBn && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#C4BEB3]">Patronların toplam ilk kârı</dt>
                      <dd className="font-mono font-medium text-[#F3EFE7] tabular-nums">
                        {formatTrNumber(selectedSector.gosTlBn, 1)} Milyar TL
                      </dd>
                    </div>
                  )}
                  {selectedSector.gosEurBn && !selectedSector.gosTlBn && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#C4BEB3]">Patronların toplam ilk kârı</dt>
                      <dd className="font-mono font-medium text-[#F3EFE7] tabular-nums">
                        {formatTrNumber(selectedSector.gosEurBn, 1)} Milyar €
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="pt-4 border-t border-[#2B2825]">
                  <p className="text-xs font-semibold text-[#D47A72] mb-1.5">Bu ne anlama geliyor?</p>
                  <p className="text-sm leading-relaxed text-[#D2CCC2] mb-3">
                    {selectedSector.propagandaNote}
                  </p>
                  <p className="text-[11px] font-mono text-[#969086]">
                    Kaynak:{' '}
                    <a
                      href={getSourceUrl(selectedSector.id, selectedSector.region)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
                    >
                      <span>
                        {selectedSector.source} ({selectedSector.refYear})
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  </p>
                </div>
              </aside>
            </div>
          </div>
        ) : (
          /* Tab 2: High-Wage Myth Buster Chart in Plain Language */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-[#FAF8F3] border border-[#D4CEC2] p-4 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-poster text-2xl font-bold text-[#181715]">
                    Yüksek maaş veren şirketler gerçekten batıyor mu?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3F3C37] mt-1 leading-relaxed">
                    <strong>Sağa gittikçe</strong> işçi maaşı artar, <strong>yukarı çıktıkça</strong>{' '}
                    üretilen her 100 TL’den patronun aldığı pay büyür. Noktalara tıkla:{' '}
                    <strong>En yüksek maaş ödeyenler (Tüpraş, BMW, İlaç)</strong> aynı zamanda en
                    çok kâr toplayan üst-sağ bölgede duruyor.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-[#181715]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#9E2A2B] inline-block" aria-hidden="true" />
                    Türkiye
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#262422] inline-block" aria-hidden="true" />
                    Avrupa
                  </span>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto min-w-[540px]"
                  role="img"
                  aria-label="Yüksek maaş ödeyen şirketlerin bile üretilen 100 TL'den çok büyük kâr payı aldığını gösteren grafik"
                >
                  {/* Top-left plain Y-axis caption */}
                  <text
                    x={padL}
                    y={18}
                    textAnchor="start"
                    className="fill-[#3F3C37] text-[11px] font-sans font-semibold"
                  >
                    ↑ Üretilen 100 TL’den Patrona Kalan Pay (Yukarı çıktıkça kâr büyür)
                  </text>

                  {/* Top-Right Quadrant highlight: High wage AND high boss share (>50 TL) */}
                  <rect
                    x={mapX(50000)}
                    y={padT}
                    width={svgW - padR - mapX(50000)}
                    height={mapY(50) - padT}
                    fill="#9E2A2B"
                    fillOpacity="0.09"
                  />
                  <text
                    x={svgW - padR - 8}
                    y={padT + 18}
                    textAnchor="end"
                    className="fill-[#7D2021] text-[10.5px] font-mono font-semibold"
                  >
                    Hem yüksek maaş hem yüksek patron kârı
                  </text>

                  {/* Horizontal 50 TL parity line */}
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={mapY(50)}
                    y2={mapY(50)}
                    stroke="#9E2A2B"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgW - padR - 6}
                    y={mapY(50) - 7}
                    textAnchor="end"
                    className="fill-[#9E2A2B] text-[10.5px] font-mono font-semibold"
                  >
                    50 TL’nin üstü: Patron işçiden fazla alıyor
                  </text>

                  {/* Y-axis gridlines & plain TL labels */}
                  {[0, 20, 40, 50, 60, 80].map((tick) => (
                    <g key={tick}>
                      <line
                        x1={padL}
                        x2={svgW - padR}
                        y1={mapY(tick)}
                        y2={mapY(tick)}
                        stroke="#DDD7CB"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={mapY(tick) + 4}
                        textAnchor="end"
                        className="fill-[#6E6962] text-[11px] font-mono"
                      >
                        {tick} TL
                      </text>
                    </g>
                  ))}

                  {/* X-axis gridlines & labels */}
                  {[0, 30000, 60000, 90000, 120000].map((tick) => (
                    <g key={tick}>
                      <line
                        x1={mapX(tick)}
                        x2={mapX(tick)}
                        y1={padT}
                        y2={svgH - padB}
                        stroke="#DDD7CB"
                        strokeWidth="1"
                      />
                      <text
                        x={mapX(tick)}
                        y={svgH - padB + 18}
                        textAnchor="middle"
                        className="fill-[#6E6962] text-[11px] font-mono"
                      >
                        {tick === 0 ? '0 €' : `${tick / 1000} Bin €`}
                      </text>
                    </g>
                  ))}

                  <text
                    x={(padL + svgW - padR) / 2}
                    y={svgH - 10}
                    textAnchor="middle"
                    className="fill-[#3F3C37] text-[11px] font-sans font-semibold"
                  >
                    1 İşçinin Yıllık Maliyeti (Euro) — Sağa Gittikçe Maaş Artar →
                  </text>

                  {/* Data points */}
                  {SCATTER_POINTS.map((point) => {
                    const cx = mapX(point.costEur);
                    const bossShare = getBossShareOf100(point.ratio);
                    const cy = mapY(bossShare);
                    const isSelected = selectedPoint.id === point.id;
                    const fillColor = point.region === 'TR' ? '#9E2A2B' : '#262422';
                    const showLabel =
                      isSelected ||
                      ['co-tupras', 'co-bmw', 'co-inditex', 'eu-c21', 'tr-14', 'tr-47', 'co-bayer', 'tr-20'].includes(
                        point.id
                      );
                    return (
                      <g
                        key={point.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${point.label}: yıllık ${formatTrNumber(point.costEur)} Euro, 100 TL'den patrona ${formatTrNumber(bossShare, 0)} TL`}
                        onClick={() => setSelectedPoint(point)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPoint(point);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {isSelected && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={13}
                            fill="none"
                            stroke="#9E2A2B"
                            strokeWidth="1.75"
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 7.5 : 5.5}
                          fill={fillColor}
                          stroke="#FAF8F3"
                          strokeWidth="1.5"
                        />
                        {showLabel && (
                          <text
                            x={cx > svgW - 130 ? cx - 10 : cx + 9}
                            y={cy + 4}
                            textAnchor={cx > svgW - 130 ? 'end' : 'start'}
                            className={`text-[11px] font-sans ${
                              isSelected ? 'fill-[#9E2A2B] font-bold' : 'fill-[#181715] font-medium'
                            }`}
                          >
                            {point.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Selected Scatter Point Detail Panel */}
            <aside className="lg:col-span-4 bg-[#171615] text-[#F3EFE7] p-6 border border-[#302D2A]">
              <p className="text-xs font-mono text-[#D47A72] font-medium mb-1">
                {selectedPoint.region === 'TR' ? 'Türkiye' : 'Avrupa'} · {selectedPoint.kind}
              </p>
              <h3 className="font-poster text-2xl font-bold text-[#F3EFE7] mb-4">
                {selectedPoint.label}
              </h3>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#302D2A] mb-4">
                <div>
                  <p className="text-xs text-[#C4BEB3]">1 İşçiye Yıllık Maliyet</p>
                  <p className="font-mono text-xl font-bold text-[#F3EFE7] tabular-nums mt-1">
                    {formatTrNumber(selectedPoint.costEur)} €
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#C4BEB3]">100 TL’den Patrona Kalan</p>
                  <p className="font-mono text-xl font-bold text-[#D47A72] tabular-nums mt-1">
                    {formatTrNumber(getBossShareOf100(selectedPoint.ratio), 0)} TL
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#D2CCC2] mb-4">{selectedPoint.note}</p>

              <p className="text-xs font-mono text-[#969086] pt-3 border-t border-[#302D2A]">
                Kaynak:{' '}
                <a
                  href={getSourceUrl(selectedPoint.id, selectedPoint.region)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-[#F3EFE7] hover:text-[#D47A72] inline-flex items-center gap-1"
                >
                  <span>{selectedPoint.source}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </p>

              <div className="mt-5 pt-4 border-t border-[#302D2A]">
                <p className="text-xs text-[#C4BEB3] mb-2">Hızlı Karşılaştır:</p>
                <div className="flex flex-wrap gap-1.5">
                  {['co-tupras', 'co-bmw', 'eu-c21', 'co-inditex', 'tr-47', 'tr-14'].map((pid) => {
                    const pt = SCATTER_POINTS.find((x) => x.id === pid);
                    if (!pt) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setSelectedPoint(pt)}
                        className={`px-2.5 py-1 text-xs font-mono border transition-colors ${
                          selectedPoint.id === pid
                            ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                            : 'border-[#3E3A36] text-[#C4BEB3] hover:border-[#F3EFE7] hover:text-[#F3EFE7]'
                        }`}
                      >
                        {pt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Quiet Reflective Prompt */}
        <p className="mt-8 pt-5 border-t border-[#D4CEC2] text-sm text-[#4F4B45] leading-relaxed">
          <strong className="text-[#181715]">Düşün:</strong> Aynı işi Avrupa’nın üçte biri maliyetle
          yapıyorsan, aradaki fark neden senin yaşamına değil de kâr tablolarına yazılıyor?
        </p>
      </div>
    </Wrapper>
  );
}
