import type { L } from "./types";

export interface ComparisonSource {
  id: string;
  title: L;
  url: string;
}

export interface ComparisonEvent {
  id: string;
  step: string;
  title: L;
  text: L;
  status: "attested" | "not-stated";
  tags: string[];
  source: string;
  locator: L;
}

export interface ComparisonStory {
  id: string;
  tradition: string;
  name: L;
  account: L;
  note: L;
  color: string;
  entries: string[];
  events: ComparisonEvent[];
}

export interface ComparisonTopic {
  id: string;
  ages: { title: L; steps: string[] }[];
  steps: { id: string; title: L; question: L; parallel?: L }[];
  tags: { id: string; label: L }[];
  sources: ComparisonSource[];
  stories: ComparisonStory[];
}

export function comparisonStep(topic: ComparisonTopic, step: string | null) {
  const preferred = topic.id === "flood" ? "recede" : topic.steps[0].id;
  const active = topic.steps.findIndex((item) => item.id === step);
  return active < 0 ? topic.steps.findIndex((item) => item.id === preferred) : active;
}

export function comparisonSelection(
  topic: ComparisonTopic,
  value: string | null,
) {
  const ids = [...new Set((value ?? "").split(","))].filter((id) =>
    topic.stories.some((story) => story.id === id),
  );
  return ids.length >= 2 ? ids : topic.stories.map((story) => story.id);
}

export function sharedTags(stories: ComparisonStory[], step: string) {
  const counts = new Map<string, number>();
  for (const story of stories) {
    const event = story.events.find((event) => event.step === step);
    for (const tag of new Set(event?.tags ?? [])) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return new Set(
    [...counts].filter(([, count]) => count > 1).map(([id]) => id),
  );
}

export function stageHeading(
  topic: ComparisonTopic,
  step: ComparisonTopic["steps"][number],
  stories: ComparisonStory[],
  locale: keyof L,
) {
  const question = step.question[locale];
  const zh = locale === "zh";
  if (stories.length === topic.stories.length && step.parallel)
    return { question, lead: step.parallel[locale] };

  const shared = sharedTags(stories, step.id);
  const has = (id: string) => stories.some((story) => story.id === id);
  if (topic.id === "flood" && step.id === "recede") {
    if (shared.has("birds") && step.parallel)
      return { question, lead: step.parallel[locale] };
    const lead = shared.has("mountain")
      ? zh
        ? "一艘船，一只木箱，最后都停在了山上。"
        : "A boat and a wooden chest both come to rest on a mountain."
      : has("deucalion")
        ? zh
          ? "希腊夫妇等到雨停才走出木箱。禹却要给水找一条出路。"
          : "The Greek couple wait for the rain to stop. Yu cuts channels to carry the water away."
        : zh
          ? "船上的人放鸟探水。禹在陆地上疏通河道，让洪水流入江海。"
          : "On the boat, birds are sent out to find dry land. Yu digs channels to drain the floodwaters.";
    return {
      question: zh ? "洪水怎样退去？" : "How does the flood end?",
      lead,
    };
  }
  const details = topic.tags
    .filter((tag) => shared.has(tag.id))
    .map((tag) => tag.label[locale]);
  return {
    question,
    lead: details.length
      ? (zh ? "相似之处：" : "Shared details: ") + details.join(" · ")
      : "",
  };
}
