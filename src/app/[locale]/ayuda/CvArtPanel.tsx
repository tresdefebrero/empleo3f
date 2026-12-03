import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";

export function CvArtPanel({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none grid min-w-0 place-items-center overflow-hidden px-6 py-3 ${className}`}
    >
      <HelpIllustration
        kind="cv"
        animateIn
        className="h-full max-h-44 w-auto"
      />
    </div>
  );
}
