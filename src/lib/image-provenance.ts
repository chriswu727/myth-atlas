import type { Entry, EntryCoverImage, EntryImage, Locale } from "./types";

type Artwork = EntryImage | EntryCoverImage;

const labels = {
  generated: { zh: "AI 生成插画", en: "AI-generated illustration" },
  editorial: { zh: "原创图版", en: "Editorial artwork" },
  reference: { zh: "资料图", en: "Reference image" },
  cover: { zh: "封面插画", en: "Cover illustration" },
  alternate: { zh: "另一幅插画", en: "Alternate illustration" },
};

function imageKind(image: Artwork) {
  if (/OpenAI image generation/i.test(image.artist ?? "")) return "generated";
  if (
    /^Myth Atlas\b/i.test(image.artist ?? "") ||
    image.license === "Original editorial artwork"
  ) {
    return "editorial";
  }
  return "reference";
}

export function isEditorialImage(image: Artwork) {
  return imageKind(image) !== "reference";
}

export function galleryPlates(
  { coverImage, image }: Pick<Entry, "coverImage" | "image">,
  locale: Locale,
) {
  return [coverImage, image].flatMap((plate) => {
    if (!plate) return [];
    const kind = imageKind(plate);
    const editorial = kind !== "reference";
    const choice =
      plate === coverImage ? "cover" : coverImage && editorial ? "alternate" : kind;

    return [
      {
        file: plate.file,
        width: plate.width,
        height: plate.height,
        label: labels[kind][locale],
        choice: labels[choice][locale],
        editorial,
        credit: [plate.artist, plate.license].filter(Boolean).join(" · "),
        sourceUrl:
          !editorial && "sourceUrl" in plate ? plate.sourceUrl : undefined,
      },
    ];
  });
}
