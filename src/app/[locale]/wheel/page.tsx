import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import WorldCycle from "@/components/WorldCycle";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return {
    title:
      locale === "zh"
        ? "世界的轮盘 · 五个太阳"
        : "Wheel of Ages · The Five Suns",
  };
}

export default async function Wheel({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <WorldCycle locale={locale} />;
}
