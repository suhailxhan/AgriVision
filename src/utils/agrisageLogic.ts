import type {
  AdvisoryRecord,
  ArticleItem,
  OrganicPractice,
  PesticideItem,
} from '../types.ts';

export function filterPesticides(
  items: PesticideItem[],
  search: string,
  category: string,
  crop: string
): PesticideItem[] {
  const q = search.trim().toLowerCase();
  const cat = category.trim().toLowerCase();
  const cr = crop.trim().toLowerCase();

  return items.filter((p) => {
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.activeIngredient.toLowerCase().includes(q) ||
      p.approvedCrops.some((c) => c.toLowerCase().includes(q)) ||
      p.targetPests.some((t) => t.toLowerCase().includes(q));
    const matchesCategory = !cat || cat === 'all' || p.category.toLowerCase().includes(cat);
    const matchesCrop =
      !cr || cr === 'all' || p.approvedCrops.some((c) => c.toLowerCase().includes(cr));
    return matchesSearch && matchesCategory && matchesCrop;
  });
}

export function filterOrganicPractices(
  items: OrganicPractice[],
  search: string,
  category: string,
  level: string
): OrganicPractice[] {
  const q = search.trim().toLowerCase();
  return items.filter((p) => {
    const matchesSearch =
      !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
    const matchesCategory = !category || category === 'All' || p.category === category;
    const matchesLevel = !level || level === 'All' || p.level === level;
    return matchesSearch && matchesCategory && matchesLevel;
  });
}

export function filterArticles(
  items: ArticleItem[],
  search: string,
  category: string
): ArticleItem[] {
  const q = search.trim().toLowerCase();
  return items.filter((a) => {
    const matchesSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q);
    const matchesCategory = !category || category === 'All' || a.category === category;
    return matchesSearch && matchesCategory;
  });
}

export function calculateLearningProgress(
  completedIds: string[],
  totalCount: number
): number {
  if (totalCount <= 0) return 0;
  const uniqueCompleted = new Set(completedIds).size;
  return Math.min(100, Math.round((uniqueCompleted / totalCount) * 100));
}

export function validateAdvisoryInput(crop: string, symptoms: string): string | null {
  if (!crop.trim()) return 'Please select a crop.';
  if (symptoms.trim().length < 5) {
    return 'Please describe the observed symptoms (at least 5 characters).';
  }
  if (symptoms.trim().length > 1500) {
    return 'Symptoms description must be 1,500 characters or fewer.';
  }
  return null;
}

export function countAdvisoriesByStatus(advisories: AdvisoryRecord[]) {
  return advisories.reduce(
    (acc, item) => {
      acc[item.status] += 1;
      return acc;
    },
    { open: 0, reviewed: 0, archived: 0 }
  );
}

export function parseCropList(input: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of input.split(',')) {
    const cleaned = raw.trim();
    const key = cleaned.toLowerCase();
    if (cleaned.length > 0 && cleaned.length <= 40 && !seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
    if (result.length >= 20) break;
  }
  return result;
}
