"use client";

import { RoomIcon as Icon } from "./RoomIcon";
import Image from "next/image";
import { useRef, useState } from "react";
import type { ProjectGalleryItem } from "@/lib/types";

export function Gallery({ items }: { items: ProjectGalleryItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const step = (by: number) => setIndex((i) => (i + by + items.length) % items.length);

  if (!items.length) return null;

  return (
    <>
      <div className="gallery">
        {items.map(({ src, alt }, i) => (
          <button
            key={src}
            className="relative aspect-square cursor-zoom-in "
            aria-label={`Perbesar gambar. ${alt}`}
            onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
            }}
          >
            <Image fill unoptimized className="object-contain" src={src} alt={alt} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Pratinjau karya"
        className="preview"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="relative h-[60dvh]">
          <Image
            fill
            unoptimized
            className="object-contain"
            {...items[index]}
            alt={items[index].alt}
          />
        </div>
        <p aria-live="polite" className="my-3 text-center">
          {index + 1} / {items.length} · {items[index].alt}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button aria-label="Sebelumnya" onClick={() => step(-1)}>
            <Icon name="back" />
          </button>
          <button onClick={() => dialog.current?.close()}>Tutup</button>
          <button aria-label="Berikutnya" onClick={() => step(1)}>
            <Icon name="arrow" />
          </button>
        </div>
      </dialog>
    </>
  );
}
