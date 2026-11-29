interface PosterBannerProps {
  variant: 'crimson' | 'ink';
  kicker: string;
  statement: string;
  subline: string;
  question?: string;
}

export function PosterBanner({
  variant,
  kicker,
  statement,
  subline,
  question,
}: PosterBannerProps) {
  const isWarmPaper = variant === 'crimson';

  return (
    <aside
      className={`border-b border-[#D4CEC2] py-12 sm:py-14 ${
        isWarmPaper
          ? 'bg-[#EAE5DB] text-[#181715]'
          : 'bg-[#171615] text-[#F3EFE7] border-[#2F2C29]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
        <div className="lg:col-span-8">
          <p
            className={`text-xs font-mono font-semibold mb-2.5 ${
              isWarmPaper ? 'text-[#9E2A2B]' : 'text-[#D47A72]'
            }`}
          >
            {kicker}
          </p>
          <p className="font-poster text-2xl sm:text-4xl font-bold leading-[1.08] tracking-tight">
            {statement}
          </p>
        </div>
        <div className="lg:col-span-4 space-y-2.5">
          <p
            className={`text-sm leading-relaxed ${
              isWarmPaper ? 'text-[#3F3C37]' : 'text-[#C4BEB3]'
            }`}
          >
            {subline}
          </p>
          {question && (
            <p
              className={`text-xs font-semibold pt-2 border-t ${
                isWarmPaper
                  ? 'border-[#C9C2B5] text-[#9E2A2B]'
                  : 'border-[#302D2A] text-[#D47A72]'
              }`}
            >
              {question}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
