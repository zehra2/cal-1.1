/**
 * Static cPanel public_html Exporter
 *
 * Pre-renders every EJS route into clean static HTML files inside `cpanel-public_html/`
 * alongside a complete Apache `.htaccess` (clean extensionless URLs, all 301 redirects,
 * X-Robots-Tag noindex headers, and `Options -Indexes`).
 *
 * Use this if your cPanel shared hosting does NOT include "Setup Node.js App" —
 * just upload the CONTENTS of `cpanel-public_html/` into `public_html/`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';
import {
  adAboveHero,
  adMidContent1,
  adMidContent2,
  adAfterFAQ,
  adSidebar,
  adMobileAnchor,
  adForCurrentPage,
  shouldShowManualAds,
  trackAdImpression,
} from '../src/adsense.ts';
import {
  calculateStairDefaults,
  calculatePersonalLoan,
} from '../src/calculators-logic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const VIEWS_DIR = path.join(ROOT, 'views');
const PAGES_DIR = path.join(VIEWS_DIR, 'pages');
const OUT_DIR = path.join(ROOT, 'cpanel-public_html');

const NOINDEX_SLUGS = new Set<string>([
  'math/index',
  'business/ltv-cac-calculator',
  'calculators/rref',
  'calculators/determinant',
  'calculators/inverse-matrix',
  'calculators/mixed-fraction',
  'calculators/partial-derivative',
  'calculators/differential-equation',
  '404',
]);

function walkEjsPages(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      out.push(...walkEjsPages(path.join(dir, entry.name), `${prefix}${entry.name}/`));
    } else if (entry.name.endsWith('.ejs')) {
      out.push(`${prefix}${entry.name.replace(/\.ejs$/, '')}`);
    }
  }
  return out;
}

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function buildHtaccess(): string {
  return `# AmericaCalculator.com — Apache / cPanel public_html Configuration
Options -Indexes
DirectoryIndex index.html
DirectorySlash On
ErrorDocument 404 /404.html

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-XSS-Protection "1; mode=block"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "geolocation=(), microphone=(), camera=()"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set Content-Security-Policy "upgrade-insecure-requests; frame-ancestors 'self'"
</IfModule>

# LiteSpeed Page Cache & HTTP Cache-Control (improves mobile LCP / TTFB)
<IfModule LiteSpeed>
  CacheLookup on
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json application/xml image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresDefault "access plus 1 hour"
  ExpiresByType text/html "access plus 1 hour"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType image/x-icon "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType application/pdf "access plus 1 month"
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch "\\.(css|js|jpg|jpeg|png|gif|webp|svg|ico|woff2?)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "public, max-age=3600, s-maxage=86400, stale-while-revalidate=600"
  </FilesMatch>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Force HTTPS + canonical non-www (exclude /.well-known/ for AutoSSL renewals)
  RewriteCond %{REQUEST_URI} !^/\\.well-known/
  RewriteCond %{HTTPS} off [OR]
  RewriteCond %{HTTP_HOST} ^www\\.americacalculator\\.com$ [NC]
  RewriteRule ^(.*)$ https://americacalculator.com/$1 [L,R=301]

  # 1. Legacy & thin-stub 301 redirects
  RewriteRule ^calculators/concrete\\.php$ /construction/concrete-calculator [R=301,L,NC]
  RewriteRule ^calculators/home-addition-cost\\.php$ /construction/home-addition-cost-calculator [R=301,L,NC]
  RewriteRule ^calculators/cubic-yard\\.php$ /construction/cubic-yard-calculator [R=301,L,NC]
  RewriteRule ^calculators/board-foot\\.php$ /construction/board-foot-calculator [R=301,L,NC]
  RewriteRule ^calculators/stair\\.php$ /construction/stair-calculator [R=301,L,NC]
  RewriteRule ^calculators/asphalt\\.php$ /construction/asphalt-calculator [R=301,L,NC]
  RewriteRule ^calculators/sba-loan\\.php$ /loan-calculators/sba-loan-calculator [R=301,L,NC]
  RewriteRule ^calculators/rv-loan\\.php$ /loan-calculators/rv-loan-calculator [R=301,L,NC]
  RewriteRule ^calculators/land-loan\\.php$ /loan-calculators/land-loan-calculator [R=301,L,NC]
  RewriteRule ^calculators/interest-only-loan\\.php$ /loan-calculators/interest-only-loan-calculator [R=301,L,NC]
  RewriteRule ^calculators/cd-interest\\.php$ /loan-calculators/cd-interest-calculator [R=301,L,NC]
  RewriteRule ^calculators/cap-rate\\.php$ /real-estate/cap-rate-calculator [R=301,L,NC]
  RewriteRule ^calculators/markup\\.php$ /business/markup-calculator [R=301,L,NC]
  RewriteRule ^calculators/freelance-rate\\.php$ /business/freelance-rate-calculator [R=301,L,NC]
  RewriteRule ^calculators/freight-class\\.php$ /business/freight-class-calculator [R=301,L,NC]
  RewriteRule ^calculators/ohio-paycheck\\.php$ /ohio/paycheck-calculator [R=301,L,NC]
  RewriteRule ^calculators/overtime\\.php$ /ohio/overtime-calculator [R=301,L,NC]
  RewriteRule ^calculators/voltage-drop\\.php$ /technology/voltage-drop-calculator [R=301,L,NC]
  RewriteRule ^calculators/bottleneck\\.php$ /technology/bottleneck-calculator [R=301,L,NC]
  RewriteRule ^calculators/dave-ramsey-investment\\.php$ /calculators/investment-growth-calculator [R=301,L,NC]
  RewriteRule ^business/real-estate-roi-calculator/?$ /real-estate/roi-calculator [R=301,L,NC]
  RewriteRule ^business/rental-property-roi-calculator/?$ /real-estate/rental-property-calculator [R=301,L,NC]
  RewriteRule ^california/?$ /california/paycheck-calculator [R=301,L,NC]
  RewriteRule ^florida/?$ /florida/paycheck-calculator [R=301,L,NC]
  RewriteRule ^new-york/?$ /new-york/paycheck-calculator [R=301,L,NC]
  RewriteRule ^pennsylvania/?$ /pennsylvania/paycheck-calculator [R=301,L,NC]
  RewriteRule ^texas/?$ /texas/paycheck-calculator [R=301,L,NC]
  RewriteRule ^loan-calculators/mortgage-calculator/?$ /real-estate/mortgage-calculator [R=301,L,NC]
  RewriteRule ^real-estate/noi-calculator/?$ /real-estate/cap-rate-calculator [R=301,L,NC]
  RewriteRule ^real-estate/house-hacking-calculator/?$ /real-estate/rental-yield-calculator [R=301,L,NC]
  RewriteRule ^business/freelance-rate/?$ /business/freelance-rate-calculator [R=301,L,NC]
  RewriteRule ^calculators/retirement-saving/?$ /calculators/retirement-savings [R=301,L,NC]
  RewriteRule ^blog/how-to-calculate-closing-cost/?$ /blog/how-to-calculate-closing-costs [R=301,L,NC]
  RewriteRule ^blog/nominal-vs-actual-lumber-dimension/?$ /blog/nominal-vs-actual-lumber-dimensions [R=301,L,NC]
  RewriteRule ^blog/how-much-are-closing-costs-in-texa/?$ /blog/how-much-are-closing-costs-in-texas [R=301,L,NC]
  RewriteRule ^real-estate/closing-cost-calculator-texa/?$ /real-estate/closing-cost-calculator-texas [R=301,L,NC]
  RewriteRule ^calculators/cd-interest/?$ /loan-calculators/cd-interest-calculator [R=301,L,NC]
  RewriteRule ^methodology/?$ /about [R=301,L,NC]
  RewriteRule ^disclaimer/?$ /terms-and-conditions [R=301,L,NC]
  RewriteRule ^terms-and-condition/?$ /terms-and-conditions [R=301,L,NC]

  # Strip legacy .php extensions cleanly
  RewriteRule ^index\\.php$ / [R=301,L,NC]
  RewriteRule ^(.+)\\.php$ /$1 [R=301,L,NC]

  # Enforce canonical no-trailing-slash on leaf pages (directory hubs keep trailing slash via DirectorySlash On)
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(.+)/$ /$1 [R=301,L]

  # Internal clean aliases
  RewriteRule ^real-estate/how-much-house-can-i-afford/?$ /real-estate/home-affordability-calculator.html [L,NC]
  RewriteRule ^real-estate/closing-cost-calculator-for-investment-property/?$ /real-estate/investment-property-closing-cost-calculator.html [L,NC]
  RewriteRule ^loan-calculators/mortgage-payoff-calculator-with-extra-payments/?$ /loan-calculators/mortgage-payoff-calculator.html [L,NC]
  RewriteRule ^loan-calculators/extra-mortgage-payment-calculator/?$ /loan-calculators/mortgage-payoff-calculator.html [L,NC]

  # Clean extensionless URL -> .html file
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME}.html -f
  RewriteRule ^(.+)$ $1.html [L]
</IfModule>

# Noindex headers for off-niche/academic pages
<IfModule mod_headers.c>
  <If "%{REQUEST_URI} =~ m#^/(math/|business/ltv-cac-calculator|calculators/(rref|determinant|inverse-matrix|mixed-fraction|partial-derivative|differential-equation))#">
    Header set X-Robots-Tag "noindex, nofollow"
  </If>
</IfModule>
`;
}

function main() {
  const metaPath = path.join(ROOT, 'src', 'pages-meta.json');
  const pagesMeta: Record<string, any> = fs.existsSync(metaPath)
    ? JSON.parse(fs.readFileSync(metaPath, 'utf8'))
    : {};

  if (fs.existsSync(OUT_DIR)) {
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const now = new Date();
  const currentYear = String(now.getFullYear());
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonthYear = `${months[now.getMonth()]} ${currentYear}`;
  const currentDateShort = `${shortMonths[now.getMonth()]} ${now.getDate()}, ${currentYear}`;
  const currentYearMonth = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const slugs = walkEjsPages(PAGES_DIR).sort();
  let renderedCount = 0;

  for (const slug of slugs) {
    const templatePath = path.join(PAGES_DIR, `${slug}.ejs`);
    const meta = pagesMeta[slug] || {};
    const rawPath =
      slug === 'index'
        ? '/'
        : slug.endsWith('/index')
        ? `/${slug.replace(/\/index$/, '/')}`
        : `/${slug}`;
    const canonicalUrl = `https://americacalculator.com${rawPath.toLowerCase()}`;
    const isNoindex = NOINDEX_SLUGS.has(slug) || slug.startsWith('math/');

    let extra: Record<string, unknown> = {};
    if (slug === 'construction/stair-calculator') extra = calculateStairDefaults({});
    else if (slug === 'construction/asphalt-calculator' || slug === 'loan-calculators/cd-interest-calculator' || slug === 'business/freight-class-calculator') {
      extra = { post: {}, result: null };
    } else if (slug === 'loan-calculators/personal-loan-calculator') {
      extra = calculatePersonalLoan(null);
    } else if (slug === 'contact') {
      extra = {
        success: false,
        errors: [],
        mailerError: '',
        form: { name: '', email: '', subject: '', message: '' },
        csrfToken: '',
      };
    }

    const templateSource = fs.readFileSync(templatePath, 'utf8');
    const hasManualAds = /adAboveHero|adMidContent1|adMidContent2|adAfterFAQ|adSidebar|adForCurrentPage/.test(templateSource);
    const showFallbackFooterAd = shouldShowManualAds(slug, isNoindex) && !hasManualAds;

    const locals = {
      baseUrl: '',
      reqPath: rawPath,
      currentPage: path.basename(slug),
      currentYear,
      currentMonthYear,
      currentDateShort,
      currentYearMonth,
      canonicalUrl,
      pageTitle: meta.pageTitle || 'AmericaCalculator.com - Free Online Calculators',
      metaDescription:
        meta.metaDescription ||
        'Free online calculators for finance, loans, real estate, construction, and more.',
      metaKeywords: meta.metaKeywords || 'calculator, online calculator, free calculator',
      pageUpdated: meta.pageUpdated || `${currentYear}-01-01`,
      ogImage: meta.ogImage || 'https://americacalculator.com/image/logo-america%20calculator.jpg',
      ogImageWidth: meta.ogImageWidth || '1200',
      ogImageHeight: meta.ogImageHeight || '630',
      schemaData: meta.schemaData || null,
      noindex: isNoindex,
      showFallbackFooterAd,
      adAboveHero,
      adMidContent1,
      adMidContent2,
      adAfterFAQ,
      adSidebar,
      adMobileAnchor,
      adForCurrentPage: () => adForCurrentPage(rawPath),
      trackAdImpression,
      ...extra,
    };

    const html = ejs.render(templateSource, locals, {
      filename: templatePath,
    });

    const outPath = path.join(OUT_DIR, `${slug}.html`);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    renderedCount++;
  }

  // Copy static assets & crawler files
  for (const dirName of ['css', 'js', 'image', 'downloads', 'calculator']) {
    copyDirRecursive(path.join(ROOT, dirName), path.join(OUT_DIR, dirName));
  }
  const roiXmlSrc = path.join(ROOT, 'downloads', 'roi-calculator-excel-template-2026-usa.xml');
  if (fs.existsSync(roiXmlSrc)) {
    fs.mkdirSync(path.join(OUT_DIR, 'downloads'), { recursive: true });
    fs.copyFileSync(roiXmlSrc, path.join(OUT_DIR, 'downloads', 'roi-calculator-excel-template-2026-usa.xlsx'));
  }
  const pdfSrc = path.join(ROOT, 'real-estate', 'rental-property-analysis-template.pdf');
  if (fs.existsSync(pdfSrc)) {
    fs.mkdirSync(path.join(OUT_DIR, 'real-estate'), { recursive: true });
    fs.copyFileSync(pdfSrc, path.join(OUT_DIR, 'real-estate', 'rental-property-analysis-template.pdf'));
  }
  for (const fileName of ['ads.txt', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
    const src = path.join(ROOT, fileName);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(OUT_DIR, fileName));
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, '.htaccess'), buildHtaccess(), 'utf8');
  console.log(`cPanel static bundle ready in cpanel-public_html/: ${renderedCount} HTML pages + .htaccess + static assets.`);
}

main();
