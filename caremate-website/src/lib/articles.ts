import learnRaw from '@evergreen-learn';

export type HealthCategoryId =
  | 'prevention'
  | 'conditions'
  | 'symptoms'
  | 'family'
  | 'emergency'
  | 'care_system'
  | 'medicines'
  | 'mental'
  | 'tests'
  | 'nutrition';

export type LearnArticleSeed = {
  id: string;
  title: string;
  summary: string;
  content: string;
};

export type WebsiteArticle = LearnArticleSeed & {
  categoryId: HealthCategoryId;
  categoryName: string;
  categoryShortLabel: string;
  imageUrl: string | null;
  slug: string;
  href: string;
};

export const HEALTH_CATEGORIES = [
  {
    id: 'prevention',
    shortLabel: 'Prevention',
    name: 'Everyday Health & Prevention',
  },
  {
    id: 'conditions',
    shortLabel: 'Conditions',
    name: 'Common Conditions',
  },
  {
    id: 'symptoms',
    shortLabel: 'Symptoms',
    name: 'Symptoms & When to Seek Care',
  },
  {
    id: 'family',
    shortLabel: 'Family',
    name: 'Family Health',
  },
  {
    id: 'emergency',
    shortLabel: 'Emergency',
    name: 'Emergency & First Aid',
  },
  {
    id: 'care_system',
    shortLabel: 'Care system',
    name: 'Healthcare Navigation',
  },
  {
    id: 'medicines',
    shortLabel: 'Medicines',
    name: 'Medicines & Treatments',
  },
  {
    id: 'mental',
    shortLabel: 'Mental health',
    name: 'Mental Health & Well-being',
  },
  {
    id: 'tests',
    shortLabel: 'Tests',
    name: 'Tests & Procedures',
  },
  {
    id: 'nutrition',
    shortLabel: 'Nutrition',
    name: 'Nutrition & Healthy Living',
  },
] as const satisfies ReadonlyArray<{
  id: HealthCategoryId;
  shortLabel: string;
  name: string;
}>;

const CATEGORY_BY_ID = new Map(HEALTH_CATEGORIES.map((category) => [category.id, category]));

const LEGACY_CATEGORY_ID_MAP: Record<string, HealthCategoryId> = {
  heart: 'conditions',
  child: 'family',
  pregnancy: 'family',
  mental: 'mental',
  medication: 'medicines',
  nutrition: 'nutrition',
  fitness: 'nutrition',
  infectious: 'conditions',
};

export function slugify(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function isHealthCategoryId(value: string): value is HealthCategoryId {
  return CATEGORY_BY_ID.has(value as HealthCategoryId);
}

export function normalizeCategoryId(raw: string): HealthCategoryId | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const mapped = LEGACY_CATEGORY_ID_MAP[trimmed] ?? trimmed;
  return isHealthCategoryId(mapped) ? mapped : null;
}

export function getCategoryMeta(categoryId: string) {
  const normalized = normalizeCategoryId(categoryId);
  return normalized ? CATEGORY_BY_ID.get(normalized) : undefined;
}

function buildCatalog(raw: Record<string, LearnArticleSeed[]>): WebsiteArticle[] {
  const articles: WebsiteArticle[] = [];
  const usedSlugs = new Set<string>();

  for (const [rawCategoryId, items] of Object.entries(raw)) {
    if (!Array.isArray(items)) continue;
    const categoryId = normalizeCategoryId(rawCategoryId);
    const meta = categoryId ? CATEGORY_BY_ID.get(categoryId) : undefined;
    if (!categoryId || !meta) continue;

    for (const item of items) {
      let slug = slugify(item.title) || slugify(item.id);
      const base = slug;
      let n = 2;
      while (usedSlugs.has(`${categoryId}/${slug}`)) {
        slug = `${base}-${n}`;
        n += 1;
      }
      usedSlugs.add(`${categoryId}/${slug}`);

      articles.push({
        ...item,
        categoryId,
        categoryName: meta.name,
        categoryShortLabel: meta.shortLabel,
        imageUrl: null,
        slug,
        href: `/articles/${categoryId}/${slug}`,
      });
    }
  }

  return articles;
}

