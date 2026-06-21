import Image from "next/image";

import { cn } from "@/lib/utils";

/** Emblème EDC utilisé comme marque compacte. */
function Emblem({ className }: { className?: string }) {
  return (
    <Image
      src="/EDC.jpg"
      alt="EDC"
      width={40}
      height={40}
      className={cn("h-9 w-9 object-contain", className)}
    />
  );
}

/** Monogramme compact (chrome applicatif). */
export function EdcMark({ className }: { className?: string }) {
  return <Emblem className={className} />;
}

/** Logo complet (page de connexion / en-tetes). */
export function EdcLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Image
        src="/varnel_edc.jpg"
        alt="EDC"
        width={44}
        height={44}
        className="h-11 w-11 shrink-0 object-contain"
      />
      <div className="leading-tight">
        <div className="text-lg font-bold tracking-tight">EDC</div>
        <div className="text-[11px] opacity-80">
          Electricity Development Corporation
        </div>
      </div>
    </div>
  );
}
