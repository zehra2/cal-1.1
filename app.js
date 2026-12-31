// server.ts
import express from "express";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

// src/adsense.ts
var adsensePublisher = "ca-pub-2047576600281805";
var adsEnabled = true;
var adSlots = {
  hero_leaderboard: "6715403966",
  mid_content_1: "3163885774",
  mid_content_2: "7206358557",
  after_faq: "5893276886",
  mobile_anchor: "6664147080",
  sidebar_ad: "8659041023"
};
var EXCLUDED_AD_SLUGS = /* @__PURE__ */ new Set([
  "about",
  "contact",
  "privacy-policy",
  "terms-and-conditions",
  "404"
]);
function shouldShowManualAds(slugKey, isNoindex = false) {
  if (!adsEnabled) return false;
  if (isNoindex) return false;
  if (EXCLUDED_AD_SLUGS.has(slugKey)) return false;
  return true;
}
function buildAdUnit(slotKey, format = "auto", sizeStyle = "banner") {
  if (!adsEnabled) {
    return "<!-- Ads disabled -->";
  }
  const slotId = adSlots[slotKey] ?? "";
  if (!slotId || slotId.includes("SLOT_ID")) {
    return `<!-- AD SETUP NEEDED: ${slotKey} -->`;
  }
  const styles = {
    banner: "display:block;width:100%;max-width:1120px;margin:1.5rem auto;padding:0 12px;text-align:center;min-height:90px;overflow:hidden;box-sizing:border-box;",
    rect: "display:block;width:100%;max-width:1120px;margin:1.75rem auto;padding:0 12px;text-align:center;min-height:250px;overflow:hidden;box-sizing:border-box;",
    square: "display:block;width:100%;max-width:1120px;margin:1.5rem auto;padding:0 12px;text-align:center;min-height:280px;overflow:hidden;box-sizing:border-box;",
    mobile: "display:inline-block;width:320px;height:50px;"
  };
  const style = styles[sizeStyle] ?? styles.banner;
  return `
    <div class="ad-container" aria-label="Advertisement" style="${style}">
        <div style="font-size:10px;line-height:1;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8;margin:0 0 6px;">Advertisement</div>
        <ins class="adsbygoogle"
             style="display:block;width:100%;"
             data-ad-client="${adsensePublisher}"
             data-ad-slot="${slotId}"
             data-ad-format="${format}"
             data-full-width-responsive="true"></ins>
        <script>(function(){var s=document.currentScript,ins=s&&s.previousElementSibling;function tryPush(){if(!ins||ins.getAttribute('data-ac-pushed'))return;var w=ins.getBoundingClientRect().width||ins.offsetWidth||0;if(w>0){ins.setAttribute('data-ac-pushed','1');try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}}else if(!ins.getAttribute('data-ac-waited')){ins.setAttribute('data-ac-waited','1');window.addEventListener('load',tryPush,{once:true});window.addEventListener('resize',tryPush,{once:true});}}tryPush();})();</script>
    </div>`;
}
function adAboveHero() {
  return buildAdUnit("hero_leaderboard", "auto", "banner");
}
function adMidContent1() {
  return buildAdUnit("mid_content_1", "auto", "rect");
}
function adMidContent2() {
  return buildAdUnit("mid_content_2", "auto", "rect");
}
function adAfterFAQ() {
  return buildAdUnit("after_faq", "auto", "rect");
}
function adSidebar() {
  return buildAdUnit("sidebar_ad", "auto", "square");
}
function adMobileAnchor() {
  if (!adsEnabled) return "<!-- Ads disabled -->";
  const slotId = adSlots.mobile_anchor ?? "";
  if (!slotId || slotId.includes("SLOT_ID")) return "";
  return `
    <div id="mobile-anchor-ad" style="position:fixed;bottom:0;left:0;right:0;text-align:center;background:#fff;border-top:1px solid #e2e8f0;padding:4px;z-index:9999;display:none;">
        <ins class="adsbygoogle"
             style="display:inline-block;width:320px;height:50px"
             data-ad-client="${adsensePublisher}"
             data-ad-slot="${slotId}"></ins>
    </div>
    <script>
    (function() {
        if (window.innerWidth < 640) {
            var el = document.getElementById("mobile-anchor-ad");
            if (el) {
                el.style.display = "block";
                document.body.style.paddingBottom = "60px";
                var ins = el.querySelector('ins.adsbygoogle');
                if (ins && !ins.getAttribute('data-ac-pushed')) {
                    var w = ins.getBoundingClientRect().width || ins.offsetWidth || 0;
                    if (w > 0) {
                        ins.setAttribute('data-ac-pushed', '1');
                        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
                    }
                }
            }
        }
    })();
    </script>`;
}
function adForCurrentPage(uri = "") {
  if (uri.includes("/real-estate/")) return adMidContent1();
  if (uri.includes("/finance/")) return adMidContent1();
  if (uri.includes("/health/")) return adMidContent2();
  return adMidContent1();
}
function trackAdImpression(_slotName) {
  return "";
}