const catalog = buildCatalog(learnRaw as Record<string, LearnArticleSeed[]>);

export function listArticles(): WebsiteArticle[] {
  return catalog;
}

export function listCategoriesWithArticles(articles: WebsiteArticle[] = catalog) {
  return HEALTH_CATEGORIES.map((category) => ({
    ...category,
    articles: articles.filter((article) => article.categoryId === category.id),
  })).filter((category) => category.articles.length > 0);
}

export function listArticlesByCategory(
  categoryId: string,
  articles: WebsiteArticle[] = catalog,
): WebsiteArticle[] {
  const normalized = normalizeCategoryId(categoryId);
  if (!normalized) return [];
  return articles.filter((article) => article.categoryId === normalized);
}

export function getArticleByCategoryAndSlug(
  categoryId: string,
  slug: string,
  articles: WebsiteArticle[] = catalog,
): WebsiteArticle | undefined {
  const normalized = normalizeCategoryId(categoryId);
  if (!normalized) return undefined;
  const needle = slug.trim().toLowerCase();
  return articles.find((article) => article.categoryId === normalized && article.slug === needle);
}

export function getArticleById(
  articleId: string,
  articles: WebsiteArticle[] = catalog,
): WebsiteArticle | undefined {
  const id = articleId.trim();
  if (!id) return undefined;
  return articles.find((article) => article.id === id);
}

function readPublishedRow(value: unknown): {
  id: string;
  title: string;
  summary: string | null;
  content: string | null;
  category_id: string;
  category_name: string | null;
  image_url: string | null;
} | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  if (typeof row.id !== 'string' || typeof row.title !== 'string') return null;
  if (typeof row.category_id !== 'string') return null;
  return {
    id: row.id,
    title: row.title,
    summary: typeof row.summary === 'string' ? row.summary : null,
    content: typeof row.content === 'string' ? row.content : null,
    category_id: row.category_id,
    category_name: typeof row.category_name === 'string' ? row.category_name : null,
    image_url: typeof row.image_url === 'string' ? row.image_url : null,
  };
}

/** CareMate Learn rows from the same `articles` table the mobile app syncs. News stays out. */
export function catalogFromPublishedRows(rows: unknown[]): WebsiteArticle[] {
  const articles: WebsiteArticle[] = [];
  const usedSlugs = new Set<string>();

  for (const value of rows) {
    const row = readPublishedRow(value);
    if (!row || row.id.startsWith('currents-')) continue;
    const categoryId = normalizeCategoryId(row.category_id);
    const meta = categoryId ? CATEGORY_BY_ID.get(categoryId) : undefined;
    if (!categoryId || !meta) continue;

    let slug = slugify(row.title) || slugify(row.id);
    const base = slug;
    let n = 2;
    while (usedSlugs.has(`${categoryId}/${slug}`)) {
      slug = `${base}-${n}`;
      n += 1;
    }
    usedSlugs.add(`${categoryId}/${slug}`);

    const imageUrl = row.image_url?.trim().startsWith('https://') ? row.image_url.trim() : null;
    articles.push({
      id: row.id,
      title: row.title,
      summary: row.summary?.trim() || '',
      content: row.content ?? '',
      categoryId,
      categoryName: row.category_name?.trim() || meta.name,
      categoryShortLabel: meta.shortLabel,
      imageUrl,
      slug,
      href: `/articles/${categoryId}/${slug}`,
    });
  }

  return articles;
}

export function articlePath(article: Pick<WebsiteArticle, 'categoryId' | 'slug'>): string {
  return `/articles/${article.categoryId}/${article.slug}`;
}

/** Split evergreen body text into paragraphs for rendering. */
export function contentToParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}
