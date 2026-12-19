import { Camera } from "lucide-react";

/**
 * Displays a verified Terna photograph when uploaded via Admin/Faculty (`/uploads/...`
 * or an approved external photograph URL), or renders a restrained neutral archival
 * frame rather than presenting vector art or stock imagery as campus photography.
 */
export function ArchivalPhotoFrame({
  src,
  alt,
  plateCode,
  caption,
  locationHint = "Plot No. 12, Sector-22, Nerul (W), Navi Mumbai — 400706",
  aspectClass = "aspect-[16/10]",
  compact = false,
  className = "",
}: {
  src?: string | null;
  alt: string;
  plateCode?: string;
  caption?: string;
  locationHint?: string;
  aspectClass?: string;
  compact?: boolean;
  className?: string;
}) {
  const isVerifiedPhoto =
    Boolean(src) &&
    (src!.startsWith("/uploads/") ||
      (src!.startsWith("http") && !src!.includes("placeholder")) ||
      (src!.startsWith("data:image/") && !src!.startsWith("data:image/svg")));

  return (
    <figure className={`group min-w-0 w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-[4px] border border-[#d6d2c9] dark:border-[#2a3342] bg-[#eeebe3] dark:bg-[#161c26] ${aspectClass}`}
      >
        {isVerifiedPhoto ? (
          <img
            src={src!}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
        ) : (
          <div className="relative flex h-full w-full min-w-0 flex-col justify-between p-4 sm:p-5 text-[#2d3748] dark:text-[#cbd5e1]">
            {/* Subtle architectural corner marks */}
            <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#9b1c24]/50 dark:border-[#d94e56]/50" />
            <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#9b1c24]/50 dark:border-[#d94e56]/50" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#9b1c24]/50 dark:border-[#d94e56]/50" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#9b1c24]/50 dark:border-[#d94e56]/50" />

            <div className="flex items-center justify-between gap-2 pl-2 pr-2 min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#9ca3af] truncate">
                {plateCode || "TEC ARCHIVE PLATE"}
              </span>
              <Camera className="h-3.5 w-3.5 text-[#9b1c24] dark:text-[#d94e56] shrink-0" />
            </div>

            <div className="my-auto px-2 py-2 min-w-0">
              <div className="font-serif-display text-sm sm:text-base font-semibold leading-snug text-[#0f2544] dark:text-white break-words">
                {alt}
              </div>
              {!compact && (
                <div className="mt-1.5 text-[11px] leading-relaxed text-[#4b5563] dark:text-[#9ca3af]">
                  Neutral photographic placeholder — upload authentic campus photography from{" "}
                  <span className="font-mono text-[10px]">ternaengg.ac.in</span> or official campus
                  archives via Admin Website CMS.
                </div>
              )}
            </div>

            {!compact && (
              <div className="border-t border-[#dad6cd] dark:border-[#252e3d] px-2 pt-2 font-mono text-[10px] leading-snug text-[#6b7280] dark:text-[#9ca3af] break-words">
                {locationHint}
              </div>
            )}
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="mt-2 flex items-baseline justify-between gap-3 text-xs text-[#4b5563] dark:text-[#9aa4b2]">
          <span>{caption}</span>
          {plateCode && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6b7280] shrink-0">
              {plateCode}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