// src/calculators-logic.ts
function fmt(n, decimals = 2) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}
function pfmt(val) {
  const num = typeof val === "string" ? parseFloat(val.replace(/,/g, "")) : val;
  return "$" + fmt(Number.isFinite(num) ? num : 0, 2);
}
function calculateCd(body) {
  const principal = parseFloat(body.principal || "10000") || 1e4;
  const rate = (parseFloat(body.rate || "5.0") || 5) / 100;
  const years = parseFloat(body.years || "1") || 1;
  let freq = parseInt(body.compound_frequency || "365", 10);
  if (!Number.isFinite(freq) || freq <= 0) freq = 365;
  const amount = principal * Math.pow(1 + rate / freq, freq * years);
  const interest = amount - principal;
  const apy = (Math.pow(1 + rate / freq, freq) - 1) * 100;
  return {
    principal: fmt(principal, 2),
    total_amount: fmt(amount, 2),
    total_interest: fmt(interest, 2),
    apy: Math.round(apy * 1e3) / 1e3,
    years
  };
}
function calculateAsphalt(body) {
  const length = parseFloat(body.length || "0");
  const width = parseFloat(body.width || "0");
  const depth = parseFloat(body.depth || "3");
  const pricePerTon = parseFloat(body.price_per_ton || "100");
  if (!(length > 0 && width > 0 && depth > 0)) return null;
  const depthFeet = depth / 12;
  const sqFt = length * width;
  const cubicFeet = sqFt * depthFeet;
  const cubicYards = cubicFeet / 27;
  const tonsNeeded = cubicYards * 2.025;
  const costEstimate = tonsNeeded * pricePerTon;
  return {
    sq_ft: fmt(sqFt, 1),
    cubic_feet: fmt(cubicFeet, 2),
    cubic_yards: fmt(cubicYards, 2),
    tons: fmt(tonsNeeded, 2),
    tons_with_waste: fmt(tonsNeeded * 1.05, 2),
    cost: fmt(costEstimate, 2)
  };
}
function calculateFreightClass(body) {
  const weight = parseFloat(body.weight || "0");
  const length = parseFloat(body.length || "0");
  const width = parseFloat(body.width || "0");
  const height = parseFloat(body.height || "0");
  if (!(weight > 0 && length > 0 && width > 0 && height > 0)) return null;
  const volumeCf = length * width * height / 1728;
  const density = weight / volumeCf;
  let freightClass = 50;
  if (density < 1) freightClass = 500;
  else if (density < 2) freightClass = 400;
  else if (density < 4) freightClass = 300;
  else if (density < 6) freightClass = 250;
  else if (density < 8) freightClass = 200;
  else if (density < 10) freightClass = 175;
  else if (density < 12) freightClass = 125;
  else if (density < 15) freightClass = 100;
  else if (density < 22.5) freightClass = 85;
  else if (density < 30) freightClass = 70;
  else if (density < 35) freightClass = 65;
  else if (density < 50) freightClass = 55;
  return {
    freight_class: freightClass,
    density: Math.round(density * 100) / 100,
    volume: Math.round(volumeCf * 100) / 100,
    weight: fmt(weight, 1)
  };
}
function calculateStairDefaults(body = {}) {
  const init_total_rise = parseFloat(body.total_rise || "108") || 108;
  const init_ideal_rise = parseFloat(body.ideal_rise || "7.5") || 7.5;
  const init_ideal_run = parseFloat(body.ideal_run || "10.5") || 10.5;
  const num_risers = Math.max(1, Math.round(init_total_rise / init_ideal_rise));
  const actual_rise = init_total_rise / num_risers;
  const num_treads = Math.max(0, num_risers - 1);
  const total_run = num_treads * init_ideal_run;
  const stringer_length = Math.sqrt(init_total_rise ** 2 + total_run ** 2);
  const angle = total_run > 0 ? Math.atan2(init_total_rise, total_run) * 180 / Math.PI : 0;
  return {
    init_total_rise,
    init_ideal_rise,
    init_ideal_run,
    num_risers,
    actual_rise,
    num_treads,
    total_run,
    stringer_length,
    angle
  };
}
function calculatePersonalLoan(body) {
  const sv = {
    loan_amount: "",
    apr: "",
    loan_term_mo: "36",
    origination_fee: "0"
  };
  const dv = {
    dc_bal1: "",
    dc_pmt1: "",
    dc_bal2: "",
    dc_pmt2: "",
    dc_bal3: "",
    dc_pmt3: "",
    dc_bal4: "",
    dc_pmt4: "",
    dc_apr: "",
    dc_term: "36",
    dc_fee: "0"
  };
  let mode = "simple";
  let result = null;
  let result_dc = null;
  const errors = [];
  if (!body) {
    return { mode, sv, dv, result, result_dc, errors, pfmt };
  }
  mode = body.mode === "consolidation" ? "consolidation" : "simple";
  for (const k of Object.keys(sv)) {
    if (body[k] !== void 0) sv[k] = String(body[k]);
  }
  for (const k of Object.keys(dv)) {
    if (body[k] !== void 0) dv[k] = String(body[k]);
  }
  if (mode === "simple") {
    const loanAmount = parseFloat(sv.loan_amount) || 0;
    const apr = parseFloat(sv.apr) || 0;
    const n = parseInt(sv.loan_term_mo, 10) || 0;
    const origFeePct = parseFloat(sv.origination_fee) || 0;
    if (loanAmount <= 0) errors.push("Loan amount must be greater than $0.");
    if (apr < 0 || apr > 100) errors.push("APR must be between 0% and 100%.");
    if (n <= 0 || n > 84) errors.push("Loan term must be between 1 and 84 months.");
    if (origFeePct < 0 || origFeePct > 12) errors.push("Origination fee must be between 0% and 12%.");
    if (errors.length === 0) {
      const r = apr / 100 / 12;
      const monthly = r > 0 ? loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loanAmount / n;
      const totalPaid = Math.round(monthly * n * 100) / 100;
      const totalInterest = Math.round((totalPaid - loanAmount) * 100) / 100;
      const origFeeAmt = Math.round(loanAmount * (origFeePct / 100) * 100) / 100;
      const disbursed = Math.round((loanAmount - origFeeAmt) * 100) / 100;
      let effApr = apr;
      if (origFeeAmt > 0 && disbursed > 0) {
        let rEff = r > 0 ? r : 5e-3;
        for (let i = 0; i < 100; i++) {
          if (rEff <= 0) break;
          const f = monthly * (1 - Math.pow(1 + rEff, -n)) / rEff - disbursed;
          const df = monthly * (Math.pow(1 + rEff, -n) * n / rEff - (1 - Math.pow(1 + rEff, -n)) / (rEff * rEff));
          if (df === 0) break;
          const rNew = rEff - f / df;
          if (Math.abs(rNew - rEff) < 1e-9) {
            rEff = rNew;
            break;
          }
          rEff = rNew;
        }
        effApr = Math.round(rEff * 12 * 100 * 100) / 100;
      }
      const interestRatio = loanAmount > 0 ? Math.round(totalInterest / loanAmount * 1e3) / 10 : 0;
      result = {
        loan_amount: loanAmount,
        monthly,
        total_interest: totalInterest,
        total_paid: totalPaid,
        orig_fee_amt: origFeeAmt,
        disbursed,
        eff_apr: effApr,
        stated_apr: apr,
        has_fee: origFeePct > 0,
        n,
        interest_ratio: interestRatio
      };
    }
  } else {
    const debts = [];
    for (let i = 1; i <= 4; i++) {
      const bal = parseFloat(dv[`dc_bal${i}`]) || 0;
      const pmt = parseFloat(dv[`dc_pmt${i}`]) || 0;
      if (bal > 0 && pmt > 0) debts.push({ balance: bal, payment: pmt });
    }
    const dcApr = parseFloat(dv.dc_apr) || 0;
    const dcTerm = parseInt(dv.dc_term, 10) || 0;
    const dcFee = parseFloat(dv.dc_fee) || 0;
    if (debts.length === 0)
      errors.push("Enter at least one existing debt (balance + payment).");
    if (dcApr < 0 || dcApr > 100) errors.push("Consolidation APR must be between 0% and 100%.");
    if (dcTerm <= 0 || dcTerm > 84) errors.push("Consolidation term must be 1\u201384 months.");
    if (dcFee < 0 || dcFee > 12) errors.push("Origination fee must be 0%\u201312%.");
    if (errors.length === 0) {
      const currentMonthly = debts.reduce((s, d) => s + d.payment, 0);
      const totalBalance = debts.reduce((s, d) => s + d.balance, 0);
      const consAmount = totalBalance;
      const origFeeAmt = Math.round(consAmount * (dcFee / 100) * 100) / 100;
      const r = dcApr / 100 / 12;
      const n = dcTerm;
      const newMonthly = r > 0 ? consAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : consAmount / n;
      const newTotalPaid = Math.round(newMonthly * n * 100) / 100;
      const newTotalInterest = Math.round((newTotalPaid - consAmount) * 100) / 100;
      const monthlySavings = Math.round((currentMonthly - newMonthly) * 100) / 100;
      const breakEven = origFeeAmt > 0 && monthlySavings > 0 ? Math.ceil(origFeeAmt / monthlySavings) : null;
      const verdict = monthlySavings > 10 ? "good" : monthlySavings >= -10 ? "neutral" : "worse";
      result_dc = {
        debts,
        debt_count: debts.length,
        total_balance: totalBalance,
        current_monthly: currentMonthly,
        new_monthly: newMonthly,
        new_total_paid: newTotalPaid,
        new_total_int: newTotalInterest,
        monthly_savings: Math.abs(monthlySavings),
        monthly_savings_raw: monthlySavings,
        orig_fee_amt: origFeeAmt,
        break_even: breakEven,
        verdict,
        dc_term: n,
        has_fee: dcFee > 0
      };
    }
  }
  return { mode, sv, dv, result, result_dc, errors, pfmt };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var ROOT = __dirname;
var VIEWS_DIR = path.join(ROOT, "views");
var PAGES_DIR = path.join(VIEWS_DIR, "pages");
var pagesMeta = {};
try {
  const metaPath = path.join(ROOT, "src", "pages-meta.json");
  if (fs.existsSync(metaPath)) {
    pagesMeta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
  }
} catch (err) {
  console.warn("Could not load src/pages-meta.json:", err);
}
var contactSubmissions = [];
var csrfTokens = /* @__PURE__ */ new Set();
function createCsrfToken() {
  const token = crypto.randomBytes(16).toString("hex");
  csrfTokens.add(token);
  if (csrfTokens.size > 500) {
    const first = csrfTokens.values().next().value;
    if (first) csrfTokens.delete(first);
  }
  return token;
}
var app = express();
app.set("view engine", "ejs");
app.set("views", VIEWS_DIR);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use("/css", express.static(path.join(ROOT, "css")));
app.use("/js", express.static(path.join(ROOT, "js")));
app.use("/image", express.static(path.join(ROOT, "image")));
app.use("/downloads/files", express.static(path.join(ROOT, "downloads", "files")));
app.use("/real-estate/rental-property-analysis-template.pdf", express.static(path.join(ROOT, "real-estate", "rental-property-analysis-template.pdf")));
app.use("/calculator", express.static(path.join(ROOT, "calculator")));
for (const staticFile of ["ads.txt", "robots.txt", "sitemap.xml", "llms.txt"]) {
  app.get(`/${staticFile}`, (_req, res) => {
    const fullPath = path.join(ROOT, staticFile);
    if (fs.existsSync(fullPath)) {
      res.sendFile(fullPath);
    } else {
      res.status(404).send("Not Found");
    }
  });
}
function buildLocals(req, slugKey, extra = {}) {
  const now = /* @__PURE__ */ new Date();
  const currentYear = String(now.getFullYear());
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonthYear = `${months[now.getMonth()]} ${currentYear}`;
  const currentDateShort = `${shortMonths[now.getMonth()]} ${now.getDate()}, ${currentYear}`;
  const currentYearMonth = `${currentYear}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rawPath = req.path || "/";
  const canonicalPath = slugKey === "index" ? "/" : slugKey.endsWith("/index") ? `/${slugKey.replace(/\/index$/, "/")}` : `/${slugKey}`;
  const canonicalUrl = `https://americacalculator.com${canonicalPath.toLowerCase()}`;
  const meta = pagesMeta[slugKey] || {};
  const currentPage = path.basename(slugKey);
  return {
    baseUrl: "",
    reqPath: rawPath,
    currentPage,
    currentYear,
    currentMonthYear,
    currentDateShort,
    currentYearMonth,
    canonicalUrl,
    pageTitle: meta.pageTitle || "AmericaCalculator.com - Free Online Calculators",
    metaDescription: meta.metaDescription || "Free online calculators for finance, loans, real estate, construction, math, and more.",
    metaKeywords: meta.metaKeywords || "calculator, online calculator, free calculator",
    pageUpdated: meta.pageUpdated || `${currentYear}-01-01`,
    ogImage: meta.ogImage || "https://americacalculator.com/image/logo-america%20calculator.jpg",
    ogImageWidth: meta.ogImageWidth || "1200",
    ogImageHeight: meta.ogImageHeight || "630",
    schemaData: meta.schemaData || null,
    adAboveHero,
    adMidContent1,
    adMidContent2,
    adAfterFAQ,
    adSidebar,
    adMobileAnchor,
    adForCurrentPage: () => adForCurrentPage(rawPath),
    trackAdImpression,
    showFallbackFooterAd: false,
    ...extra
  };
}
var NOINDEX_SLUGS = /* @__PURE__ */ new Set([
  "math/index",
  "business/ltv-cac-calculator",
  "calculators/rref",
  "calculators/determinant",
  "calculators/inverse-matrix",
  "calculators/mixed-fraction",
  "calculators/partial-derivative",
  "calculators/differential-equation",
  "404"
]);
function defaultExtrasForSlug(slugKey) {
  switch (slugKey) {
    case "construction/stair-calculator":
      return calculateStairDefaults({});
    case "construction/asphalt-calculator":
    case "loan-calculators/cd-interest-calculator":
    case "business/freight-class-calculator":
      return { post: {}, result: null };
    case "loan-calculators/personal-loan-calculator":
      return calculatePersonalLoan(null);
    case "contact":
      return {
        success: false,
        errors: [],
        mailerError: "",
        form: { name: "", email: "", subject: "", message: "" },
        csrfToken: createCsrfToken()
      };
    default:
      return {};
  }
}
function renderPage(req, res, slugKey, extra = {}) {
  const viewFile = path.join(PAGES_DIR, `${slugKey}.ejs`);
  if (!fs.existsSync(viewFile)) {
    return render404(req, res);
  }
  const isNoindex = NOINDEX_SLUGS.has(slugKey) || slugKey.startsWith("math/");
  if (isNoindex) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
  const viewContent = fs.readFileSync(viewFile, "utf-8");
  const hasManualAds = /adAboveHero|adMidContent1|adMidContent2|adAfterFAQ|adSidebar|adForCurrentPage/.test(viewContent);
  const showFallbackFooterAd = shouldShowManualAds(slugKey, isNoindex) && !hasManualAds;
  const mergedExtra = { ...defaultExtrasForSlug(slugKey), ...extra };
  return res.render(`pages/${slugKey}`, buildLocals(req, slugKey, { noindex: isNoindex, showFallbackFooterAd, ...mergedExtra }));
}
function render404(req, res) {
  const view404 = path.join(PAGES_DIR, "404.ejs");
  if (fs.existsSync(view404)) {
    return res.status(404).render("pages/404", buildLocals(req, "404", {
      pageTitle: "404 Page Not Found \u2014 AmericaCalculator.com"
    }));
  }
  return res.status(404).send("404 - Page Not Found");
}
var REDIRECTS = {
  "/calculators/calculator-bacalaureat.php": "/",
  "/calculators/racine-carree.php": "/",
  "/calculators/blox-fruits.php": "/",
  "/calculators/palworld-breeding.php": "/",
  "/calculators/grow-a-garden.php": "/",
  "/calculators/terminus.php": "/",
  "/calculators/saturn-return.php": "/",
  "/calculators/rvu.php": "/",
  "/calculators/corrected-calcium.php": "/",
  "/calculators/ffmi.php": "/",
  "/calculators/asq.php": "/",
  "/calculators/random-country.php": "/",
  "/calculators/map.php": "/",
  "/calculators/calculadora-de-horas.php": "/",
  "/calculators/calculo-da-hora.php": "/",
  "/calculators/dental-implant-cost-calculator": "/",
  "/calculators/dental-implant-cost-calculator.php": "/",
  "/business/pain-and-suffering-calculator": "/",
  "/calculators/bottleneck.php": "/technology/bottleneck-calculator",
  "/calculators/voltage-drop.php": "/technology/voltage-drop-calculator",
  "/calculators/dave-ramsey-investment.php": "/calculators/investment-growth-calculator",
  "/calculators/retirement-saving": "/calculators/retirement-savings",
  "/calculators/ohio-paycheck.php": "/ohio/paycheck-calculator",
  "/calculators/overtime.php": "/ohio/overtime-calculator",
  "/calculators/sba-loan.php": "/loan-calculators/sba-loan-calculator",
  "/calculators/rv-loan.php": "/loan-calculators/rv-loan-calculator",
  "/calculators/land-loan.php": "/loan-calculators/land-loan-calculator",
  "/calculators/interest-only-loan.php": "/loan-calculators/interest-only-loan-calculator",
  "/calculators/cd-interest.php": "/loan-calculators/cd-interest-calculator",
  "/calculators/cap-rate.php": "/real-estate/cap-rate-calculator",
  "/calculators/markup.php": "/business/markup-calculator",
  "/calculators/freelance-rate.php": "/business/freelance-rate-calculator",
  "/calculators/freight-class.php": "/business/freight-class-calculator",
  "/business/freelance-rate": "/business/freelance-rate-calculator",
  "/business/freelance-rate.php": "/business/freelance-rate-calculator",
  "/calculators/concrete.php": "/construction/concrete-calculator",
  "/calculators/home-addition-cost.php": "/construction/home-addition-cost-calculator",
  "/calculators/cubic-yard.php": "/construction/cubic-yard-calculator",
  "/calculators/board-foot.php": "/construction/board-foot-calculator",
  "/calculators/stair.php": "/construction/stair-calculator",
  "/calculators/asphalt.php": "/construction/asphalt-calculator",
  "/disclaimer": "/terms-and-conditions",
  "/terms-and-condition": "/terms-and-conditions",
  "/business/real-estate-roi-calculator": "/real-estate/roi-calculator",
  "/business/rental-property-roi-calculator": "/real-estate/rental-property-calculator",
  "/california": "/california/paycheck-calculator",
  "/florida": "/florida/paycheck-calculator",
  "/new-york": "/new-york/paycheck-calculator",
  "/pennsylvania": "/pennsylvania/paycheck-calculator",
  "/texas": "/texas/paycheck-calculator",
  "/loan-calculators/mortgage-calculator": "/real-estate/mortgage-calculator",
  "/real-estate/house-hacking-calculator": "/real-estate/rental-yield-calculator",
  "/real-estate/noi-calculator": "/real-estate/cap-rate-calculator",
  "/blog/how-to-calculate-closing-cost": "/blog/how-to-calculate-closing-costs",
  "/blog/nominal-vs-actual-lumber-dimension": "/blog/nominal-vs-actual-lumber-dimensions",
  "/blog/how-much-are-closing-costs-in-texa": "/blog/how-much-are-closing-costs-in-texas",
  "/real-estate/closing-cost-calculator-texa": "/real-estate/closing-cost-calculator-texas",
  "/calculators/cd-interest": "/loan-calculators/cd-interest-calculator",
  "/methodology": "/about"
};
var ALIASES = {
  "/real-estate/how-much-house-can-i-afford": "real-estate/home-affordability-calculator",
  "/real-estate/closing-cost-calculator-for-investment-property": "real-estate/investment-property-closing-cost-calculator",
  "/loan-calculators/mortgage-payoff-calculator-with-extra-payments": "loan-calculators/mortgage-payoff-calculator",
  "/loan-calculators/extra-mortgage-payment-calculator": "loan-calculators/mortgage-payoff-calculator"
};
app.use((req, res, next) => {
  const clean = req.path.length > 1 ? req.path.replace(/\/+$/, "") : req.path;
  const qsIndex = req.originalUrl.indexOf("?");
  const qs = qsIndex !== -1 ? req.originalUrl.slice(qsIndex) : "";
  const target = REDIRECTS[clean.toLowerCase()];
  if (target) {
    return res.redirect(301, `${target}${qs}`);
  }
  if (/\.php$/i.test(clean)) {
    const stripped = clean.replace(/\/index\.php$/i, "/").replace(/\.php$/i, "") || "/";
    if (req.method === "GET" || req.method === "HEAD") {
      return res.redirect(301, `${stripped}${qs}`);
    }
    req.url = `${stripped}${qs}`;
  }
  if ((req.method === "GET" || req.method === "HEAD") && req.path.length > 1) {
    const trimmed = req.path.replace(/^\/+|\/+$/g, "");
    const normalized = path.posix.normalize(trimmed);
    if (normalized && !normalized.startsWith("..") && !normalized.includes("..")) {
      const hasTrailingSlash = req.path.endsWith("/");
      const exactFile = path.join(PAGES_DIR, `${normalized}.ejs`);
      const indexFile = path.join(PAGES_DIR, normalized, "index.ejs");
      if (hasTrailingSlash && fs.existsSync(exactFile) && !fs.existsSync(indexFile)) {
        return res.redirect(301, `/${normalized}${qs}`);
      }
      if (!hasTrailingSlash && fs.existsSync(indexFile) && !fs.existsSync(exactFile)) {
        return res.redirect(301, `/${normalized}/${qs}`);
      }
    }
  }
  return next();
});
app.get("/downloads/roi-calculator-excel-template-2026-usa.xlsx", (_req, res) => {
  const xmlPath = path.join(ROOT, "downloads", "roi-calculator-excel-template-2026-usa.xml");
  if (!fs.existsSync(xmlPath)) {
    return res.status(404).send("Template not found");
  }
  res.setHeader("Content-Type", "application/vnd.ms-excel");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="roi-calculator-excel-template-2026-usa.xls"'
  );
  res.setHeader("Cache-Control", "max-age=0");
  return res.sendFile(xmlPath);
});
app.get(["/contact", "/contact/"], (req, res) => {
  const csrfToken = createCsrfToken();
  return renderPage(req, res, "contact", {
    success: false,
    errors: [],
    mailerError: "",
    form: { name: "", email: "", subject: "", message: "" },
    csrfToken
  });
});
app.post(["/contact", "/contact/"], (req, res) => {
  const body = req.body || {};
  const errors = [];
  let success = false;
  const form = {
    name: String(body.name || "").trim(),
    email: String(body.email || "").trim(),
    subject: String(body.subject || "").trim(),
    message: String(body.message || "").trim()
  };
  if (body.website) {
    success = true;
  } else {
    const token = String(body.csrf_token || "");
    if (!token || !csrfTokens.has(token)) {
      errors.push("Security check failed. Please refresh the page and try again.");
    }
    if (errors.length === 0) {
      if (form.name.length < 2) errors.push("Please enter your full name (min 2 characters).");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errors.push("Please enter a valid email address.");
      if (form.subject.length < 3) errors.push("Please select or enter a subject.");
      if (form.message.length < 10) errors.push("Please enter a message (min 10 characters).");
      if (form.message.length > 5e3) errors.push("Message is too long (max 5,000 characters).");
    }
    if (errors.length === 0) {
      contactSubmissions.push({ ...form, sentAt: (/* @__PURE__ */ new Date()).toISOString() });
      csrfTokens.delete(token);
      success = true;
      form.name = "";
      form.subject = "";
      form.message = "";
    }
  }
  return renderPage(req, res, "contact", {
    success,
    errors,
    mailerError: "",
    form,
    csrfToken: createCsrfToken()
  });
});
app.all(
  ["/loan-calculators/personal-loan-calculator", "/loan-calculators/personal-loan-calculator/"],
  (req, res) => {
    const data = calculatePersonalLoan(req.method === "POST" ? req.body : null);
    return renderPage(req, res, "loan-calculators/personal-loan-calculator", data);
  }
);
app.all(
  ["/loan-calculators/cd-interest-calculator", "/loan-calculators/cd-interest-calculator/"],
  (req, res) => {
    const post = req.method === "POST" ? req.body : {};
    const result = req.method === "POST" ? calculateCd(post) : null;
    return renderPage(req, res, "loan-calculators/cd-interest-calculator", { post, result });
  }
);
app.all(
  ["/construction/asphalt-calculator", "/construction/asphalt-calculator/"],
  (req, res) => {
    const post = req.method === "POST" ? req.body : {};
    const result = req.method === "POST" ? calculateAsphalt(post) : null;
    return renderPage(req, res, "construction/asphalt-calculator", { post, result });
  }
);
app.all(
  ["/construction/stair-calculator", "/construction/stair-calculator/"],
  (req, res) => {
    const post = req.method === "POST" ? req.body : {};
    const stairData = calculateStairDefaults(post);
    return renderPage(req, res, "construction/stair-calculator", stairData);
  }
);
app.all(
  ["/business/freight-class-calculator", "/business/freight-class-calculator/"],
  (req, res) => {
    const post = req.method === "POST" ? req.body : {};
    const result = req.method === "POST" ? calculateFreightClass(post) : null;
    return renderPage(req, res, "business/freight-class-calculator", { post, result });
  }
);
app.get("/", (req, res) => {
  return renderPage(req, res, "index");
});
app.get("*", (req, res) => {
  let clean = req.path.replace(/^\/+|\/+$/g, "");
  if (!clean) {
    return renderPage(req, res, "index");
  }
  const aliasKey = `/${clean.toLowerCase()}`;
  if (ALIASES[aliasKey]) {
    return renderPage(req, res, ALIASES[aliasKey]);
  }
  clean = clean.replace(/\.php$/i, "");
  const normalized = path.posix.normalize(clean);
  if (normalized.startsWith("..") || normalized.includes("..")) {
    return render404(req, res);
  }
  const exactFile = path.join(PAGES_DIR, `${normalized}.ejs`);
  if (fs.existsSync(exactFile)) {
    return renderPage(req, res, normalized);
  }
  const indexFile = path.join(PAGES_DIR, normalized, "index.ejs");
  if (fs.existsSync(indexFile)) {
    return renderPage(req, res, `${normalized}/index`);
  }
  return render404(req, res);
});
var PORT = process.env.PORT || 3e3;
app.listen(PORT, () => {
  console.log(`AmericaCalculator server listening on port/socket: ${PORT}`);
});
