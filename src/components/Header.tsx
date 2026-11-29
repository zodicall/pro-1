import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  scrollProgress: number;
}

const NAV_LINKS = [
  { href: '#basit-ozet', label: '30 Sn Özet' },
  { href: '#yuzlesme', label: '3 Soru' },
  { href: '#hesaplayici', label: 'Ömür Hesabı' },
  { href: '#makro-atlas', label: 'TR ve Avrupa' },
  { href: '#sirket-karnesi', label: '13 Dev Şirket' },
];

export function Header({ scrollProgress }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0F0D0C]/95 backdrop-blur-sm border-b border-[#2C2825] text-[#F4EFE6]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element poster wordmark */}
        <a
          href="#ust"
          className="font-poster text-2xl font-bold tracking-tight text-[#F4EFE6] whitespace-nowrap shrink-0 hover:text-[#EF4444] transition-colors"
        >
          ARTI DEĞER
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Ana bölüm gezinmesi"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#C8C0B4]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#F4EFE6] hover:underline underline-offset-4 decoration-[#CC1414] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#hesaplayici"
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#F4EFE6] bg-[#CC1414] hover:bg-[#A00F0F] transition-colors whitespace-nowrap shrink-0"
          >
            Ömrünü Hesapla
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 text-[#F4EFE6] border border-[#3E3833] hover:bg-[#231F1D] transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobil gezinme menüsü"
          className="lg:hidden border-t border-[#2C2825] bg-[#0F0D0C] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-sm font-medium text-[#F4EFE6] border-b border-[#2C2825] last:border-b-0 hover:text-[#EF4444]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}

      {/* Reading progress bar */}
      <div className="h-[3px] w-full bg-[#1F1C1A] overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#CC1414] origin-left transition-transform duration-150"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>
    </header>
  );
}
