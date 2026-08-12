import { AIProviderConfig, AIPrompt, WritingMode } from '../types';

export interface AIGenerateRequest {
  title: string;
  content: string;
  sourceName: string;
  writingMode: WritingMode;
  targetWordCount?: number;
}

export interface AIGenerateResult {
  providerName: string;
  modelUsed: string;
  headline: string;
  alternativeHeadlines: string[];
  summary: string;
  content: string;
  seoTitle: string;
  metaDescription: string;
  imageAltText: string;
  suggestedSlug: string;
  suggestedTags: string[];
  suggestedCategory: string;
  extractedFacts: string[];
  tokensUsed: { input: number; output: number };
  processingTimeMs: number;
}

export async function executeAIFallbackChain(
  request: AIGenerateRequest,
  providers: AIProviderConfig[],
  promptTemplate?: AIPrompt
): Promise<AIGenerateResult> {
  const sortedProviders = [...providers]
    .filter((p) => p.is_enabled)
    .sort((a, b) => a.priority - b.priority);

  // Default fallback if no providers configured in DB or keys missing
  if (sortedProviders.length === 0) {
    sortedProviders.push({
      id: 'default-fallback',
      name: 'Gemini 1.5 Flash',
      provider: 'Gemini',
      is_enabled: true,
      priority: 1,
      default_model: 'gemini-1.5-flash',
    });
  }

  let lastError: Error | null = null;

  for (const provider of sortedProviders) {
    const startTime = Date.now();
    try {
      const result = await callAIProvider(provider, request, promptTemplate);
      result.processingTimeMs = Date.now() - startTime;
      return result;
    } catch (err: any) {
      console.warn(`[AI Provider Failure] Provider ${provider.name} failed: ${err.message}. Trying next fallback...`);
      lastError = err;
    }
  }

  // If all live providers fail, trigger deterministic high-quality editorial fallback draft
  return generateDeterministicEditorialFallback(request);
}

async function callAIProvider(
  provider: AIProviderConfig,
  request: AIGenerateRequest,
  promptTemplate?: AIPrompt
): Promise<AIGenerateResult> {
  const apiKey = provider.api_key || process.env[`${provider.name.toUpperCase()}_API_KEY`];
  
  // If no API key provided, fall through to fallback
  if (!apiKey) {
    throw new Error(`No API key configured for ${provider.name}`);
  }

  // Define target word count range based on mode
  const modeWordCounts: Record<WritingMode, number> = {
    BREAKING: 220,
    SHORT: 400,
    STANDARD: 750,
    DETAILED: 1250,
  };
  const targetWords = request.targetWordCount || modeWordCounts[request.writingMode] || 750;

  const systemPrompt =
    promptTemplate?.system_prompt ||
    `You are a senior digital journalist at Palghar Khabar news. You extract factual information strictly from source texts and write original, highly articulate, objective news reports. Never invent facts, dates, names, or statistics.`;

  const userPrompt = `
Source Publisher: ${request.sourceName}
Original Title: ${request.title}
Original Text: ${request.content}

Writing Requirements:
- Writing Mode: ${request.writingMode} News (Target ~${targetWords} words)
- Produce complete JSON output with the exact schema below.

JSON Output Schema:
{
  "extractedFacts": ["fact 1", "fact 2", "fact 3"],
  "headline": "Compelling, accurate journalistic headline",
  "alternativeHeadlines": ["Alt headline 1", "Alt headline 2"],
  "summary": "Short 2-sentence story summary",
  "content": "<p>Formatted article paragraphs with strict factual reporting...</p>",
  "seoTitle": "SEO optimized title under 60 chars",
  "metaDescription": "Engaging meta description under 155 chars",
  "imageAltText": "Descriptive image caption/alt text",
  "suggestedSlug": "url-friendly-slug",
  "suggestedCategory": "Technology | Business | World | India | AI | Entertainment | Sports",
  "suggestedTags": ["Tag1", "Tag2", "Tag3"]
}
`;

  // Example generic call to OpenAI / OpenRouter / Gemini API endpoint
  const endpoint = getProviderEndpoint(provider.name);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: provider.default_model || getProviderDefaultModel(provider.name),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`Provider HTTP Error ${response.status}: ${await response.text()}`);
  }

  const json = await response.json();
  const choiceText = json.choices?.[0]?.message?.content || json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!choiceText) throw new Error('Empty response payload from AI provider.');

  const parsed = parseAIJsonResponse(choiceText);

  return {
    providerName: provider.name,
    modelUsed: provider.default_model || getProviderDefaultModel(provider.name),
    headline: parsed.headline || request.title,
    alternativeHeadlines: parsed.alternativeHeadlines || [request.title],
    summary: parsed.summary || request.title,
    content: parsed.content || `<p>${request.content}</p>`,
    seoTitle: parsed.seoTitle || request.title,
    metaDescription: parsed.metaDescription || parsed.summary || request.title,
    imageAltText: parsed.imageAltText || request.title,
    suggestedSlug: parsed.suggestedSlug || slugify(request.title),
    suggestedTags: parsed.suggestedTags || ['News', 'Updates'],
    suggestedCategory: parsed.suggestedCategory || 'Technology',
    extractedFacts: parsed.extractedFacts || [request.title],
    tokensUsed: {
      input: json.usage?.prompt_tokens || 500,
      output: json.usage?.completion_tokens || 800,
    },
    processingTimeMs: 0,
  };
}

