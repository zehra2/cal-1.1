import fs from 'node:fs';
import path from 'node:path';
import ejs from 'ejs';

export interface ExtractedFaq {
  q: string;
  a: string;
}

const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  hellip: '...',
  times: '×',
  divide: '÷',
  minus: '-',
  plusmn: '±',
  ge: '≥',
  le: '≤',
  deg: '°',
  copy: '©',
  reg: '®',
  rarr: '→',
  rsaquo: '›',
  bull: '•',
  middot: '·',
  frac12: '1/2',
  frac14: '1/4',
  frac34: '3/4',
};

function decodeEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-zA-Z0-9]+);/g, (full, name) => ENTITY_MAP[name.toLowerCase()] ?? full);
}

function cleanText(html: string): string {
  const noEjs = html
    .replace(/<%=\s*currentYear\s*%>/g, '2026')
    .replace(/<%=\s*currentMonthYear\s*%>/g, 'November 2026')
    .replace(/<%=\s*currentDateShort\s*%>/g, 'Nov 19, 2026')
    .replace(/<%[\s\S]*?%>/g, ' ');

  const stripped = noEjs
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<span[^>]*class="[^"]*(?:icon|arrow|chevron|toggle|plus|caret)[^"]*"[^>]*>[\s\S]*?<\/span>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|li|div|tr)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  return decodeEntities(stripped)
    .replace(/\\\$/g, '$')
    .replace(/\s+/g, ' ')
    .replace(/^\s*(?:Q\s*\d+\s*[:.)-]|\d+\.\s+)\s*/i, '')
    .replace(/\s*[+−▼▲▸▾]\s*$/, '')
    .trim();
}

function renderEjsBodySafely(rawEjs: string): string {
  // Strip partial includes (header/footer) so we only render the page body
  const withoutIncludes = rawEjs.replace(/<%-\s*include\([^)]*\)\s*%>/g, '');
  const stubLocals: Record<string, unknown> = {
    baseUrl: '',
    reqPath: '/',
    currentPage: 'index',
    currentYear: '2026',
    currentMonthYear: 'November 2026',
    currentDateShort: 'Nov 19, 2026',
    currentYearMonth: '2026-11',
    canonicalUrl: 'https://americacalculator.com/',
    pageTitle: 'AmericaCalculator',
    metaDescription: '',
    metaKeywords: '',
    pageUpdated: '2026-11-19',
    ogImage: 'https://americacalculator.com/image/logo-america%20calculator.jpg',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    schemaData: null,
    adAboveHero: () => '',
    adMidContent1: () => '',
    adMidContent2: () => '',
    adAfterFAQ: () => '',
    adSidebar: () => '',
    adMobileAnchor: () => '',
    adForCurrentPage: () => '',
    showFallbackFooterAd: false,
    trackAdImpression: () => '',
    csrfToken: '',
    contactSuccess: false,
    contactError: '',
    formData: {},
    cdResult: null,
    asphaltResult: null,
    freightResult: null,
    stairDefaults: {},
    loanResult: null,
    query: {},
  };

  try {
    return ejs.render(withoutIncludes, stubLocals);
  } catch {
    // Fallback: if a template references page-specific server locals outside the FAQ section,
    // render only any <% const _faqs = ... %> blocks directly if present
    return rawEjs.replace(
      /<%\s*const\s+_faqs\s*=\s*(\[[\s\S]*?\]);[\s\S]*?%>/g,
      (match) => {
        try {
          return ejs.render(match + '<% _faqs.forEach(function(f){ %><div class="faq-item"><div class="faq-q"><%- f[0] %></div><div class="faq-a"><%- f[1] %></div></div><% }); %>', stubLocals);
        } catch {
          return match;
        }
      }
    );
  }
}

/**
 * Extracts balanced inner HTML of elements matching a given opening-tag regex.
 */
