"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { galleryPlates } from "@/lib/image-provenance";
import type { Locale } from "@/lib/types";

export default function EntryGallery({
  name,
  plates,
  locale,
}: {
  name: string;
  plates: ReturnType<typeof galleryPlates>;
  locale: Locale;
}) {
  const zh = locale === "zh";
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const image = plates[selected];
  if (!image) return null;
  const { label } = image;
  return (
    <div className="reading-gallery">
      {plates.length > 1 && (
        <div
          className="gallery-choices"
          role="group"
          aria-label={zh ? "选择图版" : "Choose a plate"}
        >
          {plates.map((plate, index) => (
            <button
              key={plate.file}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {plate.choice}
            </button>
          ))}
        </div>
      )}
      <figure>
        <button
          className="gallery-open"
          onClick={() => dialog.current?.showModal()}
          aria-label={zh ? `放大${name}图版` : `Enlarge ${name} image`}
        >
          <Image
            src={image.file}
            alt={`${name} · ${label}`}
            width={image.width ?? 1000}
            height={image.height ?? 1250}
            preload
            sizes="(max-width: 760px) 90vw, 38vw"
          />
          <span>{zh ? "放大查看" : "Enlarge image"}</span>
        </button>
        <figcaption aria-live="polite">
          <strong>{label}</strong>
          {image.editorial && (
            <p>
              {zh
                ? "据故事创作的当代演绎，并非史料。"
                : "A contemporary interpretation of the story, not a historical record."}
            </p>
          )}
          <p>{image.credit}</p>
          {image.sourceUrl && (
            <a href={image.sourceUrl} target="_blank" rel="noreferrer">
              {zh ? "查看图片来源" : "View image source"}
            </a>
          )}
        </figcaption>
      </figure>
      <dialog
        ref={dialog}
        className="plate-dialog"
        aria-label={zh ? `${name}图版` : `${name} image`}
      >
        <form method="dialog">
          <button autoFocus>{zh ? "关闭图版" : "Close image"}</button>
        </form>
        <Image
          src={image.file}
          alt={`${name} · ${label}`}
          width={image.width ?? 1000}
          height={image.height ?? 1250}
          sizes="90vw"
        />
        <p>
          {label} · {image.credit}
        </p>
      </dialog>
    </div>
  );
}
