import React from 'react';
import { Article, Author, SEOSettings } from '@/lib/types';
import {
  generateNewsArticleJsonLd,
  generateBreadcrumbJsonLd,
  generateOrganizationJsonLd,
  generateWebSiteJsonLd,
  generateAuthorJsonLd,
} from '@/lib/seo/schema';

interface ArticleJsonLdProps {
  article: Article;
  siteUrl?: string;
  settings?: SEOSettings;
}

export function ArticleJsonLd({ article, settings, siteUrl }: ArticleJsonLdProps) {
  const jsonLd = generateNewsArticleJsonLd(article, settings);
  if (siteUrl && jsonLd.mainEntityOfPage) {
    jsonLd.mainEntityOfPage['@id'] = `${siteUrl}/news/${article.slug}`;
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

interface BreadcrumbJsonLdProps {
  items: { name: string; url: string }[];
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const jsonLd = generateBreadcrumbJsonLd(items);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function OrganizationJsonLd({ settings }: { settings?: SEOSettings }) {
  const jsonLd = generateOrganizationJsonLd(settings);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function WebSiteJsonLd({ settings }: { settings?: SEOSettings }) {
  const jsonLd = generateWebSiteJsonLd(settings);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function AuthorJsonLd({ author, settings }: { author: Author; settings?: SEOSettings }) {
  const jsonLd = generateAuthorJsonLd(author, settings);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
