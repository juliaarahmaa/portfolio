"use client";
import Image from "next/image";
import { useRef } from "react";
import { RoomIcon } from "./RoomIcon";

export function Portrait({ src, alt, width }: { src: string; alt: string; width: number }) {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="portrait"
        aria-label={"Perbesar foto. " + alt}
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        <span>
          <Image src={src} alt={alt} width={width} height={1000} unoptimized />
        </span>
      </button>
      <dialog
        ref={modal}
        className="photo-view"
        aria-label={alt}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <button className="round" aria-label="Tutup foto" onClick={() => modal.current?.close()}>
          <RoomIcon name="close" />
        </button>
        <Image src={src} alt={alt} width={width} height={1000} unoptimized />
      </dialog>
    </>
  );
}
