import { useEffect, useState } from 'react';

import {
  catalogFromPublishedRows,
  listArticles,
  type WebsiteArticle,
} from '@/lib/articles';
import { isSupabaseConfigured, supabaseRestHeaders, supabaseRestUrl } from '@/lib/supabase';

export type PublishedCatalog = {
  articles: WebsiteArticle[];
  /** `published` is the Supabase catalog the mobile app syncs. `bundled` is the seed file. */
  source: 'loading' | 'published' | 'bundled';
};

const PUBLISHED_QUERY = new URLSearchParams({
  select: 'id,title,summary,content,category_id,category_name,image_url',
  deleted_at: 'is.null',
  published_at: 'not.is.null',
  source_url: 'is.null',
  order: 'title.asc',
  limit: '1000',
}).toString();

/**
 * Published CareMate Learn articles. Returns null when Supabase is not configured
 * or the request fails, so callers can keep the bundled seed catalog.
 */
export async function fetchPublishedLearnArticles(): Promise<WebsiteArticle[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const response = await fetch(supabaseRestUrl('articles', PUBLISHED_QUERY), {
      headers: supabaseRestHeaders(),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) return null;
    return catalogFromPublishedRows(rows);
  } catch {
    return null;
  }
}

export function usePublishedArticles(): PublishedCatalog {
  const [catalog, setCatalog] = useState<PublishedCatalog>({
    articles: [],
    source: 'loading',
  });

  useEffect(() => {
    let cancelled = false;
    void fetchPublishedLearnArticles().then((published) => {
      if (cancelled) return;
      if (published) {
        setCatalog({ articles: published, source: 'published' });
        return;
      }
      setCatalog({ articles: listArticles(), source: 'bundled' });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return catalog;
}