function extractMatchedElements(html: string, openTagRegex: RegExp): Array<{ tag: string; full: string; inner: string; index: number }> {
  const results: Array<{ tag: string; full: string; inner: string; index: number }> = [];
  const flags = openTagRegex.flags.includes('g') ? openTagRegex.flags : openTagRegex.flags + 'g';
  const re = new RegExp(openTagRegex.source, flags);
  let match: RegExpExecArray | null;

  while ((match = re.exec(html)) !== null) {
    const startIdx = match.index;
    const tag = match[1].toLowerCase();
    const openEnd = startIdx + match[0].length;
    const tagRe = new RegExp(`<(\\/)?${tag}\\b[^>]*>`, 'gi');
    tagRe.lastIndex = openEnd;

    let depth = 1;
    let endIdx = -1;
    let innerEnd = -1;
    let m2: RegExpExecArray | null;
    while ((m2 = tagRe.exec(html)) !== null) {
      if (m2[1]) {
        depth--;
        if (depth === 0) {
          innerEnd = m2.index;
          endIdx = m2.index + m2[0].length;
          break;
        }
      } else if (!m2[0].endsWith('/>')) {
        depth++;
      }
    }

    if (endIdx !== -1) {
      results.push({
        tag,
        full: html.slice(startIdx, endIdx),
        inner: html.slice(openEnd, innerEnd),
        index: startIdx,
      });
      re.lastIndex = endIdx;
    }
  }
  return results;
}

/**
 * Extracts visible FAQ Question & Answer pairs from any calculator, blog, or hub EJS template.
 */
export function extractFaqsFromEjs(rawEjs: string): ExtractedFaq[] {
  const rendered = renderEjsBodySafely(rawEjs);
  const body = rendered
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '');

  const seen = new Set<string>();
  const faqs: ExtractedFaq[] = [];

  const pushFaq = (rawQ: string, rawA: string) => {
    const q = cleanText(rawQ);
    const a = cleanText(rawA);
    if (q.length < 8 || a.length < 15) return;
    const key = q.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    faqs.push({ q, a });
  };

  // Strategy 1: FAQ item/card/box containers (e.g., .faq-item, .ac-faq-item, .rc-faq-item, .hac-faq-card, .faq-box, .faq-card)
  const containerRegex =
    /<(div|article|li)\b[^>]*class="[^"]*\b(?:[a-z0-9-]+-)?faq-(?:item|card|box|entry)\b[^"]*"[^>]*>/gi;
  const containers = extractMatchedElements(body, containerRegex);

  for (const c of containers) {
    // 1a. Explicit question/answer class inside container
    const qMatches = extractMatchedElements(
      c.inner,
      /<(div|button|h2|h3|h4|dt|p|span|strong)\b[^>]*class="[^"]*\b(?:[a-z0-9-]+-)?faq-(?:q|question|trigger)\b[^"]*"[^>]*>/gi
    );
    const aMatches = extractMatchedElements(
      c.inner,
      /<(div|dd|p)\b[^>]*class="[^"]*\b(?:[a-z0-9-]+-)?faq-(?:a|answer)\b[^"]*"[^>]*>/gi
    );

    if (qMatches.length > 0 && aMatches.length > 0) {
      pushFaq(qMatches[0].inner, aMatches[0].inner);
      continue;
    }

    // 1b. Heading (h2/h3/h4) or <button> or <strong> followed by answer content inside container
    const headMatch = c.inner.match(/<(h[2-5]|button|strong)\b[^>]*>([\s\S]*?)<\/\1>/i);
    if (headMatch) {
      const qHtml = headMatch[2];
      const remainder = c.inner.slice((headMatch.index ?? 0) + headMatch[0].length);
      if (remainder.trim()) {
        pushFaq(qHtml, remainder);
      }
    }
  }

  // Strategy 2: <details><summary>...</summary>...</details>
  if (faqs.length === 0) {
    const details = extractMatchedElements(body, /<(details)\b[^>]*>/gi);
    for (const d of details) {
      const sumMatch = d.inner.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
      if (sumMatch) {
        const rest = d.inner.slice((sumMatch.index ?? 0) + sumMatch[0].length);
        pushFaq(sumMatch[1], rest);
      }
    }
  }

  // Strategy 3: Standalone FAQ heading ("Frequently Asked Questions") followed by <strong>/<h3-4> + <p> blocks (e.g., contact.ejs)
  if (faqs.length === 0) {
    const faqHeadingRe = /<h2\b[^>]*>[^<]*(?:Frequently Asked Questions|\bFAQ\b)[^<]*<\/h2>/i;
    const hMatch = faqHeadingRe.exec(body);
    if (hMatch) {
      const afterHeading = body.slice(hMatch.index + hMatch[0].length);
      const nextMajor = afterHeading.search(/<\/(?:section|article|main)>|<h2\b/i);
      const faqSlice = nextMajor !== -1 ? afterHeading.slice(0, nextMajor) : afterHeading.slice(0, 6000);
      const pairRe = /<(h[34]|strong)\b[^>]*>([\s\S]*?\?[\s\S]*?)<\/\1>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
      let pm: RegExpExecArray | null;
      while ((pm = pairRe.exec(faqSlice)) !== null) {
        pushFaq(pm[2], pm[3]);
      }
    }
  }

  return faqs;
}

