import { Metadata } from 'next';
import { Article, Category, Tag, Author, SEOSettings } from '../types';
import { normalizeCanonicalUrl, formatTitle, formatMetaDescription } from './config';
import { defaultSEOSettings } from '../db/seoSettings';

/**
 * Generate Next.js Metadata for Articles
 */
export function generateArticleMetadata(
  article: Article,
  settings: SEOSettings = defaultSEOSettings
): Metadata {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const articlePath = `/news/${article.slug}`;
  const canonicalUrl = normalizeCanonicalUrl(article.canonical_url || articlePath, baseUrl);

  // Title formatting
  const title = article.seo_title
    ? article.seo_title
    : formatTitle(
        settings.title_template_article || '{article_title} | {site_name}',
        { article_title: article.title },
        settings.site_title
      );

  // Description Priority: Article Custom -> Article Excerpt -> Global Fallback
  const description = formatMetaDescription(
    article.meta_description,
    article.excerpt || settings.default_meta_description
  );

  // Image Fallback: Article OG Image -> Article Featured Image -> Global OG Image
  const imageUrl =
    article.og_image || article.featured_image || settings.default_og_image;

  // Robots setup
  const robotsIndex = article.robots_index === 'noindex' ? 'noindex' : 'index';
  const robotsFollow = article.robots_follow === 'nofollow' ? 'nofollow' : 'follow';
  const robotsMeta = `${robotsIndex}, ${robotsFollow}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: robotsMeta,
    openGraph: {
      title: article.og_title || title,
      description: article.og_description || description,
      url: canonicalUrl,
      siteName: settings.site_title,
      type: 'article',
      publishedTime: article.published_at || article.created_at,
      modifiedTime: article.updated_at || article.published_at || article.created_at,
      authors: [article.author_name || settings.organization_name],
      images: imageUrl ? [{ url: imageUrl, alt: article.image_alt_text || article.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.twitter_title || article.og_title || title,
      description: article.twitter_description || article.og_description || description,
      images: article.twitter_image || imageUrl ? [article.twitter_image || imageUrl] : [],
      site: settings.twitter_handle,
    },
  };
}

/**
 * Generate Next.js Metadata for Categories
 */
export function generateCategoryMetadata(
  category: Category,
  page: number = 1,
  settings: SEOSettings = defaultSEOSettings
): Metadata {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const categoryPath = `/category/${category.slug}${page > 1 ? `?page=${page}` : ''}`;
  const canonicalUrl = normalizeCanonicalUrl(`/category/${category.slug}`, baseUrl);

  const title = category.seo_title
    ? category.seo_title
    : formatTitle(
        settings.title_template_category || '{category_name} News | {site_name}',
        { category_name: category.name },
        settings.site_title
      );

  const description = formatMetaDescription(
    category.seo_description,
    category.description || `Latest news and updates in ${category.name} from ${settings.site_title}.`
  );

  const imageUrl = category.image_url || settings.default_og_image;

  return {
    title: page > 1 ? `${title} (Page ${page})` : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: 'index, follow',
    openGraph: {
      title,
      description,
      url: normalizeCanonicalUrl(categoryPath, baseUrl),
      siteName: settings.site_title,
      type: 'website',
      images: imageUrl ? [{ url: imageUrl }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
      site: settings.twitter_handle,
    },
  };
}

/**
 * Generate Next.js Metadata for Tags
 */
export function generateTagMetadata(
  tag: Tag,
  page: number = 1,
  settings: SEOSettings = defaultSEOSettings
): Metadata {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const canonicalUrl = normalizeCanonicalUrl(`/tag/${tag.slug}`, baseUrl);

  const title = formatTitle(
    settings.title_template_tag || '{tag_name} News | {site_name}',
    { tag_name: tag.name },
    settings.site_title
  );

  const description = formatMetaDescription(
    `Explore articles, news reports, and insights tagged with #${tag.name} on ${settings.site_title}.`
  );

  return {
    title: page > 1 ? `${title} (Page ${page})` : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: 'index, follow',
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: settings.site_title,
      type: 'website',
      images: settings.default_og_image ? [{ url: settings.default_og_image }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: settings.default_og_image ? [settings.default_og_image] : [],
      site: settings.twitter_handle,
    },
  };
}

/**
 * Generate Next.js Metadata for Authors
 */
export function generateAuthorMetadata(
  author: Author,
  page: number = 1,
  settings: SEOSettings = defaultSEOSettings
): Metadata {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const canonicalUrl = normalizeCanonicalUrl(`/author/${author.slug}`, baseUrl);

  const title = formatTitle(
    settings.title_template_author || '{author_name} | {site_name}',
    { author_name: author.name },
    settings.site_title
  );

  const description = formatMetaDescription(
    author.bio,
    `Read all published news articles, editorials, and investigative reports by ${author.name} on ${settings.site_title}.`
  );

  const imageUrl = author.avatar_url || settings.default_og_image;

  return {
    title: page > 1 ? `${title} (Page ${page})` : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: 'index, follow',
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: settings.site_title,
      type: 'profile',
      images: imageUrl ? [{ url: imageUrl }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
      site: settings.twitter_handle,
    },
  };
}

/**
 * General Site Metadata helper (Homepage, Static Pages, Search Pages)
 */
export function generateSiteMetadata(
  customTitle?: string,
  customDesc?: string,
  relativePath: string = '/',
  isNoIndex: boolean = false,
  settings: SEOSettings = defaultSEOSettings
): Metadata {
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const canonicalUrl = normalizeCanonicalUrl(relativePath, baseUrl);

  let title = customTitle;
  if (!title) {
    if (relativePath === '/') {
      title = formatTitle(
        settings.title_template_homepage || '{site_name} | Real-Time News & Analysis',
        {},
        settings.site_title
      );
    } else {
      title = `${settings.site_title} - Digital News`;
    }
  }

  const description = formatMetaDescription(
    customDesc,
    settings.default_meta_description || settings.site_description
  );

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: isNoIndex ? 'noindex, follow' : 'index, follow',
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: settings.site_title,
      type: 'website',
      images: settings.default_og_image ? [{ url: settings.default_og_image }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: settings.default_og_image ? [settings.default_og_image] : [],
      site: settings.twitter_handle,
    },
  };
}
