import { DuplicateStatus } from '../types';

export interface DuplicateCheckResult {
  status: DuplicateStatus;
  confidence: number;
  matchedArticleId?: string;
  reason: string;
}

export function normalizeTitle(title: string): string {
  if (!title) return '';
  return title
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '') // remove links
    .replace(/[^\w\s]/gi, '') // remove punctuation
    .replace(/\s+/g, ' ') // normalize whitespace
    .trim();
}

export function calculateTitleSimilarity(title1: string, title2: string): number {
  const norm1 = normalizeTitle(title1);
  const norm2 = normalizeTitle(title2);

  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1.0;

  const words1 = new Set(norm1.split(' ').filter((w) => w.length > 2));
  const words2 = new Set(norm2.split(' ').filter((w) => w.length > 2));

  if (words1.size === 0 || words2.size === 0) return 0;

  let intersection = 0;
  words1.forEach((word) => {
    if (words2.has(word)) intersection++;
  });

  const union = new Set([...words1, ...words2]).size;
  return intersection / union; // Jaccard similarity index (0.0 to 1.0)
}

export function detectDuplicateArticle(
  newItem: { external_url: string; external_id?: string; title: string; source_id: string },
  existingArticles: Array<{ id: string; external_url: string; external_id?: string; title: string; source_id?: string }>
): DuplicateCheckResult {
  const normalizedNewUrl = newItem.external_url.trim().toLowerCase();

  // Level 1: Exact External URL match
  const urlMatch = existingArticles.find(
    (art) => art.external_url && art.external_url.trim().toLowerCase() === normalizedNewUrl
  );
  if (urlMatch) {
    return {
      status: 'DUPLICATE',
      confidence: 1.0,
      matchedArticleId: urlMatch.id,
      reason: 'Exact external URL match.',
    };
  }

  // Level 2: Exact Source + External ID match
  if (newItem.external_id) {
    const idMatch = existingArticles.find(
      (art) => art.external_id && art.external_id === newItem.external_id && art.source_id === newItem.source_id
    );
    if (idMatch) {
      return {
        status: 'DUPLICATE',
        confidence: 1.0,
        matchedArticleId: idMatch.id,
        reason: 'Exact Source + External ID/GUID match.',
      };
    }
  }

  // Level 3: Normalized Exact Title match
  const newNormTitle = normalizeTitle(newItem.title);
  const normTitleMatch = existingArticles.find((art) => normalizeTitle(art.title) === newNormTitle);
  if (normTitleMatch) {
    return {
      status: 'DUPLICATE',
      confidence: 0.95,
      matchedArticleId: normTitleMatch.id,
      reason: 'Normalized exact title match.',
    };
  }

  // Level 4: N-gram Title Similarity
  let highestSim = 0;
  let mostSimilar: { id: string; title: string } | null = null;

  for (const art of existingArticles) {
    const sim = calculateTitleSimilarity(newItem.title, art.title);
    if (sim > highestSim) {
      highestSim = sim;
      mostSimilar = art;
    }
  }

  if (highestSim >= 0.85) {
    return {
      status: 'DUPLICATE',
      confidence: highestSim,
      matchedArticleId: mostSimilar?.id,
      reason: `Very high headline similarity (${Math.round(highestSim * 100)}%).`,
    };
  }

  if (highestSim >= 0.55) {
    return {
      status: 'POSSIBLE_DUPLICATE',
      confidence: highestSim,
      matchedArticleId: mostSimilar?.id,
      reason: `Moderate headline similarity (${Math.round(highestSim * 100)}%). Marked for editor review.`,
    };
  }

  return {
    status: 'UNIQUE',
    confidence: 0,
    reason: 'No duplicate detected.',
  };
}