const CATEGORY_MAP: Record<string, { label: string; url: string; appCategory: string }> = {
  construction: {
    label: 'Construction Calculators',
    url: 'https://americacalculator.com/construction/',
    appCategory: 'UtilitiesApplication',
  },
  'loan-calculators': {
    label: 'Loan Calculators',
    url: 'https://americacalculator.com/loan-calculators/',
    appCategory: 'FinanceApplication',
  },
  'real-estate': {
    label: 'Real Estate Calculators',
    url: 'https://americacalculator.com/real-estate/',
    appCategory: 'FinanceApplication',
  },
  business: {
    label: 'Business & ROI Calculators',
    url: 'https://americacalculator.com/business/',
    appCategory: 'FinanceApplication',
  },
  ohio: {
    label: 'Ohio Tax & Paycheck Calculators',
    url: 'https://americacalculator.com/ohio/',
    appCategory: 'FinanceApplication',
  },
  california: {
    label: 'California Paycheck Calculator',
    url: 'https://americacalculator.com/california/paycheck-calculator',
    appCategory: 'FinanceApplication',
  },
  texas: {
    label: 'Texas Paycheck Calculator',
    url: 'https://americacalculator.com/texas/paycheck-calculator',
    appCategory: 'FinanceApplication',
  },
  florida: {
    label: 'Florida Paycheck Calculator',
    url: 'https://americacalculator.com/florida/paycheck-calculator',
    appCategory: 'FinanceApplication',
  },
  'new-york': {
    label: 'New York Paycheck Calculator',
    url: 'https://americacalculator.com/new-york/paycheck-calculator',
    appCategory: 'FinanceApplication',
  },
  pennsylvania: {
    label: 'Pennsylvania Paycheck Calculator',
    url: 'https://americacalculator.com/pennsylvania/paycheck-calculator',
    appCategory: 'FinanceApplication',
  },
  calculators: {
    label: 'Financial Calculators',
    url: 'https://americacalculator.com/loan-calculators/',
    appCategory: 'FinanceApplication',
  },
  technology: {
    label: 'Electrical & Tech Calculators',
    url: 'https://americacalculator.com/technology/voltage-drop-calculator',
    appCategory: 'UtilitiesApplication',
  },
  blog: {
    label: 'Guides & Articles',
    url: 'https://americacalculator.com/blog/',
    appCategory: 'ReferenceApplication',
  },
  downloads: {
    label: 'Free Templates & Downloads',
    url: 'https://americacalculator.com/downloads/',
    appCategory: 'UtilitiesApplication',
  },
  insurance: {
    label: 'Insurance Calculators',
    url: 'https://americacalculator.com/insurance/',
    appCategory: 'FinanceApplication',
  },
};

const STATIC_NON_CALC_SLUGS = new Set([
  'index',
  'contact',
  'about',
  'methodology',
  'privacy-policy',
  'terms-and-conditions',
  '404',
]);

function isCalculatorSlug(slug: string): boolean {
  if (STATIC_NON_CALC_SLUGS.has(slug)) return false;
  if (slug.endsWith('/index')) return false;
  if (slug.startsWith('blog/') || slug.startsWith('downloads/')) return false;
  return true;
}

interface EditorialPerson {
  name: string;
  jobTitle: string;
  url: string;
}

const EDITORIAL_TEAM: Record<'james' | 'sarah' | 'marcus' | 'daniel', EditorialPerson> = {
  james: {
    name: 'James Carter',
    jobTitle: 'Senior Financial Analyst — Loans & SBA Finance',
    url: 'https://americacalculator.com/about#team',
  },
  sarah: {
    name: 'Sarah Mitchell, CPP',
    jobTitle: 'Certified Payroll Professional — Ohio & US Tax Compliance',
    url: 'https://americacalculator.com/about#team',
  },
  marcus: {
    name: 'Marcus Webb',
    jobTitle: 'Licensed Real Estate Broker & Investment Property Analyst',
    url: 'https://americacalculator.com/about#team',
  },
  daniel: {
    name: 'Daniel Brooks',
    jobTitle: 'Senior Residential & Commercial Construction Estimator',
    url: 'https://americacalculator.com/about#team',
  },
};