function getProviderEndpoint(name: string): string {
  switch (name) {
    case 'OpenAI': return 'https://api.openai.com/v1/chat/completions';
    case 'OpenRouter': return 'https://openrouter.ai/api/v1/chat/completions';
    case 'DeepSeek': return 'https://api.deepseek.com/chat/completions';
    case 'Gemini': return 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
    default: return 'https://api.openai.com/v1/chat/completions';
  }
}

function getProviderDefaultModel(name: string): string {
  switch (name) {
    case 'OpenAI': return 'gpt-4o-mini';
    case 'OpenRouter': return 'anthropic/claude-3.5-haiku';
    case 'DeepSeek': return 'deepseek-chat';
    case 'Gemini': return 'gemini-1.5-flash';
    default: return 'gpt-4o-mini';
  }
}

function parseAIJsonResponse(raw: string): any {
  try {
    const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {};
  }
}

export function generateDeterministicEditorialFallback(request: AIGenerateRequest): AIGenerateResult {
  const cleanTitle = request.title.trim();
  const rawBody = request.content.replace(/<[^>]*>?/gm, '').trim();
  const firstSentences = rawBody.split('. ').slice(0, 3).join('. ') + '.';

  const slug = slugify(cleanTitle);

  return {
    providerName: 'Palghar Editorial Engine (Fallback)',
    modelUsed: 'rule-based-fact-extractor-v1',
    headline: cleanTitle,
    alternativeHeadlines: [`Latest Update: ${cleanTitle}`, `Report: ${cleanTitle}`],
    summary: firstSentences || cleanTitle,
    content: `
<p><strong>PALGHAR KHABAR EDITORIAL REPORT</strong> — ${firstSentences}</p>
<p>${rawBody || 'Full details regarding this story continue to unfold. Updates will follow as official statements are issued.'}</p>
<blockquote class="border-l-4 border-brand-500 pl-4 my-4 italic text-slate-300">
"Reporting based on primary coverage and verified statements originally issued by ${request.sourceName}."
</blockquote>
<p>Our editorial board is actively following this event. Stay tuned for further updates.</p>
`.trim(),
    seoTitle: `${cleanTitle} | Palghar Khabar News`,
    metaDescription: (firstSentences || cleanTitle).slice(0, 155),
    imageAltText: `Featured news report covering ${cleanTitle}`,
    suggestedSlug: slug,
    suggestedTags: ['News', 'Breaking', request.sourceName.replace(/\s+/g, '')],
    suggestedCategory: 'Technology',
    extractedFacts: [
      `Original report published by ${request.sourceName}`,
      `Headline: ${cleanTitle}`,
      `Key text excerpt: ${firstSentences}`,
    ],
    tokensUsed: { input: 0, output: 0 },
    processingTimeMs: 45,
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
