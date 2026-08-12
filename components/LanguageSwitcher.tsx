'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe } from 'lucide-react';
import { getLanguages, getArticleTranslations } from '@/lib/db/automationStore';
import { Language, ArticleTranslation } from '@/lib/types';

interface LanguageOption {
  code: string;
  name: string;
  native_name: string;
  url: string;
  isCurrent: boolean;
}

export function LanguageSwitcher({ articleId }: { articleId?: string }) {
  const pathname = usePathname();
  const [options, setOptions] = useState<LanguageOption[]>([]);

  useEffect(() => {
    async function loadLangs() {
      const [allLangs, allTrans] = await Promise.all([
        getLanguages(),
        articleId ? getArticleTranslations(articleId) : Promise.resolve([]),
      ]);

      const enabledLangs = allLangs.filter((l) => l.is_enabled);
      const list: LanguageOption[] = [];

      // Always include Default English
      const isEnglishCurrent = !pathname.startsWith('/hi/') && !pathname.startsWith('/mr/');
      list.push({
        code: 'en',
        name: 'English',
        native_name: 'English',
        url: articleId ? `/news/${pathname.split('/').pop()}` : '/',
        isCurrent: isEnglishCurrent,
      });

      // Include published translated languages ONLY if translation exists (Section 17)
      enabledLangs.forEach((l) => {
        if (l.code === 'en') return;
        const match = allTrans.find((t) => t.language_id === l.id && t.status === 'PUBLISHED');

        // If on article page, require published translation. If global, allow switcher.
        if (!articleId || match) {
          const isCurrent = pathname.startsWith(`/${l.code}/`);
          const targetUrl = articleId && match ? `/${l.code}/news/${match.slug}` : `/${l.code}`;
          list.push({
            code: l.code,
            name: l.name,
            native_name: l.native_name,
            url: targetUrl,
            isCurrent,
          });
        }
      });

      setOptions(list);
    }
    loadLangs();
  }, [pathname, articleId]);

  if (options.length <= 1) return null; // Don't show switcher if no translations exist

  return (
    <div className="flex items-center gap-2 font-sans text-xs">
      <Globe className="w-3.5 h-3.5 text-brand-400 shrink-0" />
      <div className="flex items-center gap-1.5 font-mono">
        {options.map((opt, idx) => (
          <React.Fragment key={opt.code}>
            {idx > 0 && <span className="text-slate-600">|</span>}
            <Link
              href={opt.url}
              className={`transition-colors ${
                opt.isCurrent
                  ? 'text-brand-400 font-bold underline'
                  : 'text-slate-400 hover:text-white font-medium'
              }`}
            >
              {opt.native_name}
            </Link>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
