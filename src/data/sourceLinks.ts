// Official primary-source verification URLs for every company, sector, and institution in the 2025 dossier.

export const SOURCE_URLS: Record<string, string> = {
  // Audited 2025 Companies
  inditex: 'https://www.inditex.com/itxcomweb/en/investors/finance/financial-data',
  totalenergies: 'https://totalenergies.com/investors/publications-and-regulated-information/reports-and-publications',
  tupras: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1096-tupras-turkiye-petrol-rafinerileri-a-s',
  ulker: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1112-ulker-biskuvi-sanayi-a-s',
  'ford-otosan': 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/967-ford-otomotiv-sanayi-a-s',
  bmw: 'https://www.bmwgroup.com/en/investor-relations/financial-reports.html',
  vw: 'https://www.volkswagen-group.com/en/publications-1755',
  bayer: 'https://www.bayer.com/en/investors/integrated-annual-reports',
  carrefour: 'https://www.carrefour.com/en/finance/financial-publications',
  basf: 'https://www.basf.com/global/en/investors/calendar-and-publications/reports.html',
  bosch: 'https://www.bosch.com/company/annual-report/',
  migros: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1047-migros-ticaret-a-s',
  vestel: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1122-vestel-elektronik-sanayi-ve-ticaret-a-s',

  // Transparency Blackout Companies
  kchol: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1018-koc-holding-a-s',
  arclk: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/881-arcelik-a-s',
  eregl: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/956-eregli-demir-ve-celik-fabrikalari-t-a-s',
  sokm: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/2889-sok-marketler-ticaret-a-s',
  mavi: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/2407-mavi-giyim-sanayi-ve-ticaret-a-s',
  cimsa: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/925-cimsa-cimento-sanayi-ve-ticaret-a-s',
  sasa: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1076-sasa-polyester-sanayi-a-s',
  aksa: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/868-aksa-akrilik-kimya-sanayii-a-s',
  petkm: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1065-petkim-petrokimya-holding-a-s',
  vesbe: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1121-vestel-beyaz-esya-sanayi-ve-ticaret-a-s',
  kords: 'https://www.kap.org.tr/tr/sirket-bilgileri/ozet/1021-kordsa-teknik-tekstil-a-s',
  novartis: 'https://www.novartis.com/investors/financial-data/annual-results',
  nestle: 'https://www.nestle.com/investors/annual-report',
  siemens: 'https://www.siemens.com/global/en/company/investor-relations/events-publications-ad-hoc/annualreports.html',
  arcelormittal: 'https://corporate.arcelormittal.com/investors/financial-reports',
  hm: 'https://hmgroup.com/investors/reports/',
  thyssenkrupp: 'https://www.thyssenkrupp.com/en/investors/reporting-and-publications',

  // Institutional Macro Portals
  'eu-pharma': 'https://ec.europa.eu/eurostat/web/structural-business-statistics',
  'tr-kimya': 'https://data.tuik.gov.tr/',
  'tr-imalat': 'https://data.tuik.gov.tr/',
  'iso-500': 'https://www.iso500.org.tr/',
  'iso-ikinci-500': 'https://www.iso500.org.tr/',
  eurostat: 'https://ec.europa.eu/eurostat/web/structural-business-statistics',
  tuik: 'https://data.tuik.gov.tr/',
  tcmb: 'https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Reel+Sektor+Istatistikleri/Sektor+Bilancolari/',
};

export function getSourceUrl(id: string, region?: 'EU' | 'TR'): string {
  if (SOURCE_URLS[id]) return SOURCE_URLS[id];
  if (id.startsWith('co-')) {
    const cleanId = id.slice(3);
    if (SOURCE_URLS[cleanId]) return SOURCE_URLS[cleanId];
  }
  if (id.startsWith('eu-') || region === 'EU') return SOURCE_URLS.eurostat;
  return SOURCE_URLS.tuik;
}
