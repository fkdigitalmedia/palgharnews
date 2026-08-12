import { Article, Author, SEOSettings } from '../types';
import { defaultSEOSettings } from '../db/seoSettings';
import { normalizeCanonicalUrl } from './config';

/**
 * NewsArticle JSON-LD Schema (Section 19)
 */
export function generateNewsArticleJsonLd(
  article: Article,
  settings: SEOSettings = defaultSEOSettings
) {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const articleUrl = normalizeCanonicalUrl(article.canonical_url || `/news/${article.slug}`, baseUrl);
  const authorSlug = article.author_name
    ? article.author_name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-')
    : 'palghar-news-desk';

  const images = [];
  if (article.featured_image) images.push(article.featured_image);
  if (article.og_image && !images.includes(article.og_image)) images.push(article.og_image);
  if (images.length === 0 && settings.default_og_image) {
    images.push(settings.default_og_image);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    headline: article.title,
    description: article.meta_description || article.excerpt || article.title,
    image: images,
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at || article.published_at || article.created_at,
    author: {
      '@type': 'Person',
      name: article.author_name || settings.organization_name,
      url: normalizeCanonicalUrl(`/author/${authorSlug}`, baseUrl),
    },
    publisher: {
      '@type': 'Organization',
      name: settings.organization_name || 'Palghar Khabar Digital Media',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: settings.organization_logo || `${baseUrl}/logo.png`,
      },
    },
    articleSection: article.category_name || 'News',
    keywords: article.tags && article.tags.length > 0 ? article.tags.join(', ') : 'News, India, Breaking',
    inLanguage: 'en',
    copyrightHolder: {
      '@type': 'Organization',
      name: settings.organization_name || 'Palghar Khabar Digital Media',
    },
  };
}

/**
 * BreadcrumbList JSON-LD Schema (Section 18)
 */
export function generateBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Organization JSON-LD Schema (Section 21)
 */
export function generateOrganizationJsonLd(settings: SEOSettings = defaultSEOSettings) {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  const socialProfiles = [];
  if (settings.twitter_handle) {
    const handle = settings.twitter_handle.replace(/^@/, '');
    socialProfiles.push(`https://x.com/${handle}`);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.organization_name || 'Palghar Khabar Digital Media',
    url: baseUrl,
    logo: settings.organization_logo || `${baseUrl}/logo.png`,
    sameAs: socialProfiles,
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'editorial@palgharkhabar.com',
      contactType: 'editorial news desk',
    },
  };
}

/**
 * WebSite JSON-LD Schema (Section 22)
 */
export function generateWebSiteJsonLd(settings: SEOSettings = defaultSEOSettings) {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.site_title || 'Palghar Khabar',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Person / Author JSON-LD Schema (Section 20)
 */
export function generateAuthorJsonLd(
  author: Author,
  settings: SEOSettings = defaultSEOSettings
) {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const authorUrl = normalizeCanonicalUrl(`/author/${author.slug}`, baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
    url: authorUrl,
    image: author.avatar_url,
    description: author.bio || `${author.name} is a journalist and editorial contributor at ${settings.site_title}.`,
    worksFor: {
      '@type': 'Organization',
      name: settings.organization_name || 'Palghar Khabar Digital Media',
    },
  };
}
