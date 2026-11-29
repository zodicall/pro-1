interface PosterBannerProps {
  variant: 'crimson' | 'ink';
  kicker: string;
  statement: string;
  subline: string;
}

export function PosterBanner({ variant, kicker, statement, subline }: PosterBannerProps) {
  const isCrimson = variant === 'crimson';

  return (
    <aside
      className={`border-b-2 border-[#0F0D0C] py-10 sm:py-12 ${
        isCrimson ? 'bg-[#CC1414] text-[#F4EFE6]' : 'bg-[#0F0D0C] text-[#F4EFE6]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-4xl">
          <p
            className={`text-xs font-mono font-semibold mb-2 ${
              isCrimson ? 'text-[#FEE2E2]' : 'text-[#EF4444]'
            }`}
          >
            {kicker}
          </p>
          <p className="font-poster text-3xl sm:text-5xl font-bold leading-[0.98] tracking-tight">
            {statement}
          </p>
        </div>
        <p
          className={`text-xs sm:text-sm max-w-xs leading-relaxed font-mono ${
            isCrimson ? 'text-[#FEE2E2]' : 'text-[#C8C0B4]'
          }`}
        >
          {subline}
        </p>
      </div>
    </aside>
  );
}
