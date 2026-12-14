import type { Category, EntryType, Era, Locale, Motif } from './types';

export const SITE_NAME = { zh: '寰宇神话志', en: 'Myth Atlas' };
export const SITE_TITLE = { zh: '寰宇神话志 · 世界神话数字博物馆', en: 'Myth Atlas · A Digital Museum of World Mythology' };
export const LOCALE_KEY = 'myth-atlas-locale';

export const dict = {
  tagline: {
    zh: '在轮盘上对照各地的洪水、灭世与重生故事，循着地图探访故事发生的地方，或在档案馆里查找神祇、异兽与传说。',
    en: 'Compare myths of floods, destruction and renewal across cultures. Find stories on the map or browse the library of gods, creatures and legends.',
  },
  nav: {
    wheel: { zh: '轮盘', en: 'Wheel' },
    atlas: { zh: '地图', en: 'Map' },
    dex: { zh: '档案馆', en: 'Library' },
    compare: { zh: '对照', en: 'Compare' },
    search: { zh: '搜索', en: 'Search' },
    cosmogony: { zh: '创世', en: 'Origins' },
    about: { zh: '关于', en: 'About' },
  },
  cosmogony: {
    title: { zh: '太初纪', en: 'Before the World' },
    lede: {
      zh: '天地并非只诞生过一次。在诸方古老记忆中，黑水先于日月，巨神以尸骨化作山河，真名一经呼出，万物便有了形。循着这些创世之歌，听每一个文明如何从无形中唤醒自己的世界。',
      en: 'The world was not born only once. Across many ancient memories, black water precedes the sun, mountains rise from the bones of giants, and a spoken true name summons all things into form.',
    },
    compare: { zh: '太初母题', en: 'Echoes of the First Age' },
    compareHint: {
      zh: '横读一行，是一方天地从混沌走向当世；纵观一列，是同一缕古老母题在诸文明间留下的异形回声。留白并非遗失，而是那部古卷从未写下这一幕。',
      en: 'Read across to follow one world from formlessness into the present age; read down to hear one ancient motif return in altered forms. A blank marks a scene that tradition never spoke.',
    },
    timeline: { zh: '太初年表', en: 'Chronicle of Origins' },
    onTradition: { zh: '启封完整创世卷', en: 'Unseal the full chronicle' },
    sources: { zh: '古卷所据', en: 'Drawn from' },
    noteLabel: { zh: '歧说与残章', en: 'Fragments and variants' },
    absent: { zh: '此卷未留下这一幕', en: 'This scene is absent from the tradition' },
  },
  home: {
    mapHint: { zh: '移转图卷，俯近大地；点亮一枚微光，步入其下沉眠的神话', en: 'Turn the atlas and draw close to the earth; awaken a glimmer to enter the mythology sleeping beneath' },
    traditions: { zh: '诸域神谱', en: 'The Mythic Realms' },
    featured: { zh: '开卷异闻', en: 'Tales at the Threshold' },
    browseAll: { zh: '启封万象全卷', en: 'Unseal the complete codex' },
    entriesCount: { zh: '则异闻', en: 'records' },
    traditionsCount: { zh: '方古域', en: 'traditions' },
  },
  dex: {
    title: { zh: '档案馆', en: 'Library' },
    search: { zh: '输入名字、称号或关键词', en: 'Name, title, or keyword' },
    all: { zh: '全部', en: 'All' },
    tradition: { zh: '神话谱系', en: 'Tradition' },
    type: { zh: '类别', en: 'Type' },
    era: { zh: '时代', en: 'Era' },
    results: { zh: '个条目', en: 'entries' },
    empty: { zh: '没有找到匹配的条目。请尝试其他名字，或清除筛选条件。', en: 'No entries found. Try another name or clear the filters.' },
    clear: { zh: '清除筛选', en: 'Clear filters' },
  },
  entry: {
    domains: { zh: '权柄 · 征兆', en: 'Dominions & Omens' },
    traits: { zh: '古卷侧记', en: 'Marginalia' },
    related: { zh: '命运相连者', en: 'Bound by Fate' },
    sources: { zh: '残卷所据', en: 'Witnessed in' },
    rights: { zh: '文本许可', en: 'Text & derivative license' },
    location: { zh: '故事显现之地', en: 'Where the Tale Appeared' },
    backToDex: { zh: '返回档案馆', en: 'Return to the library' },
    imageSource: { zh: '图版来处', en: 'Plate provenance' },
    reconstruction: { zh: '今世复原', en: 'A Likeness Restored' },
    reconstructionNote: {
      zh: '循本条所引古卷中的形貌、栖地与征兆重构。此像属于当代视觉演绎，并非古物或出土图像。',
      en: 'Reconstructed from the form, habitat, and omens preserved in the cited texts. This is a contemporary interpretation, not an ancient artifact.',
    },
    reconstructionCredit: {
      zh: 'Myth Atlas 编辑部 · OpenAI 图像生成 · 原创编辑图像',
      en: 'Myth Atlas editorial · OpenAI image generation · Original editorial artwork',
    },
    archiveImage: { zh: '古本遗像', en: 'Witness from the Old Leaves' },
    archiveImageNote: {
      zh: '旧时画工曾如此窥见其形；图版的前世与流传来处，仍据实记于其下。',
      en: 'An earlier hand once imagined the same being in this form; its provenance and passage into the archive remain recorded below.',
    },
    inTradition: { zh: '所属神系', en: 'Mythic lineage' },
    noImageModern: {
      zh: '此影尚握在今世创作者手中，故本卷只存其名，不显其形。',
      en: 'Its likeness remains in the hands of living creators; this leaf keeps the name, but does not reveal the form.',
    },
    noImageOld: {
      zh: '古卷留下了名字，却未留下可供传世的图像。',
      en: 'The old leaves preserved the name, but left no image that may yet be shown.',
    },
  },
  tradition: {
    entriesIn: { zh: '卷中留名', en: 'Names preserved' },
    onMap: { zh: '在地图上查看', en: 'View on map' },
  },
  about: {
    title: { zh: '卷后记', en: 'Colophon' },
    method: {
      zh: '同一个故事，换一个讲述者，结局就可能不同。每篇条目末尾都列出了参考文献。在轮盘上，点神话传统的名字就能查看所引版本。并排呈现的故事有相似的情节，不代表它们发生在同一年代或出自同一个源头。',
      en: 'A story can end differently depending on who tells it. Each library entry lists its sources. On the wheel, select a tradition’s name to see the version we used. We pair stories that share a theme without assuming they share a date or an origin.',
    },
    images: {
      zh: '资料图包括公有领域作品和依照知识共享（Creative Commons）等许可使用的图像。轮盘和部分条目中的 AI 插画是当代创作，并非历史图像。每篇条目的图下都标有图像类型和署名信息。',
      en: 'Reference images include works in the public domain and images shared under licenses such as Creative Commons. The AI-generated illustrations on the wheel and in some entries are modern interpretations. Each entry identifies its images and gives credit alongside them.',
    },
    credits: { zh: '条目图像出处', en: 'Library image credits' },
  },
  footer: {
    rights: {
      zh: '文献出处与图像说明',
      en: 'Sources and image credits',
    },
  },
} as const;

