import { Suspense } from "react";
import { notFound } from "next/navigation";
import WorldMap, {
  type MapPin,
  type MapTradition,
  type MapPreview,
} from "@/components/WorldMap";
import styles from "./home.module.css";
import {
  getCosmogonies,
  getDisplayImage,
  getEntries,
  getTraditions,
} from "@/lib/data";
import { isLocale } from "@/lib/i18n";
import type { Entry } from "@/lib/types";

const PICKS: Record<string, string[]> = {
  chinese: ["nuwa", "da-yu", "kunlun", "xiwangmu", "fuxi"],
  shanhaijing: ["jiu-wei-hu", "jing-wei", "dijiang"],
  greek: ["zeus", "prometheus", "persephone"],
  norse: ["odin", "yggdrasil", "ragnarok", "thor"],
  hindu: ["vishnu", "shiva", "ganesha"],
  japanese: ["tamamo-no-mae", "amaterasu", "susanoo"],
  korean: ["kumiho", "dangun", "dokkaebi"],
};
const EXCERPTS: Record<string, Entry["summary"]> = {
  nuwa: {
    en: "At first, Nüwa shaped each person by hand from yellow clay. When the work grew too slow, she dipped a cord in the mud and gave it a flick. Each drop became a person.",
    zh: "天地初开，女娲用黄土一个个捏出人来。眼看忙不过来，她把一根绳子浸进泥浆，扬手一甩。溅落在地上的泥点，也都变成了人。",
  },
  "da-yu": {
    en: "For nine years, Yu’s father tried to hold back the flood with dams. Yu took a different path. He cut channels through the mountains to give the water a way to the sea.",
    zh: "父亲鲧筑堤堵水，九年未成。禹接过治水的重任，换了个办法。他沿山开道，疏通河流，让洪水有路可走，一直流到海里。",
  },
  kunlun: {
    en: "The Huainanzi describes a staircase to heaven. Climb twice the height of Kunlun and you reach a mountain where no one dies. Climb higher still and you become a spirit.",
    zh: "《淮南子》把昆仑写成一架通天的阶梯。从昆仑之丘再登一倍，是能让人长生的凉风之山；再上一倍，到了悬圃，凡人便有了神通。",
  },
  xiwangmu: {
    en: "In one early account she has a tiger’s teeth and a leopard’s tail. In another, a king travels west to meet her. Over a feast at the Jade Pool, they trade poems.",
    zh: "《山海经》里的西王母长着虎齿豹尾，由三只青鸟为她取食。到了《穆天子传》里，她与远道而来的周穆王在瑶池宴饮，赋诗相答，约定再会。",
  },
  fuxi: {
    en: "On carved stones from the Han dynasty, Fuxi and Nüwa have human faces and intertwined serpent tails. He holds a carpenter’s square. She holds a compass.",
    zh: "汉代画像石上的伏羲与女娲都长着人的面孔，身下两条蛇尾相互缠绕。伏羲手里拿着矩尺，女娲手里握着圆规。",
  },
  chiyou: {
    en: "In an old game named for Chiyou, villagers put on ox horns and butted heads in pairs. The horns recall the fierce appearance of the legendary leader of the Nine Li.",
    zh: "任昉《述异记》里，冀州的百姓把牛角戴在头上，两两相抵。这种游戏叫作「蚩尤戏」，模仿的是传说中头生牛角的九黎首领。",
  },
  huangdi: {
    en: "At Zhuolu, Chiyou summoned a fog so thick that the Yellow Emperor lost his way. The emperor built a chariot that always pointed south.",
    zh: "涿鹿之战，蚩尤兴起大雾，黄帝一方辨不清方向。传说黄帝造出了一辆指南车，无论车身怎样转动，车上的指针都指向南方。",
  },
  yandi: {
    en: "Which plants were safe to eat? The Divine Farmer tasted them himself. In the telling of the Huainanzi, he encountered seventy poisons in a single day.",
    zh: "哪些草木可以入口？神农决定亲自尝一尝。《淮南子》说，他尝遍草木，试过泉水的甘苦，单是一天就遇见了七十种毒物。",
  },
  zhurong: {
    en: "In the Classic of Mountains and Seas, Zhurong rides two dragons. In one of its accounts the fire god has a son, Gonggong, who rules the waters.",
    zh: "《山海经》里，祝融长着人的面孔、兽的身躯，乘两条龙而行。书中另一篇还说，这位火神有个儿子，正是水神共工。",
  },
};

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zh = locale === "zh";
  const traditions = getTraditions();
  const entries = getEntries();
  const stories = new Set(getCosmogonies().map((story) => story.tradition));
  const preview = (entry: Entry): MapPreview => ({
    id: entry.id,
    traditionId: entry.tradition,
    label: entry.name[locale],
    title: entry.title[locale],
    summary: (EXCERPTS[entry.id] ?? entry.summary)[locale],
    image: getDisplayImage(entry)?.file ?? null,
  });
  const mapTraditions: MapTradition[] = traditions.map((tradition) => {
    const list = entries.filter((entry) => entry.tradition === tradition.id);
    const preferred = (PICKS[tradition.id] ?? []).flatMap(
      (id) => list.find((entry) => entry.id === id) ?? [],
    );
    const featured = [
      ...preferred,
      ...list.filter((entry) => !preferred.includes(entry)),
    ].slice(0, Math.max(3, preferred.length));
    return {
      id: tradition.id,
      label: tradition.shortName[locale],
      name: tradition.name[locale],
      region: tradition.region[locale],
      countries: tradition.countries,
      anchor: tradition.category === "pantheon" ? tradition.anchor : null,
      entryCount: tradition.entryCount,
      featured: featured.map((entry) => entry.id),
      hasCosmogony: stories.has(tradition.id),
    };
  });
  const featuredIds = new Set(mapTraditions.flatMap((t) => t.featured));
  const mapPins: MapPin[] = entries
    .filter((entry) => entry.geo || featuredIds.has(entry.id))
    .map((entry) => ({
      ...preview(entry),
      place: entry.geo && {
        lat: entry.geo.lat,
        lon: entry.geo.lon,
        label: entry.geo.label?.[locale],
      },
    }));

  return (
    <div className={styles.home}>
      <section id="atlas" className={styles.atlas}>
        <Suspense
          fallback={
            <div className={styles.loading}>
              {zh ? "正在展开地图…" : "Opening the atlas…"}
            </div>
          }
        >
          <WorldMap
            traditions={mapTraditions}
            pins={mapPins}
            locale={locale}
            entryIds={entries.map((e) => e.id)}
          >
            <div className={styles.opening}>
              <h1 tabIndex={-1}>
                {zh ? (
                  "神话里的世界"
                ) : (
                  <>
                    The world in <em>myth</em>
                  </>
                )}
              </h1>
            </div>
          </WorldMap>
        </Suspense>
      </section>
    </div>
  );
}
