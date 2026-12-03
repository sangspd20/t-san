"use client";

import * as React from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

export function ProductImage({ src, alt, sizes }: { src?: string; alt: string; sizes: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-surface-secondary text-muted-foreground">
        <ImageOff size={22} aria-hidden="true" />
        <span className="text-xs">Chưa có ảnh</span>
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} unoptimized className="object-cover" onError={() => setFailed(true)} />;
}
