import { cn } from '@/lib/utils';
import mediaMarketingSymbol from '@/assets/media-marketing-symbol.png.asset.json';

/** Media Marketing logo symbol on a soft white tile, readable on the navy sidebar and on light headers. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card shadow-sm ring-1 ring-border/60', className)}>
      <img src={mediaMarketingSymbol.url} alt="" aria-hidden="true" className="h-[70%] w-[70%] object-contain" />
    </span>
  );
}
