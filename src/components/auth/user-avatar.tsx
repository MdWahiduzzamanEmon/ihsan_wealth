"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** The account's picture in a circle; `fallback` while there is none or it will not load. */
export function UserAvatar({ photo, size, className, fallback }: { photo: string; size: number; className: string; fallback: React.ReactNode }) {
  const [broken, setBroken] = useState("");
  return (
    <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full", className)}>
      {photo && photo !== broken ? (
        // Google refuses some picture requests that say where they come from.
        <Image src={photo} alt="" width={size} height={size} unoptimized referrerPolicy="no-referrer" onError={() => setBroken(photo)} className="h-full w-full object-cover" />
      ) : (
        fallback
      )}
    </span>
  );
}
