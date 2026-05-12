import type { ProviderProfile } from "./types";

const PROFILES: ProviderProfile[] = [
  {
    id: "mike-m",
    profilesId: "mike-m",
    name: "Mike M.",
    category: "Tutoring",
    campusZone: "STEM quad, Science Library",
    average_rating: 4.9,
    total_reviews: 18,
    bio: "Math peer tutor in Engineering — I’ve TA’d recitation for intro calculus and I love turning panic before exams into a clear plan. I keep sessions focused: past papers, common traps, and quick recap sheets you can actually reuse.",
  },
  {
    id: "austin-t",
    profilesId: "austin-t",
    name: "Austin T.",
    category: "Design",
    campusZone: "Arts district, Student org offices",
    average_rating: 4.9,
    total_reviews: 12,
    bio: "Visual design for campus life — event posters, club socials, and quick-turnaround story packs. I work in Figma and keep files organized so your team can edit without a design degree.",
  },
  {
    id: "kelvin-r",
    profilesId: "kelvin-r",
    name: "Kelvin R.",
    category: "Tech support",
    campusZone: "Engineering lab, North campus pickup",
    average_rating: 4.8,
    total_reviews: 24,
    bio: "I fix the laptops that carry your whole semester. Hardware swaps, clean OS installs, and malware sweeps with clear notes on what changed — so you can get back to problem sets, not error codes.",
  },
  {
    id: "stanford-p",
    profilesId: "stanford-p",
    name: "Stanford P.",
    category: "Photography",
    campusZone: "Athletics, student union, outdoor quad",
    average_rating: 4.9,
    total_reviews: 15,
    bio: "Campus events, portraits, and portfolio shots with a quick turnaround. I color-correct for both print and social so your org can ship assets the same week.",
  },
];

const byId = new Map(PROFILES.map((p) => [p.id, p]));
const byName = new Map(PROFILES.map((p) => [p.name, p]));

export function getMockProviderProfile(
  id: string,
): ProviderProfile | undefined {
  return byId.get(id);
}

export function getProviderIdByName(
  name: string,
): string | undefined {
  return byName.get(name)?.id;
}