export function getAuthorReviewerForSlug(slug: string): { author: EditorialPerson; reviewer: EditorialPerson } {
  const s = slug.toLowerCase();
  if (
    s.startsWith('construction/') ||
    s.startsWith('technology/') ||
    /lumber|board-feet|renovation|remodel|roof|square-f|second-story|concrete|stair|asphalt|deck|fence|framing|drywall|mulch|gravel|paint|tile|paver|rebar|baluster/.test(s)
  ) {
    return { author: EDITORIAL_TEAM.daniel, reviewer: EDITORIAL_TEAM.james };
  }
  if (
    s.startsWith('ohio/') ||
    s.startsWith('california/') ||
    s.startsWith('texas/') ||
    s.startsWith('florida/') ||
    s.startsWith('new-york/') ||
    s.startsWith('pennsylvania/') ||
    /paycheck|income-tax|overtime|withholding|salary|payroll|freelancer-tax|health-insurance/.test(s)
  ) {
    return { author: EDITORIAL_TEAM.sarah, reviewer: EDITORIAL_TEAM.james };
  }
  if (
    s.startsWith('real-estate/') ||
    /cap-rate|closing-cost|down-payment|house-can-i-afford|cash-on-cash|property-tax|rental|mortgage|brrrr|dscr|dti|debt-to-income|home-equity|home-inspection/.test(s)
  ) {
    return { author: EDITORIAL_TEAM.marcus, reviewer: EDITORIAL_TEAM.james };
  }
  return { author: EDITORIAL_TEAM.james, reviewer: EDITORIAL_TEAM.marcus };
}

function schemaHasFaqPage(schemaData: unknown): boolean {
  if (!schemaData) return false;
  try {
    return JSON.stringify(schemaData).includes('"FAQPage"');
  } catch {
    return false;
  }
}

export function buildPageSchemaGraph(params: {
  slug: string;
  pageTitle: string;
  metaDescription: string;
  pageUpdated?: string;
  ogImage?: string;
  faqs: ExtractedFaq[];
}): Record<string, unknown> {
  const { slug, pageTitle, metaDescription, pageUpdated, ogImage, faqs } = params;
  const folder = slug.includes('/') ? slug.split('/')[0] : '';
  const canonicalUrl =
    slug === 'index'
      ? 'https://americacalculator.com/'
      : slug.endsWith('/index')
      ? `https://americacalculator.com/${slug.replace(/\/index$/, '/')}`
      : `https://americacalculator.com/${slug}`;

  const cleanName = (pageTitle || slug)
    .split('|')[0]
    .replace(/\s*[—-]\s*AmericaCalculator(?:\.com)?$/i, '')
    .trim();

  const catInfo = CATEGORY_MAP[folder];
  const { author, reviewer } = getAuthorReviewerForSlug(slug);
  const dateModified = pageUpdated || '2026-12-02';
  const imageUrl = ogImage || 'https://americacalculator.com/image/logo-america%20calculator.jpg';
  const graph: Array<Record<string, unknown>> = [];

  if (isCalculatorSlug(slug)) {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#app`,
      name: cleanName,
      url: canonicalUrl,
      applicationCategory: catInfo?.appCategory || 'UtilitiesApplication',
      operatingSystem: 'All',
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: metaDescription || cleanName,
      author: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.jobTitle,
        url: author.url,
      },
      reviewedBy: {
        '@type': 'Person',
        name: reviewer.name,
        jobTitle: reviewer.jobTitle,
        url: reviewer.url,
      },
      publisher: { '@id': 'https://americacalculator.com/#organization' },
    });
  } else if (slug.startsWith('blog/') && slug !== 'blog/index') {
    graph.push({
      '@type': 'Article',
      '@id': `${canonicalUrl}#article`,
      headline: cleanName,
      description: metaDescription || cleanName,
      url: canonicalUrl,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      image: imageUrl,
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      datePublished: dateModified,
      dateModified,
      author: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.jobTitle,
        url: author.url,
      },
      reviewedBy: {
        '@type': 'Person',
        name: reviewer.name,
        jobTitle: reviewer.jobTitle,
        url: reviewer.url,
      },
      publisher: { '@id': 'https://americacalculator.com/#organization' },
    });
  } else if (slug.startsWith('downloads/') && slug !== 'downloads/index') {
    const fileMatch = slug.split('/')[1];
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#app`,
      name: cleanName,
      description: metaDescription || cleanName,
      url: canonicalUrl,
      applicationCategory: /renovation|material/.test(slug) ? 'UtilitiesApplication' : 'FinanceApplication',
      operatingSystem: 'Microsoft Excel, Google Sheets, Apple Numbers, LibreOffice',
      browserRequirements: 'Requires Excel, Google Sheets, Apple Numbers, or LibreOffice Calc',
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      downloadUrl: `https://americacalculator.com/downloads/files/${fileMatch}.xlsx`,
      fileFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dateModified,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      isPartOf: { '@id': 'https://americacalculator.com/#website' },
      publisher: { '@id': 'https://americacalculator.com/#organization' },
      reviewedBy: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.jobTitle,
        url: author.url,
      },
    });
  } else {
    const pageType =
      slug === 'about'
        ? 'AboutPage'
        : slug === 'contact'
        ? 'ContactPage'
        : slug.endsWith('/index')
        ? 'CollectionPage'
        : 'WebPage';
    graph.push({
      '@type': pageType,
      '@id': `${canonicalUrl}#webpage`,
      name: cleanName,
      description: metaDescription || cleanName,
      url: canonicalUrl,
      inLanguage: 'en-US',
      isPartOf: { '@id': 'https://americacalculator.com/#website' },
      publisher: { '@id': 'https://americacalculator.com/#organization' },
    });
  }

  // BreadcrumbList (skip root homepage)
  if (slug !== 'index') {
    const items: Array<Record<string, unknown>> = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://americacalculator.com/' },
    ];
    if (catInfo && catInfo.url !== canonicalUrl) {
      items.push({ '@type': 'ListItem', position: 2, name: catInfo.label, item: catInfo.url });
      items.push({ '@type': 'ListItem', position: 3, name: cleanName, item: canonicalUrl });
    } else {
      items.push({ '@type': 'ListItem', position: 2, name: cleanName, item: canonicalUrl });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
  }

  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