export const typeLabels: Record<EntryType, { zh: string; en: string }> = {
  deity: { zh: '神祇', en: 'Deity' },
  creature: { zh: '异兽', en: 'Creature' },
  hero: { zh: '英雄', en: 'Hero' },
  spirit: { zh: '精怪', en: 'Spirit' },
  place: { zh: '秘境', en: 'Realm' },
  artifact: { zh: '圣物', en: 'Relic' },
  tale: { zh: '异闻', en: 'Tale' },
};

export const eraLabels: Record<Era, { zh: string; en: string }> = {
  ancient: { zh: '上古', en: 'Ancient' },
  folk: { zh: '民间', en: 'Folk' },
  modern: { zh: '近代', en: 'Modern' },
  contemporary: { zh: '现代', en: 'Contemporary' },
};

export const motifLabels: Record<Motif, { zh: string; en: string }> = {
  chaos: { zh: '太初无形', en: 'The Formless Deep' },
  'first-beings': { zh: '初神醒来', en: 'The First Ones Awaken' },
  separation: { zh: '天地初分', en: 'Sky Torn from Earth' },
  'world-form': { zh: '万物受形', en: 'All Things Take Form' },
  humans: { zh: '泥土有灵', en: 'Breath Given to Clay' },
  ordeal: { zh: '天倾与洪荒', en: 'Deluge and Ruin' },
  now: { zh: '此世余音', en: 'Echoes of This Age' },
};

export const categoryLabels: Record<Category, { zh: string; en: string }> = {
  pantheon: { zh: '诸神谱系', en: 'Divine lineages' },
  classic: { zh: '异兽古卷', en: 'Elder bestiaries' },
  'modern-myth': { zh: '近现代神话', en: 'Modern mythologies' },
  urban: { zh: '今世怪谈', en: 'Modern hauntings' },
  lostland: { zh: '沉没之境', en: 'Drowned realms' },
};

export function isLocale(v: string): v is Locale {
  return v === 'zh' || v === 'en';
}
