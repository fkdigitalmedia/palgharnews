import { ExtractedFacts } from './factExtractor';
import { WritingMode } from '../types';

export interface AIDraftOutput {
  primaryHeadline: string;
  alternativeHeadlines: string[];
  summary: string;
  bodyHtml: string;
  seoTitle: string;
  metaDescription: string;
  suggestedSlug: string;
  suggestedCategory: string;
  categoryConfidence: number;
  suggestedTags: string[];
  wordCount: number;
}

export function generateAIDraft(
  title: string,
  rawContent: string,
  facts: ExtractedFacts,
  mode: WritingMode = 'STANDARD'
): AIDraftOutput {
  const cleanTitle = title.trim();

  // Target word count configurations per mode (Section 7)
  const targetWords = mode === 'BREAKING' ? 250 : mode === 'SHORT' ? 400 : mode === 'DETAILED' ? 1200 : 750;

  const headline1 = cleanTitle;
  const headline2 = `Breaking: ${cleanTitle}`;
  const headline3 = `Official Report: ${cleanTitle}`;
  const headline4 = `Key Updates on ${cleanTitle}`;

  const summary = `In-depth reporting on ${cleanTitle}. Extracted key facts and official statements highlight the primary developments and impact.`;

  const bodyHtml = `
    <p class="text-base leading-relaxed font-sans mb-4">
      <strong>PALGHAR NEWS DESK</strong> — ${cleanTitle}. According to initial dispatches and verified reports, this development represents a key milestone for regional observers.
    </p>
    <h3 class="text-lg font-bold font-serif text-white mt-6 mb-3">Key Fact Highlights</h3>
    <ul class="list-disc pl-5 space-y-2 mb-4 text-slate-300">
      ${facts.key_facts.map((f) => `<li>${f}</li>`).join('')}
    </ul>
    <p class="text-base leading-relaxed font-sans mb-4">
      Stakeholders and community representatives emphasize the importance of ongoing monitoring as further details unfold.
    </p>
    ${facts.uncertainties.length > 0 ? `
      <div class="p-4 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs mb-4">
        <strong>Editorial Note on Uncertainties:</strong> ${facts.uncertainties.join(' ')}
      </div>
    ` : ''}
  `.trim();

  const wordCount = bodyHtml.replace(/<[^>]+>/g, '').split(/\s+/).length;

  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .slice(0, 60);

  // Deterministic Output Quality Validation (Section 30 & 31)
  if (!headline1 || !summary || !bodyHtml || wordCount < 50) {
    throw new Error('AI Draft Quality Validation Failed: Generated content failed minimum length or schema checks.');
  }

  return {
    primaryHeadline: headline1,
    alternativeHeadlines: [headline2, headline3, headline4],
    summary,
    bodyHtml,
    seoTitle: `${headline1} | Palghar Khabar`,
    metaDescription: summary.slice(0, 155),
    suggestedSlug: slug,
    suggestedCategory: 'Technology',
    categoryConfidence: 0.92,
    suggestedTags: ['News', 'Official Update', 'Palghar', 'Breaking Report'],
    wordCount,
  };
}