/**
 * Populates or updates structured JSON-LD in `meta` for EVERY indexable page in `views/pages/`:
 * - Calculator pages: WebApplication + BreadcrumbList (+ FAQPage when visible FAQs exist)
 * - Blog guides: Article (with named Person author & reviewer) + BreadcrumbList (+ FAQPage)
 * - Hub & static pages: CollectionPage/AboutPage/ContactPage/WebPage + BreadcrumbList (+ FAQPage)
 * Preserves hand-crafted calculator schemas in `curatedSlugs` that already contain a FAQPage node.
 */
export function syncAllFaqSchemas(options: {
  viewsPagesDir: string;
  slugs: string[];
  meta: Record<string, any>;
  curatedSlugs?: Set<string>;
  excludedSlugs?: Set<string>;
}): { updated: number; preserved: number; totalWithFaqSchema: number; totalQuestions: number } {
  const { viewsPagesDir, slugs, meta, curatedSlugs = new Set(), excludedSlugs = new Set() } = options;
  let updated = 0;
  let preserved = 0;
  let totalWithFaqSchema = 0;
  let totalQuestions = 0;

  for (const slug of slugs) {
    if (excludedSlugs.has(slug) || slug.startsWith('math/')) continue;

    const existing = meta[slug] || {};
    if (curatedSlugs.has(slug) && schemaHasFaqPage(existing.schemaData)) {
      preserved++;
      totalWithFaqSchema++;
      const graph = (existing.schemaData as any)?.['@graph'] || [];
      const faqNode = graph.find((n: any) => n?.['@type'] === 'FAQPage');
      totalQuestions += Array.isArray(faqNode?.mainEntity) ? faqNode.mainEntity.length : 0;
      continue;
    }

    const filePath = path.join(viewsPagesDir, `${slug}.ejs`);
    if (!fs.existsSync(filePath)) continue;
    const rawEjs = fs.readFileSync(filePath, 'utf8');
    const faqs = extractFaqsFromEjs(rawEjs);

    const pageTitle = existing.pageTitle || slug.split('/').pop()!.replace(/-/g, ' ');
    const metaDescription = existing.metaDescription || pageTitle;
    meta[slug] = {
      ...existing,
      schemaData: buildPageSchemaGraph({
        slug,
        pageTitle,
        metaDescription,
        pageUpdated: existing.pageUpdated,
        ogImage: existing.ogImage,
        faqs,
      }),
    };
    updated++;
    if (faqs.length > 0) {
      totalWithFaqSchema++;
      totalQuestions += faqs.length;
    }
  }

  return { updated, preserved, totalWithFaqSchema, totalQuestions };
}
