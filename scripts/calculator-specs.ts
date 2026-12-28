export interface CalcInputDef {
  id: string;
  label: string;
  defaultVal: number;
  min: number;
  max: number;
  step: number;
  hint?: string;
}

export interface CalcMetricDef {
  id: string;
  label: string;
  unit?: string;
}

export interface CalcSpec {
  h1: string;
  lead: string;
  formulaBlock: string;
  assumptions: string[];
  inputs: CalcInputDef[];
  primaryLabel: string;
  metrics: CalcMetricDef[];
  jsBody: string; // receives `v` map of input ids -> numbers, returns { primary, primarySub, metrics: Record<string,string> }
  tableTitle: string;
  tableHeaders: string[];
  tableRows: string[][];
  examples: Array<{ title: string; intro: string; steps: string[] }>;
  faqs: Array<{ q: string; a: string }>;
}

export function buildSchemaGraph(opts: {
  url: string;
  name: string;
  description: string;
  categoryLabel: string;
  categoryUrl: string;
  faqs: Array<{ q: string; a: string }>;
}) {
  const isTax = /\/(ohio|texas|california|florida|new-york|pennsylvania)\/|paycheck|bonus-tax|overtime|tax/.test(opts.url);
  const isRe = /\/(real-estate|construction)\/|concrete|rafter|stair|asphalt|closing-cost|home-|mortgage|rental|hoa/.test(opts.url);
  const reviewer = isTax
    ? {
        '@type': 'Person',
        name: 'Sarah Mitchell, CPP',
        jobTitle: 'Certified Payroll Professional — Tax & Payroll',
        url: 'https://americacalculator.com/about#team',
      }
    : isRe
    ? {
        '@type': 'Person',
        name: 'Marcus Webb',
        jobTitle: 'Real Estate Analyst & Licensed Broker',
        url: 'https://americacalculator.com/about#team',
      }
    : {
        '@type': 'Person',
        name: 'James Carter',
        jobTitle: 'Financial Analyst — Loans & SBA Finance',
        url: 'https://americacalculator.com/about#team',
      };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: opts.name,
        url: opts.url,
        description: opts.description,
        applicationCategory: isRe ? 'UtilitiesApplication' : 'FinanceApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        author: reviewer,
        reviewedBy: reviewer,
        publisher: {
          '@type': 'Organization',
          name: 'AmericaCalculator.com',
          url: 'https://americacalculator.com',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://americacalculator.com/' },
          { '@type': 'ListItem', position: 2, name: opts.categoryLabel, item: opts.categoryUrl },
          { '@type': 'ListItem', position: 3, name: opts.name, item: opts.url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: opts.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };
}

export const PHASE1_META_UPDATES: Record<
  string,
  {
    pageTitle: string;
    metaDescription: string;
    metaKeywords: string;
    pageUpdated: string;
    schemaData: unknown;
  }
> = {
  'business/solar-roi-calculator': {
    pageTitle: 'Solar Panel Payback Period & ROI Calculator (2026 US Guide) | AmericaCalculator',
    metaDescription:
      'Calculate your 2026 US solar panel payback period, net installed cost, Year-1 savings, and 25-year ROI. Updated for Section 25D expiry, commercial 48E credits, net metering, and utility inflation.',
    metaKeywords:
      'solar panel payback period calculator, solar roi calculator 2026, solar break even calculator, residential solar payback period usa, solar savings calculator',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/business/solar-roi-calculator',
      name: 'Solar Panel Payback Period & ROI Calculator (2026)',
      description:
        'US solar panel payback period and 25-year ROI calculator accounting for installed cost per watt, local utility rates, net metering offset, panel degradation, and 2026 tax credit rules.',
      categoryLabel: 'Business & Energy Calculators',
      categoryUrl: 'https://americacalculator.com/business/',
      faqs: [
        {
          q: 'Is the 30% federal residential solar tax credit still available in 2026?',
          a: 'No. The homeowner-direct 30% Residential Clean Energy Credit under IRC Section 25D expired for residential solar and battery installations placed in service after December 31, 2025. Commercial installations and third-party-owned (TPO) solar leases/PPAs may still utilize the commercial Section 48E tax credit.',
        },
        {
          q: 'What is a realistic solar panel payback period in the US in 2026?',
          a: 'For a cash-purchased residential system in 2026, realistic payback ranges from 7 to 10 years in high-rate states (California, Massachusetts, Connecticut, New York) and 11 to 16 years in moderate-rate Midwest and Southern states ($0.14–$0.17/kWh).',
        },
        {
          q: 'How much does net metering affect my solar ROI?',
          a: 'Under full 1:1 retail net metering, exported electricity offsets grid power dollar-for-dollar. Under reduced export or net billing tariffs (such as California NEM 3.0 without storage), payback can lengthen by 3 to 6 years.',
        },
        {
          q: 'Should I replace my roof before installing solar panels?',
          a: 'Yes, if your asphalt shingle roof has fewer than 10 to 12 years of remaining life. Removing and reinstalling a solar array mid-life for a roof replacement typically costs $3,000 to $6,500.',
        },
        {
          q: 'Why do low-interest solar loans often have a worse ROI than cash?',
          a: 'Many low-APR 25-year solar loans embed 18% to 30% dealer origination fees directly into the financed principal. Always request the cash quote and compare it against zero-fee financing.',
        },
      ],
    }),
  },
  'construction/concrete-bag-calculator': {
    pageTitle: 'Concrete Bag Calculator (2026) — 40lb, 60lb & 80lb Bags per Yard | AmericaCalculator',
    metaDescription:
      'Calculate how many 40 lb, 60 lb, or 80 lb bags of concrete you need for slabs, footings, and Sonotube post holes. Includes 60lb bags per cubic yard (60), waste factor, pallets, and cost.',
    metaKeywords:
      'concrete bag calculator, how many 60lb bags of concrete in a cubic yard, 80lb concrete bags per yard, 40lb concrete bag calculator, concrete slab bag estimator',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/concrete-bag-calculator',
      name: 'Concrete Bag Calculator — 40lb, 60lb & 80lb Bags',
      description:
        'US Imperial concrete bag estimator calculating 40 lb, 60 lb, and 80 lb concrete bags, cubic yards, waste factor, pallet count, mixing water, and ready-mix truck crossover.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 60 lb bags of concrete are in a cubic yard?',
          a: 'It takes exactly 60 bags of 60 lb concrete to make 1 cubic yard (27 cu ft divided by 0.45 cu ft per bag). Contractors typically buy 66 bags per yard to allow for 10% subgrade waste.',
        },
        {
          q: 'How many 80 lb and 40 lb bags of concrete make a cubic yard?',
          a: 'One cubic yard equals 45 bags of 80 lb concrete (0.60 cu ft each) or 90 bags of 40 lb concrete (0.30 cu ft each) before waste.',
        },
        {
          q: 'Should I buy 60 lb or 80 lb concrete bags?',
          a: '80 lb bags cost 5% to 10% less per cubic foot and require 25% fewer rips, making them standard for crews. For solo DIYers lifting into a wheelbarrow or drum mixer, 60 lb bags reduce fatigue.',
        },
        {
          q: 'When is it cheaper to order a ready-mix concrete truck instead of bags?',
          a: 'The crossover point is typically 1.5 to 2.0 cubic yards (about 68 to 90 eighty-pound bags). Above 2 yards, ready-mix delivery is usually faster, stronger, and cost-competitive.',
        },
        {
          q: 'How many bags of concrete come on a full pallet?',
          a: 'Standard US home-center pallets hold 42 bags of 80 lb concrete (3,360 lbs), 56 bags of 60 lb concrete (3,360 lbs), or 80 bags of 40 lb concrete (3,200 lbs).',
        },
      ],
    }),
  },
  'ohio/hourly-paycheck-calculator': {
    pageTitle: 'Ohio Hourly Paycheck Calculator (2026 HB 96 2.75% Flat Tax) | AmericaCalculator',
    metaDescription:
      'Calculate your 2026 Ohio hourly take-home pay after Federal taxes, FICA, Ohio HB 96 flat 2.75% state tax over $26,050, Columbus/Cleveland/Cincinnati municipal tax, and 401(k).',
    metaKeywords:
      'ohio hourly paycheck calculator, ohio paycheck calculator 2026, ohio 2.75 flat tax calculator, columbus paycheck calculator, cleveland hourly take home pay',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/ohio/hourly-paycheck-calculator',
      name: 'Ohio Hourly Paycheck Calculator (2026)',
      description:
        '2026 Ohio hourly take-home pay calculator incorporating Ohio HB 96 flat 2.75% state income tax over $26,050, Federal brackets, FICA, Ohio municipal tax, and school district tax.',
      categoryLabel: 'Ohio Tax & Paycheck Hub',
      categoryUrl: 'https://americacalculator.com/ohio/',
      faqs: [
        {
          q: 'What is the Ohio state income tax rate in 2026?',
          a: 'Under Ohio HB 96, tax year 2026 uses a two-tier flat structure: 0% on Ohio taxable income up to $26,050, and a flat 2.75% on all taxable income above $26,050.',
        },
        {
          q: 'What are the 2026 municipal income tax rates in major Ohio cities?',
          a: 'Major Ohio city income tax rates are 2.5% in Columbus, Cleveland, Akron, Toledo, and Dayton; 1.8% in Cincinnati; and 2.75% in Youngstown. Unincorporated townships levy 0%.',
        },
        {
          q: 'Why is Ohio city tax still deducted on my 401(k) contribution?',
          a: 'Under Ohio Revised Code Chapter 718, employee 401(k) deferrals reduce Federal and Ohio state income tax but remain taxable wages for Ohio municipal income tax.',
        },
        {
          q: 'What is the Ohio School District Income Tax (SDIT)?',
          a: 'Roughly one-third of Ohio school districts levy a voter-approved local income tax (0.5% to 2.0%) based on where you live rather than where you work.',
        },
        {
          q: 'How much will I take home on $25 an hour in Ohio?',
          a: 'At $25/hr for 40 hours per week ($52,000/yr), a Single worker in a 2.5% Ohio city takes home roughly $1,615 bi-weekly (~$41,990/yr), or ~$1,665 bi-weekly in a 0% township.',
        },
      ],
    }),
  },
  'ohio/overtime-calculator': {
    pageTitle: 'Ohio Overtime Calculator 2026: Your Take-Home Pay',
    metaDescription:
      'Calculate Ohio 1.5x overtime net take-home pay for 2026. Quick examples for $20–$40/hr (50 hrs) with Federal, FICA ($184,500 cap), 2.75% Ohio tax & city tax.',
    metaKeywords:
      'overtime calculator ohio, ohio overtime pay calculator 2026, ohio time and a half calculator, ohio overtime tax calculator, cleveland overtime take home pay',
    pageUpdated: '2026-12-19',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/ohio/overtime-calculator',
      name: 'Ohio Overtime Calculator 2026: Your Take-Home Pay',
      description:
        'Calculate Ohio regular, 1.5x overtime, and 2.0x double-time gross and net paycheck totals using 2026 Federal brackets, FICA ($184,500 cap), Ohio HB 96 flat 2.75% state tax, and Ohio city tax rates.',
      categoryLabel: 'Ohio Tax & Paycheck Hub',
      categoryUrl: 'https://americacalculator.com/ohio/',
      faqs: [
        {
          q: 'Does Ohio require overtime pay after 8 hours in a single day?',
          a: 'No. Under Ohio Revised Code §4111.03 and federal FLSA law, non-exempt workers earn 1.5x overtime only after 40 hours actually worked in a workweek.',
        },
        {
          q: 'Can working overtime actually make my paycheck smaller?',
          a: 'No. US federal income tax brackets are marginal and Ohio uses a flat 2.75% rate above $26,050 in 2026, so working overtime always increases your net take-home pay.',
        },
        {
          q: 'Are Ohio municipal city taxes withheld on overtime pay?',
          a: 'Yes. Overtime and double-time wages are fully subject to Ohio municipal income taxes such as 2.5% in Columbus, Cleveland, Akron, Toledo, and Dayton or 1.8% in Cincinnati.',
        },
        {
          q: 'Does PTO or holiday pay count toward the 40-hour overtime threshold in Ohio?',
          a: 'No. Only hours actually worked count toward the statutory 40-hour overtime threshold unless an employer handbook or union contract provides otherwise.',
        },
        {
          q: 'Is double-time pay required on Sundays or holidays in Ohio?',
          a: 'No. Neither Ohio law nor the FLSA mandates double-time (2.0x) pay on weekends or holidays; it is strictly an employer policy or union benefit.',
        },
        {
          q: 'What is time-and-a-half on $20, $25, or $30 an hour in Ohio?',
          a: 'Time-and-a-half (1.5x) equals $30.00/hr on $20/hr base, $37.50/hr on $25/hr base, and $45.00/hr on $30/hr base. After federal, FICA (7.65%), Ohio 2.75% state tax, and a typical 2.5% city tax, a Single filer usually nets roughly 65%–72% of each overtime hour.',
        },
        {
          q: 'How much is Ohio overtime tax withheld compared to regular pay?',
          a: 'Overtime is taxed at the exact same annual rate as regular wages, though payroll systems annualize large paychecks and may withhold federal tax temporarily at 22% instead of 12%. Any excess withholding comes back as a tax refund when you file your federal return.',
        },
        {
          q: 'Does Ohio have a 2026 tax deduction on overtime pay?',
          a: 'Check current federal IRS and Ohio Department of Taxation guidance for your specific filing year, as standard W-2 employer withholding tables still deduct federal income tax, Social Security (6.2% up to $184,500), Medicare (1.45%), Ohio state tax, and municipal income taxes from each paycheck.',
        },
      ],
    }),
  },
  'texas/paycheck-calculator': {
    pageTitle: 'Texas Paycheck Calculator 2026: Salary & Take-Home Pay ($0 State Tax)',
    metaDescription:
      'Free 2026 Texas paycheck & salary calculator. $50k nets ~$42,355/yr, $75k ~$61,593, $100k ~$79,180 (Single, $0 state tax). Federal brackets & $184,500 SS cap.',
    metaKeywords:
      'texas paycheck calculator 2026, texas take home pay calculator, texas salary after taxes, salary calculator texas, texas hourly paycheck calculator, 0 state income tax texas',
    pageUpdated: '2026-12-24',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/texas/paycheck-calculator',
      name: 'Texas Paycheck Calculator (2026)',
      description:
        'Calculate 2026 Texas salary and hourly take-home pay after Federal income tax brackets, FICA (Social Security up to $184,500 + Medicare), 401(k), and $0 Texas state income tax.',
      categoryLabel: 'State Payroll Calculators',
      categoryUrl: 'https://americacalculator.com/texas/paycheck-calculator',
      faqs: [
        {
          q: 'Does Texas have any state or city income tax in 2026?',
          a: 'No. Texas Constitution Article VIII, Section 24-a prohibits a personal state income tax, and no Texas city or county levies a local wage income tax.',
        },
        {
          q: 'What taxes ARE taken out of a Texas paycheck?',
          a: 'Texas W-2 paychecks withhold Federal income tax (2026 brackets), Social Security tax (6.2% up to the $184,500 cap), and Medicare tax (1.45% plus 0.9% over $200,000 for Single filers).',
        },
        {
          q: 'How much is $100,000 a year after taxes in Texas in 2026?',
          a: 'For a Single filer using the 2026 $16,100 standard deduction with no pre-tax deductions, $100,000 yields about $79,180 annual net pay (~$3,045 bi-weekly).',
        },
        {
          q: 'If I work remotely in Texas for a California or New York company, do I owe their state tax?',
          a: 'If you live and perform 100% of work physically in Texas, California generally does not tax your wages, while New York applies a strict convenience-of-the-employer test.',
        },
        {
          q: 'How does Texas overtime pay work for hourly workers?',
          a: 'Texas follows federal FLSA rules: non-exempt hourly workers earn 1.5x overtime after 40 hours worked in a seven-day workweek, with no daily 8-hour trigger.',
        },
      ],
    }),
  },
  'construction/concrete-slab-calculator': {
    pageTitle: 'Concrete Slab Calculator (2026) — Ready-Mix Yards, Rebar & Cost | AmericaCalculator',
    metaDescription:
      'Calculate ready-mix cubic yards, #4 rebar grid sticks, #57 gravel subbase tonnage, and 2026 US delivered concrete slab cost with short-load fee alerts for 4-inch and 6-inch slabs.',
    metaKeywords:
      'concrete slab calculator, concrete slab cost calculator 2026, ready mix concrete yards calculator, 20x20 concrete slab cost, 4 inch vs 6 inch concrete slab',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/concrete-slab-calculator',
      name: 'Concrete Slab Calculator — Ready-Mix Yards, Rebar & Cost',
      description:
        'US Imperial concrete slab estimator calculating ready-mix cubic yards, 80 lb bag equivalents, #4 rebar grid sticks, #57 gravel subbase tonnage, and 2026 delivered concrete costs.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How much does a 20x20 concrete slab cost in 2026?',
          a: 'A 20x20 ft (400 sq ft) slab at 4 inches thick needs about 5.5 cubic yards of ready-mix ($900-$1,050 delivered concrete), while turnkey contractor installation typically runs $3,200 to $5,200 in 2026.',
        },
        {
          q: 'How many cubic yards of concrete do I need for a 4-inch slab?',
          a: 'One cubic yard covers 81 square feet at 4 inches thick, or about 73 square feet after adding a standard 10% subgrade waste buffer.',
        },
        {
          q: 'Should I use rebar or wire mesh in a residential concrete slab?',
          a: '#4 rebar tied on an 18-inch grid supported on plastic chairs is far more reliable than thin 6x6 wire mesh, which often gets stepped to the bottom during the pour.',
        },
        {
          q: 'How far apart should control joints be cut in a concrete slab?',
          a: 'Per ACI 332 guidelines, space control joints at 24 to 30 times slab thickness—every 8 to 10 feet for a 4-inch slab and every 12 to 15 feet for a 6-inch slab.',
        },
        {
          q: 'What PSI concrete should I order for a driveway or garage floor?',
          a: 'Order 4,000 PSI concrete (with 5%-7% air entrainment in freeze-thaw regions) for driveways, garage floors, and shop slabs.',
        },
      ],
    }),
  },
  'construction/sonotube-concrete-calculator': {
    pageTitle: 'Sonotube Concrete Calculator (2026) — 60lb & 80lb Bags per Pier | AmericaCalculator',
    metaDescription:
      'Calculate 60 lb and 80 lb concrete bags, cubic yards, and IRC R507.3 flared bell footing pad volume for 8, 10, 12, 14, and 16-inch Sonotube deck piers and columns.',
    metaKeywords:
      'sonotube concrete calculator, concrete column calculator, how many bags of concrete for 12 inch sonotube, deck footing concrete calculator, irc r507.3 pier calculator',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/sonotube-concrete-calculator',
      name: 'Sonotube & Concrete Column Calculator',
      description:
        'US Imperial Sonotube concrete pier calculator estimating 60 lb and 80 lb concrete bags, cubic yards, and optional IRC R507.3 flared bell base pads.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 80 lb bags of concrete fill a 12-inch by 4-foot Sonotube?',
          a: 'A 12-inch diameter by 4-foot deep Sonotube holds 3.14 cubic feet, taking 6 bags of 80 lb concrete or 7 bags of 60 lb concrete before a flared bottom pad.',
        },
        {
          q: 'How many 60 lb bags fit in an 8-inch by 4-foot Sonotube?',
          a: 'An 8-inch by 4-foot tube holds 1.40 cubic feet, requiring 4 bags of 60 lb concrete or 3 bags of 80 lb concrete.',
        },
        {
          q: 'Should I cut Sonotubes flush with the ground or stick them above grade?',
          a: 'Set the top of the Sonotube 2 to 6 inches above finished grade so water drains away from the galvanized post base hardware.',
        },
        {
          q: 'Do you backfill around a Sonotube before pouring concrete?',
          a: 'Yes. Plumb and brace the tube, then backfill compacted soil halfway up the hole so wet concrete pressure does not lift or shift the form.',
        },
        {
          q: 'Can I peel the cardboard Sonotube off after concrete hardens?',
          a: 'Leave the below-grade cardboard buried and strip the exposed above-grade portion after 24 to 48 hours for a clean cured finish.',
        },
      ],
    }),
  },
  'construction/concrete-footing-calculator': {
    pageTitle: 'Concrete Footing Calculator (2026) — Strip Wall, Pads & Rebar | AmericaCalculator',
    metaDescription:
      'Calculate ready-mix cubic yards, 80 lb concrete bags, continuous #4/#5 rebar sticks, and 2026 material cost for IRC continuous strip foundation footings and isolated pad footings.',
    metaKeywords:
      'concrete footing calculator, foundation footing concrete calculator, strip footing cubic yards, continuous footing rebar calculator, 16x8 footing concrete volume',
    pageUpdated: '2026-11-18',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/concrete-footing-calculator',
      name: 'Concrete Footing Calculator — Strip Wall & Pad Footings',
      description:
        'US Imperial concrete footing estimator for continuous foundation strip footings and square pad footings, including cubic yards, 80 lb bags, rebar takeoff, and IRC guidelines.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many cubic yards of concrete are in 100 linear feet of 16x8 footing?',
          a: '100 linear feet of a 16-inch wide by 8-inch deep footing equals 3.29 cubic yards exact (88.9 cu ft), or 3.75 cubic yards ordered with a 10% trench over-dig allowance.',
        },
        {
          q: 'What is the minimum concrete footing size for a house or garage?',
          a: 'Under IRC Table R403.1, single-story residential footings start around 12 to 16 inches wide by 6 to 8 inches deep on 2,000 psf soil, scaling to 20-24 inches for two-story or soft-soil homes.',
        },
        {
          q: 'How many rebar bars should go in a standard residential footing?',
          a: 'Most US contractors install two continuous #4 (1/2-inch) rebar runs with 3 inches of bottom/side soil concrete cover, plus vertical L-dowels into the stem wall.',
        },
        {
          q: 'Should a footing have a keyway down the center?',
          a: 'Yes—forming a continuous 2x2 keyway groove or installing vertical #4 dowels every 24-48 inches locks the foundation wall against lateral earth pressure.',
        },
        {
          q: 'How long after pouring a concrete footing can I build the foundation wall?',
          a: 'In mild weather (55°F+), block laying or wall forming typically starts after 24 to 48 hours, while backfilling waits until the foundation reaches design cure strength.',
        },
      ],
    }),
  },
  'construction/concrete-block-calculator': {
    pageTitle: 'Concrete Block (CMU) Calculator (2026) — Blocks, Mortar & Grout | AmericaCalculator',
    metaDescription:
      'Calculate 8x8x16 concrete blocks (CMUs), 80 lb Type S mortar bags, 70 lb masonry cement, core grout cubic yards, pallets, and 2026 US material cost.',
    metaKeywords:
      'concrete block calculator, cmu block wall calculator, cinder block calculator, mortar bags per 100 blocks, 8x8x16 block wall estimator',
    pageUpdated: '2026-11-19',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/concrete-block-calculator',
      name: 'Concrete Block (CMU) Wall Calculator — Blocks, Mortar & Core Grout',
      description:
        'US Imperial ASTM C90 concrete block wall estimator calculating 8x8x16 CMU count, 80 lb pre-blended Type S mortar bags, 70 lb masonry cement, hollow core grout volume, and pallets.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 8x8x16 concrete blocks are in 100 square feet?',
          a: 'Exactly 112.5 blocks (100 × 1.125) cover 100 square feet of wall face including standard 3/8-inch mortar joints. With 5% breakage and cut waste, order 119 blocks per 100 sq ft.',
        },
        {
          q: 'How many 80 lb bags of mortar do I need per 100 concrete blocks?',
          a: 'Plan on 7 to 8 bags of 80 lb pre-blended Type S mortar mix per 100 blocks (12–14 blocks per bag). If you mix your own mortar on-site from 70 lb bags of Type S masonry cement and bulk sand, you only need 3 to 3.5 bags of masonry cement per 100 blocks.',
        },
        {
          q: 'How many concrete blocks come on a standard pallet?',
          a: 'Most US masonry supply yards stack 90 to 108 standard 8x8x16 blocks per pallet (weighing 3,200 to 3,900 lbs per cube depending on heavyweight vs. lightweight aggregate).',
        },
        {
          q: 'How much concrete grout does it take to fill 100 hollow 8-inch blocks?',
          a: 'Solid-filling 100% of the hollow cores in 100 standard 8x8x16 blocks requires roughly 0.45 to 0.50 cubic yards of coarse masonry grout (~20–23 bags of 80 lb grout mix).',
        },
        {
          q: 'What size concrete footing do I need under an 8-inch CMU block wall?',
          a: 'Under IRC Table R403.1, an 8-inch CMU wall typically sits on a continuous concrete strip footing at least 16 inches wide by 8 inches thick poured below local frost depth with two continuous #4 rebar runs.',
        },
      ],
    }),
  },
  'construction/concrete-stairs-calculator': {
    pageTitle: 'Concrete Stairs Calculator (2026) — Cubic Yards, Bags & IRC Check | AmericaCalculator',
    metaDescription:
      'Estimate concrete cubic yards, 60 lb and 80 lb bags, landing volume, dead weight, and IRC Section R311.7 code compliance for poured US exterior concrete stairs.',
    metaKeywords:
      'concrete stairs calculator, concrete steps calculator, how many bags of concrete for stairs, poured porch steps cubic yards, IRC stair code calculator',
    pageUpdated: '2026-11-19',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/concrete-stairs-calculator',
      name: 'Concrete Stairs Calculator — Cubic Yards, Bags & IRC R311.7 Code Check',
      description:
        'US Imperial concrete steps calculator computing solid step and landing cubic yards, 80 lb/60 lb concrete bags, rubble-core savings, and IRC R311.7 riser/tread code compliance.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many bags of concrete do I need for 3 concrete steps?',
          a: 'A standard 4-foot-wide, 3-step set of concrete stairs (7-inch rise × 11-inch tread, no landing) takes roughly 24 bags of 80 lb concrete (or 32 bags of 60 lb concrete) including 10% waste.',
        },
        {
          q: 'What are the IRC building code dimensions for exterior concrete stairs?',
          a: 'Under IRC Section R311.7, maximum riser height is 7-3/4 inches, minimum tread depth is 10 inches, minimum stair width is 36 inches, and handrails are required on flights with 4 or more risers.',
        },
        {
          q: 'Should concrete steps be poured on a footing or directly on dirt?',
          a: 'In freeze-thaw climates, heavy concrete steps should rest on a frost-depth footing or at least 6–8 inches of compacted crushed stone base, pinned with epoxy #4 dowels only if the footing matches the adjacent foundation frost depth.',
        },
        {
          q: 'How do I prevent concrete from pushing out under the bottom step form?',
          a: 'Order a stiff 3-inch to 4-inch slump concrete mix, pour the bottom step first and let it stiffen for 15–20 minutes before loading the upper steps, and brace the riser forms diagonally to ground stakes.',
        },
        {
          q: 'Do exterior concrete stairs need rebar reinforcement?',
          a: 'Yes—place #4 rebar longitudinally along the stair throat and across each tread (12–16 inches O.C.) with at least 2–3 inches of concrete cover to stop shrinkage cracks and edge spalling.',
        },
      ],
    }),
  },
  'construction/rebar-calculator': {
    pageTitle: 'Rebar Calculator (2026) — Grid Sticks, Weight & 40d Splices | AmericaCalculator',
    metaDescription:
      'Calculate #3, #4, #5, and #6 rebar sticks (10-ft or 20-ft), ASTM A615 total weight in pounds and short tons, 40d lap splices, tie wire, and slab chairs.',
    metaKeywords:
      'rebar calculator, rebar grid calculator, rebar weight chart, how much rebar for concrete slab, #4 rebar sticks calculator, 40d lap splice',
    pageUpdated: '2026-11-19',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/rebar-calculator',
      name: 'Rebar Grid & Weight Calculator — ASTM A615 Sticks & Splices',
      description:
        'US Imperial rebar grid estimator for concrete slabs, driveways, and foundations using ASTM A615 bar weights (#3–#6), 40d lap splices, tie wire rolls, and rebar chair counts.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How much does a 20-foot stick of #4 rebar weigh?',
          a: 'Per ASTM A615, #4 (1/2-inch) rebar weighs 0.668 pounds per linear foot, so one standard 20-foot stick weighs 13.36 pounds (about 150 sticks per US short ton).',
        },
        {
          q: 'Should I use #3 or #4 rebar for a residential driveway or garage?',
          a: 'Use #4 (1/2-inch) Grade 60 rebar on 16-inch or 18-inch centers for driveways and garage floors. #3 (3/8-inch) bar is best reserved for light pedestrian patios, sidewalks, or footing stirrups.',
        },
        {
          q: 'How far should I overlap rebar sticks when splicing?',
          a: 'The standard US contractor rule of thumb is 40 bar diameters (40d): 15 inches for #3 rebar, 20 inches for #4 rebar, and 25 inches for #5 rebar, secured tightly with two 16-gauge wire ties.',
        },
        {
          q: 'How many rebar chairs do I need for a concrete slab?',
          a: 'Place rebar chairs every 3 to 4 feet in both directions (roughly 1 chair per 9–12 square feet of slab) so the mat does not sag under workers boots during the pour.',
        },
        {
          q: 'Do I need to wire-tie every single rebar intersection?',
          a: 'No—on residential slabs, tie every perimeter intersection and every second interior intersection in a checkerboard pattern using 16-gauge annealed tie wire so the grid stays rigid during placement.',
        },
      ],
    }),
  },
  'construction/gravel-calculator': {
    pageTitle: 'Gravel & Crushed Stone Calculator (2026) — Tons, Yards & Cost | AmericaCalculator',
    metaDescription:
      'Calculate US short tons, cubic yards, dump truck loads, 50 lb bags, and 2026 delivered cost for #57 crushed stone, road base (crusher run), pea gravel, and river rock.',
    metaKeywords:
      'gravel calculator, crushed stone calculator, gravel tons per cubic yard, driveway gravel calculator, #57 stone calculator, crusher run calculator',
    pageUpdated: '2026-11-20',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/gravel-calculator',
      name: 'Gravel & Crushed Stone Calculator — Tons, Cubic Yards & Cost',
      description:
        'US Imperial gravel and aggregate calculator estimating short tons, cubic yards, compaction overage, single-axle vs. tri-axle truckloads, and 2026 delivered pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many tons of gravel are in 1 cubic yard?',
          a: 'One loose cubic yard of standard US gravel weighs 1.35 to 1.55 short tons (2,700–3,100 lbs): pea gravel averages 1.38 tons/yd³, #57 crushed limestone averages 1.42 tons/yd³, and dense road base (crusher run with fines) averages 1.50 tons/yd³.',
        },
        {
          q: 'How many square feet does 1 ton of gravel cover at 2, 3, or 4 inches deep?',
          a: 'Using #57 crushed stone (1.42 tons/yd³), 1 short ton covers approximately 114 sq ft at 2 inches deep, 76 sq ft at 3 inches deep, and 57 sq ft at 4 inches deep before waste or compaction allowance.',
        },
        {
          q: 'How deep should a residential gravel driveway be?',
          a: 'New gravel driveways over native soil need 6 to 8 inches total compacted depth—typically 4–6 inches of compacted crusher run/road base on the bottom plus 2–3 inches of #57 crushed stone on top. Refreshing an existing packed driveway only requires 2–3 inches of fresh top stone.',
        },
        {
          q: 'How many tons of gravel fit in a standard dump truck?',
          a: 'A single-axle dump truck legally hauls 8 to 10 tons (~6–7 cu yd), a tandem-axle truck hauls 14 to 16 tons (~10–11 cu yd), and a tri-axle dump truck hauls 18 to 22 tons (~13–15 cu yd) depending on state bridge-weight limits.',
        },
        {
          q: 'What is the difference between #57 stone and crusher run (road base)?',
          a: '#57 stone is clean, washed angular rock (1/2-inch to 1-inch) with no fines, making it ideal for drainage, French drains, slab bases, and driveway top layers. Crusher run (ABC / DGA) mixes crushed stone with fine quarry dust so it compacts rock-hard for structural bases and driveways.',
        },
      ],
    }),
  },
  'construction/asphalt-calculator': {
    pageTitle: 'Asphalt Calculator (2026) — Tons, Yards & Driveway Cost',
    metaDescription:
      'Calculate asphalt tons & cost (1,000 sq ft at 2" = ~12.1 tons, ~$4–$8/sq ft installed). Uses 145 lb/ft³ hot-mix density, 10% waste & gravel subbase.',
    metaKeywords:
      'asphalt calculator, american asphalt calculator, asphalt tonnage calculator, hot mix asphalt calculator, asphalt driveway cost calculator 2026, tons of asphalt per cubic yard',
    pageUpdated: '2026-12-24',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/asphalt-calculator',
      name: 'Asphalt Paving Tonnage & Cost Calculator — Hot Mix Tons & 2026 Pricing',
      description:
        'US Imperial hot-mix asphalt estimator computing compacted tonnage at 145 lb/ft³, loose pre-roller laydown depth, required gravel subbase, and 2026 plant vs. installed driveway pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many tons of asphalt are in 1 cubic yard?',
          a: 'At the standard US compacted density of 145 lbs per cubic foot, 1 cubic yard (27 cu ft) of hot-mix asphalt weighs 3,915 pounds, or 1.96 US short tons. Many paving contractors round to 2.0 tons per cubic yard when doing quick field estimates.',
        },
        {
          q: 'How many square feet does 1 ton of asphalt cover?',
          a: 'At 145 lb/ft³, 1 short ton of hot-mix asphalt covers approximately 83 sq ft at 2 inches thick, 55 sq ft at 3 inches thick, and 41 sq ft at 4 inches thick before adding a 5% waste factor.',
        },
        {
          q: 'How thick should a residential asphalt driveway be?',
          a: 'Standard US residential driveways should be paved to 3 inches compacted thickness over 6 to 8 inches of compacted crushed stone base. Use 4 inches (in two lifts) if the driveway regularly carries heavy RVs, dump trailers, or commercial vans.',
        },
        {
          q: 'How much does asphalt cost per ton vs. installed per square foot in 2026?',
          a: 'In 2026, raw hot-mix asphalt at the batch plant averages $100 to $170 per ton depending on oil prices and region. Full contractor installation (grading, base prep, paving crew, and rolling) typically runs $3.50 to $7.00 per sq ft for a standard 3-inch driveway, or $7–$13/sq ft with full excavation and tear-out.',
        },
        {
          q: 'How long before I can drive on a newly paved asphalt driveway?',
          a: 'Keep all vehicles off fresh hot-mix asphalt for at least 48 to 72 hours (longer during 90°F+ summer heat), and avoid sharp power-steering turns while stationary for the first 30 days while the binder finishes curing. Wait 6 to 12 months before applying your first sealcoat.',
        },
      ],
    }),
  },
  'construction/mortar-calculator': {
    pageTitle: 'Mortar Bag Calculator (2026) — Brick, CMU Block & ASTM C270 Mix | AmericaCalculator',
    metaDescription:
      'Calculate 80 lb pre-blended mortar bags or 70 lb Type S/N masonry cement bags plus bulk mason sand for modular brick, 8x8x16 CMU blocks, and stone veneer.',
    metaKeywords:
      'mortar bag calculator, mortar calculator, how many bricks per 80 lb bag of mortar, mortar bags per 100 blocks, ASTM C270 type s vs type n mortar',
    pageUpdated: '2026-11-20',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/mortar-calculator',
      name: 'Mortar Bag Calculator — Brick, CMU Block & ASTM C270 Mixes',
      description:
        'US Imperial masonry mortar estimator comparing 80 lb pre-blended mortar mix vs. 70 lb ASTM C91 masonry cement and bulk mason sand across Type M, S, N, and O specs.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many bricks will one 80 lb bag of mortar lay?',
          a: 'One 80 lb bag of pre-blended mortar mix (like Quikrete or Sakrete Type N/S) lays approximately 35 to 37 standard modular bricks with a 3/8-inch mortar joint. Including 10% trowel waste, plan on 3.2 to 3.5 bags per 100 bricks.',
        },
        {
          q: 'How many 8x8x16 concrete blocks does one 80 lb bag of mortar lay?',
          a: 'Using standard face-shell bedding and 3/8-inch joints, one 80 lb pre-blended mortar bag lays 12 to 14 standard 8x8x16 CMU blocks—meaning you should order 8 to 9 bags per 100 blocks with 10% waste.',
        },
        {
          q: 'Should I use Type S or Type N mortar for brick and block?',
          a: 'Under ASTM C270, use Type S (1,800 PSI) for below-grade foundations, concrete block (CMU) structural walls, retaining walls, and stone patios. Use Type N (750 PSI) for above-grade exterior brick veneers, chimneys, and soft clay brick.',
        },
        {
          q: 'What is the difference between 80 lb mortar mix and 70 lb masonry cement?',
          a: 'An 80 lb mortar mix bag already contains sand and cement—you only add water. A 70 lb masonry cement bag contains no sand; you mix 1 part cement with 2.5 to 3 parts mason sand on-site, yielding roughly 4x more wet mortar per bag.',
        },
        {
          q: 'How much water do I add to an 80 lb bag of mortar mix?',
          a: 'Most 80 lb pre-blended mortar bags require 4 to 5 quarts (1 to 1.25 gallons) of clean water—add roughly 3/4 of the water first and blend slowly until the mortar holds crisp trowel ridges without slumping or running.',
        },
      ],
    }),
  },

  'construction/board-foot-calculator': {
    pageTitle: 'Board Foot Calculator (2026) — Hardwood, 4/4–8/4 Lumber & Cost | AmericaCalculator',
    metaDescription:
      'Calculate exact lumber board feet (T × W × L ÷ 144), 4/4 to 8/4 hardwood thickness, milling waste, and 2026 US dealer pricing for Walnut, White Oak, Maple, Cherry & SPF.',
    metaKeywords:
      'board foot calculator, lumber board feet formula, 4/4 vs 8/4 hardwood thickness, how many board feet in a 2x4x8, 2026 walnut white oak lumber prices',
    pageUpdated: '2026-11-21',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/board-foot-calculator',
      name: 'Board Foot Calculator — Hardwood, 4/4–8/4 Lumber & Pricing',
      description:
        'US Imperial lumber board-foot calculator supporting 4/4 through 8/4 hardwood quarter thicknesses, nominal softwood studs, defect/milling waste, and 2026 US sawmill pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'What is the exact formula to calculate board feet?',
          a: 'Multiply Thickness (in) × Width (in) × Length (ft) ÷ 12. If all three measurements are in inches, multiply Thickness × Width × Length ÷ 144. One board foot always equals 144 cubic inches of timber.',
        },
        {
          q: 'How many board feet are in a standard 2x4x8?',
          a: 'Using standard US nominal billing dimensions, a 2x4x8 contains 5.33 board feet (2 × 4 × 8 ÷ 12 = 5.333 BF). A 2x6x8 contains 8.00 BF, and a 2x4x12 contains 8.00 BF.',
        },
        {
          q: 'What do 4/4, 5/4, and 8/4 mean at a hardwood lumberyard?',
          a: 'The quarter system measures rough-sawn thickness in quarters of an inch before planing: 4/4 is 1 inch rough (surfaces to ~3/4"–13/16"), 5/4 is 1-1/4 inches rough (~1" surfaced), and 8/4 is 2 inches rough (~1-3/4" surfaced).',
        },
        {
          q: 'How much waste should I add when buying rough hardwood lumber?',
          a: 'Add 15% to 20% for FAS (Firsts & Seconds) kiln-dried hardwood to cover end-snipe, straight-line ripping, and sapwood removal. For #1 Common boards or strict grain-matched panels, add 25% to 30%.',
        },
        {
          q: 'What is the difference between linear feet and board feet?',
          a: 'Linear feet (LF) measures only the length of a board regardless of width or thickness (a 1x4x8 and a 2x12x8 are both 8 linear feet). Board feet (BF) measures 3D lumber volume, so the 2x12x8 holds 16 BF while the 1x4x8 holds only 2.67 BF.',
        },
      ],
    }),
  },

  'construction/wall-stud-calculator': {
    pageTitle: 'Wall Stud Calculator (2026) — 16" & 24" O.C., Plates & Framing Cost | AmericaCalculator',
    metaDescription:
      'Estimate 2x4 or 2x6 wall studs at 16" or 24" on center per IRC R602.3—including double top plates, bottom plates, 3-stud corners, window/door trimmers, and 2026 lumber costs.',
    metaKeywords:
      'wall stud calculator, how many studs per 100 feet, 16 inch on center stud calculator, 92-5/8 pre-cut stud length, 2x4 vs 2x6 framing cost 2026',
    pageUpdated: '2026-11-21',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/wall-stud-calculator',
      name: 'Wall Stud Calculator — 16" & 24" O.C. Framing Takeoff',
      description:
        'IRC R602.3 US wood-frame wall estimator calculating field studs, corner assemblies, T-intersections, door/window jack & king studs, double top plates, and 4x8 sheathing counts.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many studs do I need per 100 linear feet of wall at 16" O.C.?',
          a: 'As a quick US framer rule of thumb, plan on roughly 1 stud per linear foot of wall at 16 inches on center—meaning about 100 to 110 studs per 100 feet once corners, window/door trimmers, and 10% waste are included (field layout alone is 76 studs).',
        },
        {
          q: 'Why are 8-foot pre-cut wall studs 92-5/8 inches long instead of 96 inches?',
          a: 'A standard wall has three 1-1/2-inch horizontal plates (one bottom + two top = 4-1/2 inches). Adding 92-5/8" + 4-1/2" yields 97-1/8 inches, allowing two horizontal 4-foot drywall sheets (96") plus 1/2" ceiling sheetrock and floor gap without trimming full sheets.',
        },
        {
          q: 'When should I use 2x6 studs instead of 2x4 studs?',
          a: 'Use 2x6 framing for exterior load-bearing walls in modern US climate zones requiring R-19 or R-21 cavity insulation, multi-story walls, or walls taller than 10 feet. Use 2x4 framing for interior partitions and non-bearing basement walls.',
        },
        {
          q: 'Is 16" or 24" on-center stud spacing better?',
          a: '16" O.C. is the US residential standard for stiff walls, tiled bathrooms, and load-bearing walls. 24" O.C. cuts stud count by ~25% and reduces thermal bridging in advanced framing, but requires 5/8" drywall (to prevent wave/sag) and aligned roof trusses.',
        },
        {
          q: 'Do I always need a double top plate on interior walls?',
          a: 'IRC R602.3 requires a double top plate on load-bearing walls and wherever intersecting walls lap-tie together. Non-load-bearing basement partitions that sit strictly under floor joists can use a single top plate if local building code allows.',
        },
      ],
    }),
  },

  'construction/rafter-calculator': {
    pageTitle: 'Roof Rafter Length Calculator (2026) — Pitch Multiplier & Birdsmouth | AmericaCalculator',
    metaDescription:
      'Calculate exact US common roof rafter cut lengths (ft-in to 1/16"), 1-1/2" ridge board deduction, overhang tail, IRC R802 birdsmouth depth, and stock lumber order.',
    metaKeywords:
      'roof rafter length calculator, rafter calculator, roof pitch multiplier chart, ridge board deduction formula, IRC R802 birdsmouth notch depth',
    pageUpdated: '2026-11-21',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/rafter-calculator',
      name: 'Roof Rafter Length Calculator — Pitch Multiplier & IRC Birdsmouth',
      description:
        'US residential framing calculator for gable and shed common rafters—computes exact cut length to 1/16", 3/4" ridge deduction, overhang tail, plumb/seat cut angles, and stock lumber length.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How do you calculate common roof rafter length?',
          a: 'Take half the building span (for a gable roof), subtract half the ridge board thickness (3/4" for a standard 2x ridge), multiply by the pitch multiplier (sqrt(1 + (Pitch/12)^2)), and add the sloped overhang tail (Overhang × Pitch Multiplier).',
        },
        {
          q: 'How much do you subtract from a rafter for a 2x ridge board?',
          a: 'Subtract 3/4 inch horizontally (half of the 1-1/2" actual lumber thickness) before computing the slope, or measure 3/4" × Pitch Multiplier along the sloped top edge back from the theoretical ridge centerline (~13/16" on a 6/12 pitch).',
        },
        {
          q: 'How deep can you cut a birdsmouth notch in a roof rafter?',
          a: 'Under IRC Section R802.7, never notch a rafter deeper than one-third (1/3) of its actual depth—at most 1-13/16" on a 2x6, 2-3/8" on a 2x8, or 3-1/16" on a 2x10—while keeping full bearing across the wall top plate.',
        },
        {
          q: 'What stock lumber length should I buy for my calculated rafter length?',
          a: 'US dimensional framing lumber is stocked in even 2-foot increments (8\', 10\', 12\', 14\', 16\', 18\', 20\'). Always round your exact total cut length (body + overhang tail) UP to the next even foot—for example, a 14\' 10" rafter requires 16-foot stock.',
        },
        {
          q: 'What is the minimum roof pitch for standard asphalt shingles?',
          a: 'Under IRC R905.2.2, standard architectural asphalt shingles require a minimum 2/12 pitch with double underlayment, while 4/12 pitch is the standard threshold for single-layer synthetic underlayment and reliable long-term drainage.',
        },
      ],
    }),
  },

  'construction/stair-calculator': {
    pageTitle: 'Stair Stringer Calculator (2026) — IRC R311.7 Rise, Run & 2x12 Cut | AmericaCalculator',
    metaDescription:
      'Calculate exact IRC R311.7 stair riser count, step height to 1/16", total run, 2x12 stringer board length, bottom tread deduction, and structural throat depth.',
    metaKeywords:
      'stair stringer calculator, stair calculator, IRC R311.7 stair riser tread code, 2x12 stair stringer throat depth, deck stair stringer spacing',
    pageUpdated: '2026-11-24',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/stair-calculator',
      name: 'Stair Stringer Calculator — IRC R311.7 Rise, Run & 2x12 Cut Length',
      description:
        'US residential stair stringer calculator checking IRC R311.7 max riser (7-3/4"), min tread (10"), 2x12 throat depth, bottom-drop tread deduction, and lumber count.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'What is the maximum riser height and minimum tread depth under IRC code?',
          a: 'Under IRC Section R311.7.5, the maximum residential stair riser height is 7-3/4 inches (7.75") and the minimum tread depth is 10 inches. The largest and smallest risers or treads in a flight cannot vary by more than 3/8 inch.',
        },
        {
          q: 'How many stair stringers do I need for a 36-inch or 48-inch wide staircase?',
          a: 'For solid 2x wood treads (16" O.C. max), a 36"-wide stair needs at least 3 stringers (4 for extra stiffness) and a 48"-wide stair needs 4 stringers. For composite or PVC treads (12" O.C. max), use 4 stringers for 36" width and 5 stringers for 48" width.',
        },
        {
          q: 'Why do I have to subtract the tread thickness from the bottom of the stringer?',
          a: 'Installing a 1" or 1-1/2" tread raises every step by that exact thickness—leaving the bottom step too tall and the top step too short unless you trim the tread thickness off the bottom edge of the stringer before fastening it.',
        },
        {
          q: 'What is the minimum throat depth for a 2x12 stair stringer?',
          a: 'Most US residential inspectors require at least 3-1/2 inches to 5 inches of uncut solid wood (throat depth) measured perpendicularly behind the deepest notch. Standard 2x12 lumber (11-1/4" actual) leaves roughly 5-1/4" of throat on a 7-1/4" x 10-1/2" layout.',
        },
        {
          q: 'Should the top tread sit flush with the deck or one step down?',
          a: 'Mounting the stringers one riser down (hanging below the deck rim joist with Simpson LSC/LSCZ connectors) is preferred on US decks because it uses the deck edge itself as the top step, saves one tread width in footprint, and simplifies ledger attachment.',
        },
      ],
    }),
  },

  'construction/floor-joist-calculator': {
    pageTitle: 'Floor Joist Calculator (2026) — IRC R502.3.1 Spans, Hangers & Subfloor | AmericaCalculator',
    metaDescription:
      'Calculate floor & deck joists, IRC Table R502.3.1(2) clear spans for #2 SPF/SYP/Douglas Fir, rim joists, mid-span blocking, joist hangers, and 3/4" subfloor sheets.',
    metaKeywords:
      'floor joist calculator, IRC R502.3.1 floor joist span table, how far can a 2x10 span at 16 oc, joist hanger calculator, deck joist framing estimator',
    pageUpdated: '2026-11-24',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/floor-joist-calculator',
      name: 'Floor Joist Calculator — IRC R502.3.1 Span Check & Framing Takeoff',
      description:
        'US residential floor and deck joist calculator verifying IRC Table R502.3.1(2) spans (40 psf live / 10 psf dead, L/360) and estimating joists, rims, blocking, hangers, and subfloor sheets.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How far can a 2x10 floor joist span at 16 inches on center?',
          a: 'Under IRC Table R502.3.1(2) (40 psf live / 10 psf dead, L/360), a #2 Spruce-Pine-Fir (SPF) 2x10 spaced at 16" O.C. spans up to 14 feet 6 inches, while #2 Southern Yellow Pine spans up to 16 feet 1 inch.',
        },
        {
          q: 'How many floor joists do I need for a 20-foot room at 16" O.C.?',
          a: 'Divide 240 inches (20 ft x 12) by 16 inches and add 1 starter joist: (240 / 16) + 1 = 16 field joists. Add 10% waste (2 extra boards) for crowned culls or doubled partition joists, totaling 18 joists plus rim boards.',
        },
        {
          q: 'Should I space floor joists 12", 16", or 24" on center?',
          a: '16" O.C. is the US residential standard because 4x8 subfloor sheets land cleanly on joist centers (3 joists per 4-ft edge). Use 12" O.C. for natural stone tile, heavy loads, or composite decks; reserve 24" O.C. for engineered I-joists with thick 7/8"–1-1/8" subflooring.',
        },
        {
          q: 'When is solid blocking or bridging required between floor joists?',
          a: 'IRC R502.7.1 requires full-depth solid blocking at all bearing walls/beams and at least one mid-span row of solid blocking or cross-bridging for 2x10 and 2x12 joists spanning more than 8 feet to prevent twisting and floor squeaks.',
        },
        {
          q: 'What size joist hangers and nails should I use?',
          a: 'Match the hanger to your lumber depth (e.g., Simpson LUS28 for 2x8, LUS210 for 2x10) and use corrosion-resistant ZMAX/galvanized hangers outdoors. Always fill every nail hole with structural 10d x 1-1/2" or #9 structural connector screws—never drywall or standard deck screws.',
        },
      ],
    }),
  },

  'construction/deck-board-calculator': {
    pageTitle: 'Deck Board Calculator (2026) — 5/4x6 Wood, Composite, Screws & Cost | AmericaCalculator',
    metaDescription:
      'Calculate 5/4x6 pressure-treated pine, cedar, and composite deck boards using actual 5.5" width, 1/8"-1/4" gaps, straight vs. 45° diagonal waste, screws/clips & 2026 cost.',
    metaKeywords:
      'deck board calculator, how many deck boards for 12x16 deck, 5/4x6 actual width decking, deck screws per 100 sq ft, composite vs pressure treated decking cost 2026',
    pageUpdated: '2026-11-24',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/deck-board-calculator',
      name: 'Deck Board Calculator — 5/4x6 Wood, Composite Boards & Fasteners',
      description:
        'US Imperial deck board and fastener estimator using actual 5-1/2" board widths, drainage gaps, straight vs. 45-degree diagonal waste, hidden clips vs. #10 screws, and 2026 US pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 16-foot deck boards do I need for a 12x16 deck?',
          a: 'Using standard 5/4x6 decking (5.5" actual width) with a 1/8" gap, a 12x16 ft deck takes 26 board rows. Adding 10% waste for end-trimming and defective boards brings your order to 29 sixteen-foot boards.',
        },
        {
          q: 'How many linear feet of 5/4x6 decking equal 100 square feet?',
          a: 'At 5-1/2" actual width plus a 1/8"–3/16" gap, 100 square feet requires approximately 212 to 214 net linear feet—or 235 linear feet once a standard 10% contractor waste factor is included.',
        },
        {
          q: 'How many deck screws do I need per 100 square feet?',
          a: 'With joists spaced at 16" O.C. and two screws per board at every joist crossing, plan on roughly 350 deck screws per 100 sq ft (about 450 screws per 100 sq ft if joists are spaced at 12" O.C.).',
        },
        {
          q: 'How much extra waste should I add for diagonal (45°) deck boards?',
          a: 'Straight 90° layouts require 10% waste. Diagonal 45° deck patterns create angled cut-offs along every perimeter edge and require 15% waste (plus 12" O.C. joist spacing for composite boards).',
        },
        {
          q: 'Is 5/4x6 or 2x6 lumber better for a wood deck?',
          a: '5/4x6 decking (1" actual thickness, radius-eased edges) is the US residential standard—it looks cleaner, drains water faster, and costs less than 2x6. Reserve 2x6 decking (1-1/2" actual) for heavy commercial boardwalks or 24" O.C. joist spans.',
        },
      ],
    }),
  },

  'construction/deck-baluster-calculator': {
    pageTitle: 'Deck Baluster Spacing Calculator (2026) — Level & Stair Railing | AmericaCalculator',
    metaDescription:
      'Free deck baluster spacing calculator for level & stair railings. Get exact spindle count, IRC 4-inch-rule gap, cut length & running tape-measure marks.',
    metaKeywords:
      'baluster spacing calculator deck, deck baluster spacing calculator, deck baluster calculator, deck railing baluster spacing calculator, deck stair baluster calculator, how many balusters for 8 foot rail, how to calculate baluster length for my deck',
    pageUpdated: '2026-11-25',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/deck-baluster-calculator',
      name: 'Deck Baluster Spacing Calculator — Level & Stair Railing Layout',
      description:
        'US residential deck railing baluster spacing calculator verifying the IRC R312.1.3 4-inch sphere rule with level and angled stair modes, running tape-measure layout marks, and baluster cut lengths.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many balusters do I need for an 8-foot deck railing?',
          a: 'For a standard 8-foot rail section (92.5" clear opening between 4x4 posts), you need 18 wood 2x2 balusters (1.5" wide, 3.45" clear gap) or 20 to 21 aluminum 3/4" balusters (3.49"–3.69" clear gap) to stay safely under the 4-inch IRC code limit.',
        },
        {
          q: 'What is the maximum legal spacing between deck balusters?',
          a: 'Under IRC Section R312.1.3, the clear edge-to-edge opening between balusters on level deck guards must not allow a 4-inch diameter sphere to pass through. Aim for 3-1/2" to 3-7/8" on wood spindles so seasonal lumber shrinkage never widens a gap past 4 inches.',
        },
        {
          q: 'How do you calculate baluster spacing on angled deck stairs?',
          a: 'Multiply the sloped clear length between stair posts by cos(stair angle) to get the true horizontal run, calculate the baluster count and gap on that horizontal run so gaps stay under 4 inches, and divide the horizontal on-center pitch by cos(stair angle) to mark along the sloped rail.',
        },
        {
          q: 'How long should balusters be for a 36-inch high deck railing?',
          a: 'For a standard 36-inch IRC residential guard with 2x4 top/bottom rails and a 3-1/2" bottom sweep gap, balusters installed between the rails cut to roughly 28" to 29-1/2" (pre-made aluminum kits use 26" spindles with connectors). Face-mounted balusters spanning the rim joist typically cut to 36"–40".',
        },
        {
          q: 'What is the maximum post spacing for deck railings?',
          a: 'Most US building codes and deck lumber spans allow a maximum of 6 feet on center for composite/vinyl railing kits (some allow 8 ft with metal reinforcement) and 6 to 8 feet on center for 2x4 pressure-treated or cedar rails.',
        },
      ],
    }),
  },

  'construction/plywood-sheathing-calculator': {
    pageTitle: 'Plywood & OSB Sheathing Calculator (2026) — 4x8 Wall, Roof & Subfloor | AmericaCalculator',
    metaDescription:
      'Calculate 4x8 and 4x9 plywood or OSB sheets for exterior walls, pitched roof decking, and 3/4" T&G subfloors—plus 8d nail counts, H-clips & 2026 US pricing.',
    metaKeywords:
      'plywood calculator, osb sheathing calculator, how many sheets of plywood for 1000 sq ft, 7/16 osb price 2026, roof sheathing pitch calculator',
    pageUpdated: '2026-11-25',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/plywood-sheathing-calculator',
      name: 'Plywood & OSB Sheathing Calculator — Wall, Roof & Subfloor Takeoff',
      description:
        'US structural sheathing calculator computing 4x8, 4x9, and 4x10 OSB/CDX plywood quantities, roof pitch multipliers, IRC 8d framing nails, H-clips, and 2026 big-box prices.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many sheets of 4x8 plywood do I need for 1,000 square feet?',
          a: 'One 4x8 sheet covers exactly 32 square feet, so 1,000 sq ft requires 32 sheets net (1,000 / 32 = 31.25). Adding a standard 10% cutting waste allowance brings your order to 35 sheets.',
        },
        {
          q: 'Should I use 7/16" OSB or 1/2" CDX plywood for roof sheathing?',
          a: '7/16" OSB is code-legal for 16" O.C. rafters and saves ~50% on materials ($12.50 vs $24.50/sheet), making it standard on production builds. 1/2" or 5/8" CDX plywood dries faster if exposed to rain, holds roofing nails better, and resists edge-swelling better on 24" O.C. trusses.',
        },
        {
          q: 'How many nails are required per 4x8 sheet of wall or roof sheathing?',
          a: 'Under IRC Table R602.3(1) (8d common or ring-shank nails spaced 6" O.C. along panel edges and 12" O.C. along intermediate framing), each 4x8 sheet takes roughly 42 to 48 nails—so plan on 1 lb of 8d nails per 2 sheets.',
        },
        {
          q: 'When do I need plywood H-clips on a roof?',
          a: 'APA span ratings require panel edge clips (H-clips) midway between trusses whenever installing 7/16" or 1/2" square-edge sheathing over 24" O.C. rafters/trusses. Plan on 2 H-clips per 4x8 sheet (one per 24" bay along the unsupported 8-ft seam).',
        },
        {
          q: 'How much subfloor adhesive do I need per sheet of 3/4" T&G OSB?',
          a: 'One 28-oz contractor cartridge of polyurethane subfloor adhesive (like PL400 or Advantech foam) covers roughly 3 to 4 sheets of 4x8 subflooring with a 1/4" bead on 16" O.C. joists and tongue-and-groove joints.',
        },
      ],
    }),
  },

  'construction/fence-calculator': {
    pageTitle: 'Fence Material Calculator (2026) — Pickets, 4x4 Posts, Rails & Concrete | AmericaCalculator',
    metaDescription:
      'Calculate wood privacy & shadowbox fence pickets (5.5" actual), 4x4 posts, 2x4 rails, 80 lb concrete bags per post hole, and 2026 US Cedar vs. PT Pine costs.',
    metaKeywords:
      'fence material calculator, how many pickets for 100 ft fence, concrete bags per fence post, 6 ft cedar privacy fence cost 2026, wood fence estimator',
    pageUpdated: '2026-11-25',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/fence-calculator',
      name: 'Fence Material Calculator — Wood Privacy Pickets, Posts & Concrete',
      description:
        'US residential wood fence material and cost estimator for 4-ft, 6-ft, and 8-ft privacy, shadowbox, and spaced picket fences with 4x4 posts, 2x4 rails, and concrete mix bags.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many pickets do I need per 100 feet of privacy fence?',
          a: 'Using standard 1x6 pickets (5.5" actual width) placed side-by-side with zero gap, 100 linear feet requires 219 net pickets (1,200" / 5.5"). Adding a standard 10% waste/cull allowance brings your order to 241 pickets per 100 feet.',
        },
        {
          q: 'How many bags of concrete do I need per 4x4 fence post?',
          a: 'For a standard 10-inch diameter x 24 to 30-inch deep hole around a 4x4 post, plan on two 80 lb bags (or three 50 lb fast-setting bags) of concrete mix per post. For 8-foot tall fences or frost lines deeper than 36 inches, budget 3 x 80 lb bags per post.',
        },
        {
          q: 'How deep should 4x4 fence posts be buried?',
          a: 'Follow the US one-third rule: bury at least 1/3 of the post above-ground height—meaning 24 to 30 inches deep for a 6-ft fence (using 8-ft posts) and 30 to 36 inches deep for an 8-ft fence (using 10-ft or 12-ft posts), or below your local frost line.',
        },
        {
          q: 'Should fence posts be spaced 6 feet or 8 feet apart?',
          a: '8-foot spacing is the US residential standard because it uses full 8-ft 2x4 rails with zero cutting waste. Tighten spacing to 6 feet O.C. for 8-foot tall privacy fences, heavy shadowbox designs, or high-wind coastal/plains areas.',
        },
        {
          q: 'How much does 100 feet of 6-foot wood privacy fence cost in 2026?',
          a: 'DIY materials for 100 linear feet average $1,250–$1,550 in pressure-treated pine or $1,700–$2,200 in Western Red Cedar. Hiring a licensed US fence contractor typically runs $2,900 to $4,800 per 100 feet ($29–$48/lin ft turnkey).',
        },
      ],
    }),
  },

  'construction/pole-barn-calculator': {
    pageTitle: 'Pole Barn Cost & Material Calculator (2026) — Kit vs. Turnkey & Slab | AmericaCalculator',
    metaDescription:
      'Estimate 2026 US pole barn costs (DIY kit, erected shell & turnkey w/ concrete slab) plus 6x6 posts, roof trusses, 29-ga steel panels, girts & slab yardage.',
    metaKeywords:
      'pole barn cost calculator, 30x40 pole barn cost 2026, 40x60 pole barn kit price, post frame material calculator, 6x6 pole barn post spacing',
    pageUpdated: '2026-11-25',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/pole-barn-calculator',
      name: 'Pole Barn Material & Cost Calculator — 2026 Kit vs. Turnkey Budget',
      description:
        'US post-frame pole barn cost and structural takeoff calculator comparing DIY material kits, erected shells, and turnkey concrete-slab builds with 6x6 posts, trusses, and 29/26-gauge metal panels.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How much does a 30x40 pole barn cost in 2026?',
          a: 'In 2026, a 30x40 pole barn (1,200 sq ft) costs roughly $13,500 to $20,000 for a DIY material kit, $24,000 to $33,000 for a professionally erected shell on gravel, and $33,000 to $52,000 turnkey with a 4-inch reinforced concrete slab and garage doors.',
        },
        {
          q: 'How far apart are 6x6 posts spaced in a pole barn?',
          a: '8 feet on center is the US post-frame standard—it optimizes lumber lengths, aligns with 4x8 sheathing or interior liner panels, and supports 4-ft O.C. engineered roof trusses cleanly with double 2x10 or 2x12 top carriers.',
        },
        {
          q: 'How deep should pole barn posts be set in the ground?',
          a: 'Most US post-frame designs bury 6x6 posts 4 feet (48 inches) deep on top of a concrete footing biscuit (cookie) or wet-poured footing pad—always staying below your county maximum frost depth to prevent heave.',
        },
        {
          q: 'Should I pour the concrete slab before or after building a pole barn?',
          a: 'Most builders erect the pole barn shell first and pour the 4-inch slab inside the skirt boards afterward so the concrete crew works under shade/rain cover and the slab never needs crane loads driven over fresh concrete.',
        },
        {
          q: 'Is a pole barn cheaper than a stick-built garage?',
          a: 'Yes—typically 25% to 40% cheaper for structures 1,000 sq ft and larger because post-frame construction skips continuous poured concrete foundation walls, reduces framing lumber by ~30%, and goes up in 3 to 5 days instead of several weeks.',
        },
      ],
    }),
  },

  'construction/roof-shingle-calculator': {
    pageTitle: 'Roofing Shingle Bundle Calculator (2026) — Squares, Underlayment & Cost | AmericaCalculator',
    metaDescription:
      'Calculate exact asphalt shingle bundles (33.3 sq ft/bundle), roofing squares, pitch multiplier, gable vs. hip waste, starter strip, ridge cap, nails & 2026 cost.',
    metaKeywords:
      'roofing shingle bundle calculator, how many bundles of shingles do I need, roof square calculator, shingle cost calculator 2026, GAF Timberline HDZ bundle coverage',
    pageUpdated: '2026-12-02',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/roof-shingle-calculator',
      name: 'Roofing Shingle Bundle Calculator — Squares, Accessories & 2026 Cost',
      description:
        'US residential asphalt roofing takeoff calculator converting house footprint and roof pitch into exact roofing squares, architectural or 3-tab shingle bundles, starter strip, ridge cap, synthetic underlayment, drip edge, and coil nails.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many square feet does one bundle of shingles cover?',
          a: 'One standard bundle of US 3-tab or laminated architectural asphalt shingles covers approximately 33.3 square feet, so 3 bundles equal 1 roofing square (100 sq ft). Heavyweight designer or luxury shingles often require 4 to 5 bundles per square.',
        },
        {
          q: 'How many bundles of shingles do I need for a 2,000 sq ft roof?',
          a: 'For 2,000 sq ft of actual sloped roof area, you need 60 bundles baseline, 66 bundles with 10% gable waste, or 69 bundles with 15% hip waste. If 2,000 sq ft is the flat house footprint on a 6/12 pitch (1.118x multiplier = 2,236 sloped sq ft), order 74 bundles for a gable roof or 78 bundles for a hip roof.',
        },
        {
          q: 'How much does a bundle of architectural shingles cost in 2026?',
          a: 'In 2026, standard laminated architectural shingles like GAF Timberline HDZ and Owens Corning TruDefinition Duration average $38 to $48 per bundle ($114–$144 per square) at US big-box and supply houses. Class 4 impact-resistant shingles run $52 to $65 per bundle.',
        },
        {
          q: 'How much waste factor should I add when ordering shingles?',
          a: 'Use 10% waste for a simple straight gable roof, 15% for a hip roof or L-shaped roof with valleys, and 18% to 20% for steep cut-up roofs with multiple dormers, skylights, and intersecting ridges.',
        },
        {
          q: 'How many roofing nails do I need per square of shingles?',
          a: 'Standard 4-nail fastening requires roughly 320 galvanized roofing nails per square (100 sq ft). High-wind or steep-slope 6-nail patterns require about 480 nails per square. One 7,200-count 1-1/4 inch coil nail box covers 15 to 20 roofing squares.',
        },
      ],
    }),
  },

  'construction/roof-pitch-calculator': {
    pageTitle: 'Roof Pitch & Slope Calculator — Rise/Run, Degrees & Pitch Multiplier | AmericaCalculator',
    metaDescription:
      'Calculate roof pitch (X/12), slope angle in degrees, grade percentage, rafter length, and exact area multiplier (1/12 to 18/12) with IRC R905 roofing minimums.',
    metaKeywords:
      'roof pitch calculator, roof slope calculator, roof pitch multiplier chart, degrees to roof pitch X/12, IRC R905 minimum roof pitch',
    pageUpdated: '2026-12-02',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/roof-pitch-calculator',
      name: 'Roof Pitch & Slope Calculator — X/12 Ratio, Angle & Area Multiplier',
      description:
        'Bidirectional US roof pitch and slope calculator converting rise and run, X/12 ratio, degrees, or percent grade into exact rafter lengths, sloped area multipliers, walkability ratings, and IRC R905 material minimums.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'What is the most common residential roof pitch in the United States?',
          a: 'The most common US residential roof pitches are 4/12 to 6/12 (18.4 to 26.6 degrees). They shed rain and snow reliably, keep framing and shingle costs low, and remain safely walkable without steep-pitch staging.',
        },
        {
          q: 'What is the difference between roof pitch and roof slope?',
          a: 'Modern US builders use pitch and slope interchangeably as rise per 12 inches of horizontal run (X/12). Historically, slope meant rise over run (half-span), whereas pitch meant total rise divided by the full building span.',
        },
        {
          q: 'How steep is too steep to walk on a roof without roof jacks?',
          a: 'Up to 6/12 (26.6 degrees) is generally considered walkable on dry asphalt shingles. At 7/12 to 8/12 (30.3 to 33.7 degrees) and steeper, roofers install roof jacks, toe boards, and OSHA fall-arrest harnesses, and contractors typically add a steep-pitch surcharge.',
        },
        {
          q: 'What is the minimum pitch allowed for asphalt shingles vs. metal roofing?',
          a: 'Under IRC R905.2.2, asphalt shingles require a minimum 2/12 pitch with double underlayment (or 4/12 with single-layer underlayment). Exposed-fastener PBR/R-panel metal roofs require 3/12 unsealed (1/12 with lap sealant), while standing seam metal goes down to 1/12 or 1/4:12 mechanically seamed.',
        },
        {
          q: 'How do I convert roof pitch degrees to X/12?',
          a: 'Multiply the tangent of the angle in degrees by 12: Pitch = tan(Angle) x 12. For example, a 30-degree roof equals tan(30) x 12 = 0.5774 x 12 = 6.93/12 (just under a 7/12 pitch).',
        },
      ],
    }),
  },

  'construction/metal-roofing-calculator': {
    pageTitle: 'Metal Roofing Panel Calculator (2026) — 36" PBR & Standing Seam Cost | AmericaCalculator',
    metaDescription:
      'Calculate metal roofing panels (36" PBR/ag-panel & 16" standing seam), cut panel length, ridge cap, gable & eave trim, neoprene screws, and 2026 steel prices.',
    metaKeywords:
      'metal roofing calculator, how many metal roofing panels do I need, 26 gauge vs 29 gauge metal roof, standing seam metal roof cost 2026, metal roof screw calculator',
    pageUpdated: '2026-12-02',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/metal-roofing-calculator',
      name: 'Metal Roofing Panel & Cost Calculator — PBR vs. Standing Seam Takeoff',
      description:
        'US metal roofing takeoff and budget calculator for 36-inch exposed-fastener PBR/ag-panels and 16-inch concealed-fastener standing seam panels, calculating panel counts, cut lengths, trim pieces, closure strips, fasteners, and 2026 material vs. installed pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 36-inch metal roofing panels do I need for a 40-foot roof?',
          a: 'Divide the 40-foot ridge/eave length by the 3-foot (36-inch) net coverage width: 40 / 3 = 13.33, which rounds up to 14 panels per roof side—28 panels total for a standard gable roof, plus 1 to 2 spare panels for cuts or mistakes.',
        },
        {
          q: 'Is 26-gauge or 29-gauge metal roofing better?',
          a: '26-gauge steel (0.0185 in) is roughly 25% thicker than 29-gauge (0.0145 in), resists hail denting and oil-canning far better, and typically adds only $0.50 to $1.00 per linear foot. Choose 26-gauge for homes and primary shops; use 29-gauge for budget barns, sheds, and outbuildings.',
        },
        {
          q: 'How many metal roofing screws do I need per 100 square feet (1 square)?',
          a: 'Plan on 60 to 80 neoprene-washer metal roofing screws per square (100 sq ft) for exposed-fastener PBR/ag-panels—roughly 250 screws for every 3 to 4 roofing squares—plus lap stitch screws and trim fasteners.',
        },
        {
          q: 'How much does a standing seam metal roof cost vs. exposed-fastener PBR in 2026?',
          a: 'In 2026, exposed-fastener 29/26-gauge PBR metal roofing averages $4.50 to $8.00 per sq ft installed ($2.00–$4.00/sq ft materials only). Concealed-fastener 26/24-gauge standing seam metal averages $10.00 to $16.00+ per sq ft installed ($4.50–$9.50/sq ft materials).',
        },
        {
          q: 'How far should metal roofing panels overhang the eave into the gutter?',
          a: 'Overhang metal roofing panels 1-1/2 to 2 inches past the fascia/eave drip edge so rain drops cleanly into the center of the gutter without wicking behind the fascia. Avoid overhangs exceeding 2-1/2 inches in heavy snow zones where sliding ice can bend the unsupported panel edge.',
        },
      ],
    }),
  },

  'construction/vinyl-siding-calculator': {
    pageTitle: 'Vinyl Siding Calculator (2026) — Squares, Cartons, J-Channel & Cost | AmericaCalculator',
    metaDescription:
      'Calculate vinyl siding squares, 200 sq ft cartons, Double 4" & Double 5" panels, starter strip, J-channel, corner posts, housewrap & 2026 DIY vs installed cost.',
    metaKeywords:
      'vinyl siding calculator, how many boxes of vinyl siding do I need, vinyl siding cost per square 2026, double 4 vs double 5 vinyl siding, J-channel calculator',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/vinyl-siding-calculator',
      name: 'Vinyl Siding Calculator — Squares, Cartons, Trim & 2026 Cost',
      description:
        'US residential vinyl siding material and cost estimator calculating exact siding squares, 200 sq ft cartons, Double 4-inch and Double 5-inch panel counts, starter strip, J-channel, corner posts, housewrap, and 2026 installed pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many square feet are in a box (carton) of vinyl siding?',
          a: 'One standard carton (box) of horizontal Double 4", Double 4.5", or Double 5" vinyl siding covers exactly 200 square feet (2 squares) and contains 20 to 24 panels depending on panel exposure and length (typically 12\'0" to 12\'6"). Vertical board-and-batten, vinyl shake, and foam-backed insulated siding are usually packaged in 1-square (100 sq ft) boxes because of their bulk.',
        },
        {
          q: 'How much vinyl siding do I need for a 2,000 sq ft house?',
          a: 'A typical 2,000 sq ft two-story US house has roughly 2,000 to 2,400 net square feet of exterior wall area after subtracting windows and doors. With a 10% to 12% waste allowance, plan on ordering 23 to 27 squares—which equals 12 to 14 full 200 sq ft cartons of horizontal vinyl siding.',
        },
        {
          q: 'What is the difference between 0.040", 0.044", and 0.046" vinyl siding thickness?',
          a: '0.040" is entry-level builder grade prone to waviness over uneven sheathing. 0.044" is the standard US residential grade with better wind resistance and color retention. 0.046" to 0.048" heavyweight siding uses reinforced rolled nail hems rated up to 160–200 mph wind loads and hides wall framing imperfections far better.',
        },
        {
          q: 'How much does vinyl siding cost per square in 2026 (DIY vs. installed)?',
          a: 'In 2026, DIY vinyl siding materials run $125 to $250 per square ($1.25–$2.50/sq ft) for standard to heavyweight non-insulated vinyl, plus 25%–35% for trim, starter strip, J-channel, corners, and housewrap. Professional turnkey installation—including tear-off, disposal, housewrap, and window capping—averages $550 to $950 per square ($5.50–$9.50/sq ft), or $820–$1,250/sq for insulated vinyl.',
        },
        {
          q: 'Why shouldn\'t vinyl siding nails be driven tight against the wall?',
          a: 'Vinyl expands and contracts significantly with temperature swings—up to 5/8 inch over a 12-foot panel. Per IRC R703.11 and Vinyl Siding Institute (VSI) guidelines, panels must hang loosely from the center of each nail slot with a 1/32" gap under the nail head and a 1/4"–3/8" gap inside corner posts and J-channels so the siding never warps or cracks.',
        },
      ],
    }),
  },

  'construction/hardie-plank-calculator': {
    pageTitle: 'Hardie Plank Siding Calculator (2026) — 12-ft Planks, Weight & ColorPlus Cost | AmericaCalculator',
    metaDescription:
      'Calculate exact 12-ft James Hardie HardiePlank boards (8.25", 7.25", 6.25" & 5.25" exposures), delivery weight, HardieTrim, nails & 2026 Primed vs ColorPlus cost.',
    metaKeywords:
      'hardie plank calculator, how many hardie plank boards do I need, 8.25 hardie plank square feet coverage, James Hardie ColorPlus cost 2026, HZ5 vs HZ10 siding',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/hardie-plank-calculator',
      name: 'Hardie Plank Fiber Cement Siding Calculator — Boards, Weight & 2026 Cost',
      description:
        'US James Hardie HardiePlank fiber cement siding calculator computing exact 12-foot plank counts with 1-1/4 inch headlap, delivery tonnage, HardieTrim, 6d corrosion-resistant nails, HZ5/HZ10 clearances, and 2026 Primed vs ColorPlus pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many square feet does one 12-foot HardiePlank board cover?',
          a: 'Because James Hardie requires a 1-1/4 inch overlap (headlap) on every course, an 8.25"x12\' plank (7" exposure) covers exactly 7.0 sq ft, a 7.25" plank (6" exposure) covers 6.0 sq ft, a 6.25" plank (5" exposure) covers 5.0 sq ft, and a 5.25" plank (4" exposure) covers 4.0 sq ft.',
        },
        {
          q: 'What is the most popular HardiePlank width and exposure?',
          a: '8.25-inch HardiePlank installed at a 7-inch exposure is by far the most popular residential choice in the US. It needs only 14.3 planks per square (100 sq ft), installs faster than narrower profiles, is widely stocked at Home Depot and Lowe\'s, and gives balanced proportions on both 1-story and 2-story homes.',
        },
        {
          q: 'Is James Hardie ColorPlus worth the extra cost over primed siding in 2026?',
          a: 'For most homeowners, yes. ColorPlus adds roughly $4.00 to $5.50 per plank ($0.55–$0.80/sq ft) upfront, but eliminates $2.00 to $3.50/sq ft in post-install field painting labor and includes a baked-on 15-year limited finish warranty against peeling, cracking, and chipping.',
        },
        {
          q: 'What is the difference between HardiePlank HZ5 and HZ10?',
          a: 'HZ5 is engineered for northern US freeze-thaw climates (zones 1–5) with enhanced moisture resistance and a drip edge to prevent ice expansion damage. HZ10 is formulated for hot, humid, hurricane, and high-UV southern and coastal US states (zones 6–10) to resist heat splitting and salt-air degradation.',
        },
        {
          q: 'How much does HardiePlank siding cost installed per square foot in 2026?',
          a: 'In 2026, professional HardiePlank installation averages $9.50 to $15.50 per square foot ($950–$1,550 per square) turnkey, including tear-off, weather barrier, flashing, HardieTrim, and ColorPlus planks. DIY material-only orders typically run $2.25 to $3.75 per square foot including trim and fasteners.',
        },
      ],
    }),
  },

  'construction/gutter-calculator': {
    pageTitle: 'Gutter Size & Downspout Calculator (2026) — 5" vs. 6" K-Style & SMACNA Cost | AmericaCalculator',
    metaDescription:
      'Size 5-inch vs 6-inch K-style and half-round gutters and 2x3 vs 3x4 downspouts using SMACNA roof pitch & rainfall formulas, plus slope drop, hangers & 2026 cost.',
    metaKeywords:
      'gutter size calculator, 5 inch vs 6 inch gutters, downspout size calculator, SMACNA gutter sizing formula, seamless gutter cost per linear foot 2026',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/gutter-calculator',
      name: 'Gutter Size & Downspout Calculator — SMACNA Runoff & 2026 Seamless Cost',
      description:
        'US residential rain gutter sizing and material takeoff calculator comparing 5-inch and 6-inch K-style and half-round gutters with SMACNA pitch and NOAA rainfall intensity loads, downspout counts, slope drop, hidden hangers, and 2026 seamless installed pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'When should I upgrade from 5-inch to 6-inch gutters?',
          a: 'Upgrade to 6-inch K-style gutters whenever a single roof drainage section exceeds 1,000–1,100 sq ft, the roof pitch is 8/12 or steeper, you have a fast-shedding metal or tile roof, a gutter run exceeds 40 feet, or you live in a heavy thunderstorm region (Southeast, Gulf Coast, or Southern Plains). 6-inch gutters hold nearly 50% more water for only $1–$2 extra per linear foot.',
        },
        {
          q: 'How many square feet of roof can one downspout drain?',
          a: 'Under standard US rainfall conditions, one 2"x3" downspout drains roughly 600 square feet of roof area, while one 3"x4" downspout drains up to 1,200 square feet—twice the volume with far fewer leaf clogs. Regardless of roof area, place at least one downspout for every 35 to 40 linear feet of gutter run.',
        },
        {
          q: 'How much should rain gutters slope toward the downspout?',
          a: 'Slope gutters 1/4 inch for every 10 feet of run (minimum 1/16 inch per foot, or 1/2 inch over 20 feet). For any gutter run longer than 40 feet, set the high point in the center of the eave and slope both halves downward toward downspouts at each end so the fascia drop never looks crooked.',
        },
        {
          q: 'How much do seamless gutters cost per linear foot in 2026?',
          a: 'In 2026, professionally installed seamless aluminum gutters (0.027" or heavy 0.032" coil) average $8 to $13 per linear foot for 5-inch K-style and $10 to $15 per linear foot for 6-inch K-style, including downspouts and hidden hangers. Galvanized steel runs $12–$19/LF, and 16-oz copper gutters average $28–$48+/LF installed.',
        },
        {
          q: 'How far apart should gutter hangers be spaced?',
          a: 'Install hidden screw-in aluminum gutter hangers every 24 inches on center in northern US snow and ice zones (every 18 inches in heavy mountain snow) and no wider than 32 inches on center in mild climates. Always drive hanger screws directly into the rafter tails behind the fascia board rather than just the fascia trim.',
        },
      ],
    }),
  },

  'construction/attic-ventilation-calculator': {
    pageTitle: 'Attic Ventilation Calculator (NFA / CFM) — 1/150 & 1/300 Formula | AmericaCalculator',
    metaDescription:
      'Calculate Net Free Ventilation Area (NFA/NFVA) with the IRC R806.2 1/150 & 1/300 formula, ridge & soffit vent sizing, California CBC, Florida FBC & whole-house fan CFM.',
    metaKeywords:
      'attic ventilation calculator, how to calculate attic ventilation, attic ventilation calculation formula, 1/150 attic ventilation calculator, net free ventilation area NFA, ridge vent soffit calculator, whole house fan attic ventilation',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/attic-ventilation-calculator',
      name: 'Attic Ventilation Calculator (NFA / NFVA & CFM) — IRC R806.2, CBC & FBC',
      description:
        'US residential attic ventilation calculator computing exact Net Free Ventilation Area (NFA/NFVA) under IRC R806.2 1/150 and 1/300 rules, balanced 50/50 soffit intake and ridge/box/turbine exhaust vents, California CBC, Florida FBC, vaulted ceilings, and whole-house fan CFM.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How do you calculate attic ventilation using the 1/150 and 1/300 rules?',
          a: 'Divide your horizontal attic floor square footage by 300 (if you have balanced high exhaust and low soffit intake) or by 150 (if unbalanced or lacking a ceiling vapor retarder in cold climates), then multiply by 144 to get square inches of Net Free Ventilation Area (NFA). Split that total 50/50 between low intake vents and high exhaust vents.',
        },
        {
          q: 'What is Net Free Ventilation Area (NFVA / NFA) and how is it measured?',
          a: 'Net Free Ventilation Area (NFA or NFVA) is the unobstructed open area of a vent after subtracting the airflow blockage caused by insect screens, louvers, and weather baffles. Always use the manufacturer\'s stamped NFA rating in square inches—not the gross physical opening size of the vent.',
        },
        {
          q: 'How many linear feet of ridge vent do I need for a 2,000 sq ft attic?',
          a: 'Under the balanced 1/300 code rule, a 2,000 sq ft attic needs 960 sq in of total NFA (480 sq in exhaust + 480 sq in intake). Using standard shingle-over ridge vent rated at 18 sq in NFA per linear foot, divide 480 by 18 to get 27 linear feet of ridge vent minimum, paired with at least 480 sq in of soffit intake.',
        },
        {
          q: 'How do California (CBC) and Florida (FBC) attic ventilation codes differ from IRC R806.2?',
          a: 'Both California (CBC) and Florida (FBC) adopt the same 1/150 default and 1/300 balanced exception as IRC R806.2, but add regional mandates: California WUI fire zones require ember-resistant 1/16"-1/8" mesh vents (Chapter 7A) and Title 24 compliance, while Florida High-Velocity Hurricane Zones require wind-driven-rain certified vents (Miami-Dade NOA / TAS 100A).',
        },
        {
          q: 'How do I calculate attic ventilation for a whole-house fan?',
          a: 'Whole-house fan manufacturers (such as QuietCool) require at least 1 square foot (144 sq in) of unobstructed attic exhaust NFA for every 750 CFM of fan airflow—and many installers size to 1 sq ft per 500 CFM for quieter operation. For a 3,000 CFM fan, provide at least 4.0 sq ft (576 sq in) of dedicated attic exhaust NFA.',
        },
        {
          q: 'Can I mix ridge vents with gable vents or a powered attic fan?',
          a: 'No. Never install two different types of exhaust vents (such as ridge vents plus gable vents or a powered attic fan) on the same open attic cavity. Higher-elevation exhaust vents will pull outside air sideways through gable louvers instead of drawing cool air up from the lower soffits, short-circuiting attic cooling.',
        },
        {
          q: 'How do you calculate attic ventilation for a vaulted or cathedral ceiling?',
          a: 'In a vented vaulted or cathedral ceiling, treat each individual rafter bay as an isolated attic space using the 1/300 balanced rule on that bay\'s horizontal footprint. Per IRC R806.3, you must install continuous soffit intake, continuous ridge exhaust, and a minimum 1-inch unobstructed air gap (rafter baffles) between the insulation and roof decking.',
        },
        {
          q: 'How many CFM do I need for a powered attic ventilation fan?',
          a: 'Per Home Ventilating Institute (HVI) guidelines, multiply your attic floor square footage by 0.7 to find required fan CFM (providing 10 air changes per hour). Add 20% extra CFM if your roof has a steep pitch (7/12 or greater) or dark shingles, and ensure you provide 1 sq ft of intake NFA for every 300 CFM of powered fan exhaust.',
        },
      ],
    }),
  },

  'construction/french-drain-calculator': {
    pageTitle: 'French Drain Gravel Calculator — #57 Stone Tons, Pipe, Fabric & 2026 Cost | AmericaCalculator',
    metaDescription:
      'Calculate #57 washed gravel for a French drain in cubic yards & tons (minus 4"/6" pipe displacement), geotextile fabric wrap, 1% slope drop, driveway loads & 2026 cost.',
    metaKeywords:
      'french drain gravel calculator, best gravel for french drain, calculate gravel for french drain, french drain gravel size, pea gravel for french drain, french drain in gravel driveway, #57 washed stone tons',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/french-drain-calculator',
      name: 'French Drain Gravel & Pipe Calculator — #57 Stone Tons, Displacement & Cost',
      description:
        'US French drain gravel and drainage takeoff calculator computing exact #57 washed angular stone in cubic yards, short tons, and 50 lb bags after subtracting 4-inch or 6-inch perforated pipe displacement, plus non-woven fabric wrap, 1% slope drop, and 2026 DIY vs installed pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'What is the best gravel size for a French drain?',
          a: 'The best gravel size for a French drain is #57 washed angular crushed stone, measuring 3/4 inch to 1 inch in diameter. It is clean (no fine dust), locks together under weight, and leaves roughly 40% open void space so water flows rapidly to the perforated pipe.',
        },
        {
          q: 'Can you use pea gravel for a French drain?',
          a: 'You can use washed pea gravel (3/8") in small decorative swales, but drainage contractors generally advise against it for buried French drains. Rounded pea gravel shifts like marbles under foot or vehicle loads, packs tighter with less void space (~30%), and small pebbles can wedge into slotted corrugated pipe openings.',
        },
        {
          q: 'How do I calculate how much gravel I need for a French drain?',
          a: 'Multiply trench length (ft) x trench width (ft) x gravel depth (ft) to get gross cubic feet, subtract the perforated pipe volume (0.087 cu ft per linear foot for 4" pipe), add 10% for over-digging, and divide by 27 for cubic yards. Multiply cubic yards by 1.35 to convert #57 washed stone into US short tons.',
        },
        {
          q: 'How much gravel do I need for a 50-foot or 100-foot French drain?',
          a: 'For a standard 12-inch wide trench with 16 inches of gravel depth around a 4-inch pipe (plus 10% allowance), a 50-foot French drain requires roughly 2.61 cubic yards (3.52 tons) of #57 washed stone, and a 100-foot French drain requires 5.22 cubic yards (7.05 tons).',
        },
        {
          q: 'How do you build a French drain in a gravel driveway so cars don\'t crush the pipe?',
          a: 'Never use thin single-wall corrugated pipe under vehicle traffic. Use rigid 4" or 6" Schedule 40 perforated PVC (or heavy dual-wall HDPE), surround it with angular #57 washed crushed stone inside 6 oz non-woven geotextile fabric, and maintain at least 12 inches of cover above the top of the pipe.',
        },
        {
          q: 'Should I use 4-inch corrugated pipe or rigid Schedule 40 perforated PVC?',
          a: 'Rigid 4-inch perforated PVC (ASTM D2729 or Schedule 40) costs roughly $1.50 to $3.00/LF versus $0.60–$1.20/LF for corrugated tubing, but lasts 50+ years, maintains an exact 1% grade without sagging, never traps silt in interior ribs, and can be snaked or jet-cleaned if roots ever intrude.',
        },
        {
          q: 'What slope does a French drain need to drain properly?',
          a: 'A French drain needs a minimum continuous downhill slope of 1%—which equals 1/8 inch of drop per linear foot (1.25 inches per 10 feet, or 6.25 inches over 50 feet). A 1% to 2% slope moves groundwater steadily without flowing so fast that silt outruns the water.',
        },
        {
          q: 'How much does a French drain cost per linear foot in 2026 (DIY vs. installed)?',
          a: 'In 2026, DIY French drain materials (#57 washed gravel at $35–$75/ton delivered, 4" perforated PVC, and non-woven fabric) cost roughly $8 to $15 per linear foot (plus $200–$350/day if renting a walk-behind trencher). Hiring a licensed drainage contractor averages $25 to $55 per linear foot for exterior yard drains.',
        },
      ],
    }),
  },

  'construction/drywall-calculator': {
    pageTitle: 'Drywall Calculator (2026) — 4x8 & 4x12 Sheets, Mud, Tape & Cost | AmericaCalculator',
    metaDescription:
      'Calculate drywall sheets (4x8, 4x10 & 4x12 in 1/2" or 5/8" Type X), 4.5-gal joint compound buckets (Level 2-5), paper tape, screws & 2026 installed cost.',
    metaKeywords:
      'drywall calculator, drywall sheet calculator, drywall mud and tape calculator, how many sheets of drywall do I need, 4x8 drywall cost 2026, 5/8 Type X drywall calculator',
    pageUpdated: '2026-12-07',
    schemaData: buildSchemaGraph({
      url: 'https://americacalculator.com/construction/drywall-calculator',
      name: 'Drywall Sheet, Mud & Tape Calculator — 4x8/4x12 Takeoff & 2026 Cost',
      description:
        'US residential drywall material and cost estimator calculating exact 4x8, 4x10, and 4x12 gypsum board sheets (1/2" UltraLight, 5/8" Type X fire-rated, moisture-resistant), 4.5-gallon joint compound pails by GA-214 finish level, tape rolls, screws, and 2026 installed pricing.',
      categoryLabel: 'Construction Calculators',
      categoryUrl: 'https://americacalculator.com/construction/',
      faqs: [
        {
          q: 'How many 4x8 sheets of drywall do I need for a 12x12 room?',
          a: 'A standard 12x12 room with an 8-foot ceiling has 384 sq ft of walls plus 144 sq ft of ceiling (528 sq ft gross). After subtracting a door and two windows (~54 sq ft) and adding 10% waste, you need 17 sheets of 4x8 drywall for walls and ceiling, or 12 sheets for walls only.',
        },
        {
          q: 'Should I buy 4x8, 4x10, or 4x12 drywall sheets?',
          a: 'Choose 4x8 sheets for DIY jobs, basements with tight stair turns, or solo installation—a 1/2" UltraLight 4x8 weighs roughly 42–51 lbs. Choose 4x12 sheets for large open rooms and professional crews because they eliminate 33% of vertical butt joints and cut mudding and sanding time dramatically.',
        },
        {
          q: 'How many buckets of joint compound (mud) do I need per 1,000 sq ft?',
          a: 'One 4.5-gallon bucket of pre-mixed joint compound covers roughly 450 square feet at a standard Level 4 paint-ready finish—meaning you need 2 to 3 buckets per 1,000 sq ft of drywall (or 4 buckets if applying a Level 5 full skim coat). Use all-purpose green-lid mud for embedding paper tape and lightweight blue-lid Plus 3 for top coats.',
        },
        {
          q: 'When is 5/8-inch Type X fire-rated drywall required by US building code?',
          a: 'Under IRC R302.6, 5/8-inch Type X fire-rated gypsum board is required on attached garage ceilings beneath habitable rooms, shared townhome/duplex fire walls, utility/boiler rooms in multi-family buildings, and residential ceilings framed at 24 inches on center to prevent insulation sag.',
        },
        {
          q: 'How many drywall screws do I need per sheet?',
          a: 'Plan on 32 to 36 screws per 4x8 sheet (about 1 screw per square foot) when framing is spaced 16 inches on center—which works out to roughly 1 pound of 1-1/4" coarse drywall screws for every 8 to 9 sheets (300 sq ft).',
        },
        {
          q: 'How much does drywall cost hung and finished (Level 4) in 2026?',
          a: 'In 2026, hiring a professional US drywall crew to supply, hang, tape, mud, and sand to a paint-ready Level 4 finish averages $2.00 to $3.50 per square foot of wall and ceiling surface area ($65 to $110 per 4x8 sheet installed). DIY materials alone average $0.55 to $0.75 per square foot.',
        },
      ],
    }),
  },
};

export function getCalculatorSpec(item: {
  slug: string;
  name: string;
  keyword: string;
  cluster: string;
  engine: string;
}): CalcSpec {
  const { name, keyword, engine } = item;

  // Domain-tailored calculation engines for every scheduled calculator across Days 2-30
  if (engine === 'sonotube') {
    return {
      h1: `${name} — Pier & Cylinder Volume (US Imperial)`,
      lead: `Estimate exact cubic feet, cubic yards, and 60 lb or 80 lb concrete bags for round Sonotube forms, deck piers, and fence post footings. Uses standard US ASTM C387 bag yields and a 10% contractor overage option.`,
      formulaBlock: `Radius (ft)       = (Diameter in inches ÷ 2) ÷ 12\nVolume / Tube     = π × Radius² × Depth (ft)\nTotal Cu Ft       = Volume / Tube × Column Count × (1 + Waste% ÷ 100)\nCubic Yards       = Total Cu Ft ÷ 27\n80 lb Bags        = ceil(Total Cu Ft ÷ 0.60)  |  60 lb Bags = ceil(Total Cu Ft ÷ 0.45)`,
      assumptions: [
        'Standard US cardboard concrete tube forms come in 8", 10", 12", 14", 16", and 18" inside diameters.',
        'Set deck footings below local frost depth (typically 36"–48" in Northern US states, 18"–24" in Southern states).',
        'Add 10% waste to cover flared bell bottoms, uneven auger holes, and mixer loss.',
      ],
      inputs: [
        { id: 'dia', label: 'Tube Diameter (inches)', defaultVal: 12, min: 4, max: 48, step: 2, hint: 'Common sizes: 8", 10", 12", 16"' },
        { id: 'depth', label: 'Column Depth (feet)', defaultVal: 3.5, min: 0.5, max: 20, step: 0.5, hint: '3.5 ft = 42 inches frost depth' },
        { id: 'qty', label: 'Number of Columns / Piers', defaultVal: 8, min: 1, max: 200, step: 1 },
        { id: 'waste', label: 'Waste Allowance (%)', defaultVal: 10, min: 0, max: 25, step: 5 },
      ],
      primaryLabel: '80 lb Concrete Bags Needed',
      metrics: [
        { id: 'bags60', label: '60 lb Bags Needed' },
        { id: 'cuyd', label: 'Total Cubic Yards' },
        { id: 'cuft', label: 'Total Cubic Feet' },
        { id: 'cost', label: 'Est. 80 lb Bag Cost ($6.47/ea)' },
      ],
      jsBody: `
        var r = (v.dia / 2) / 12;
        var cuft = Math.PI * r * r * v.depth * v.qty * (1 + v.waste / 100);
        var cuyd = cuft / 27;
        var b80 = Math.ceil(cuft / 0.60);
        var b60 = Math.ceil(cuft / 0.45);
        return {
          primary: b80.toLocaleString('en-US') + ' Bags (80 lb)',
          primarySub: 'For ' + v.qty + ' piers (' + v.dia + '" dia × ' + v.depth + ' ft) incl. ' + v.waste + '% waste',
          metrics: {
            bags60: b60.toLocaleString('en-US') + ' bags',
            cuyd: cuyd.toFixed(2) + ' cu yd',
            cuft: cuft.toFixed(2) + ' cu ft',
            cost: '$' + Math.round(b80 * 6.47).toLocaleString('en-US')
          }
        };
      `,
      tableTitle: 'Sonotube Concrete Bags per Single 4-Foot Pier (US Reference)',
      tableHeaders: ['Tube Diameter', 'Area (sq ft)', 'Vol per 4 ft Pier (cu ft)', '60 lb Bags / Pier', '80 lb Bags / Pier', '8 Piers (80 lb +10%)'],
      tableRows: [
        ['6 in', '0.20', '0.79 cu ft', '2 bags', '2 bags', '12 bags'],
        ['8 in', '0.35', '1.40 cu ft', '4 bags', '3 bags', '21 bags'],
        ['10 in', '0.55', '2.18 cu ft', '5 bags', '4 bags', '32 bags'],
        ['12 in', '0.79', '3.14 cu ft', '7 bags', '6 bags', '47 bags'],
        ['14 in', '1.07', '4.28 cu ft', '10 bags', '8 bags', '63 bags'],
        ['16 in', '1.40', '5.59 cu ft', '13 bags', '10 bags', '82 bags'],
        ['18 in', '1.77', '7.07 cu ft', '16 bags', '12 bags', '104 bags'],
        ['24 in', '3.14', '12.57 cu ft', '28 bags', '21 bags', '185 bags'],
      ],
      examples: [
        {
          title: 'Example 1: 8 Deck Piers (12" Sonotubes × 3.5 ft Deep)',
          intro: 'Standard residential deck footing pour with 10% overage.',
          steps: [
            'Radius = 6 in = 0.50 ft; Area = 3.1416 × 0.25 = 0.785 sq ft',
            'Volume per pier = 0.785 × 3.5 ft = 2.75 cu ft; 8 piers = 22.0 cu ft',
            'With 10% waste = 24.2 cu ft (0.90 cu yd) → 41 bags of 80 lb concrete (~$265)',
          ],
        },
        {
          title: 'Example 2: 12 Pole Barn / Porch Piers (16" Tubes × 4 ft Deep)',
          intro: 'Heavier structural load requiring 16-inch cylinders.',
          steps: [
            'Radius = 8 in = 0.667 ft; Volume per pier = 5.59 cu ft',
            '12 piers × 5.59 × 1.10 waste = 73.7 cu ft (2.73 cu yd)',
            'At 2.73 cu yd (123 eighty-pound bags), ordering a ready-mix truck beats bagging.',
          ],
        },
      ],
      faqs: [
        { q: 'How many 80 lb bags of concrete fill a 12-inch by 4-foot Sonotube?', a: 'A single 12-inch × 4-foot Sonotube holds 3.14 cubic feet, requiring 6 bags of 80 lb concrete (or 7 bags of 60 lb concrete) before waste.' },
        { q: 'How many 60 lb bags fit in an 8-inch by 4-foot Sonotube?', a: 'An 8-inch × 4-foot tube holds 1.40 cubic feet, which takes 4 bags of 60 lb concrete (0.45 cu ft each).' },
        { q: 'Should I pour a wider bell footing at the bottom of a Sonotube?', a: 'Most US building departments require a 16"–20" footing pad or plastic bell base (e.g., Bigfoot) beneath 10"–12" Sonotubes to distribute deck tributary loads.' },
        { q: 'Do you leave Sonotubes in the ground after concrete cures?', a: 'Yes, below-grade cardboard forms stay buried, while the exposed upper 6–12 inches above grade are peeled off after 24–48 hours for a clean finish.' },
        { q: 'How much rebar goes inside a residential Sonotube pier?', a: 'Typical IRC residential piers use two to three vertical #4 rebar sticks tied with #3 hoops, stopping 3 inches short of the soil bottom and top surface.' },
      ],
    };
  }

  if (engine === 'gravel' || engine === 'topsoil' || engine === 'mulch' || engine === 'excavation') {
    const isMulch = engine === 'mulch';
    const isTopsoil = engine === 'topsoil';
    const isExcav = engine === 'excavation';
    const density = isMulch ? 800 : isTopsoil ? 2200 : isExcav ? 2700 : 2800;
    const priceYd = isMulch ? 42 : isTopsoil ? 48 : isExcav ? 35 : 58;
    const unitName = isMulch ? 'Mulch' : isTopsoil ? 'Topsoil' : isExcav ? 'Loose Spoil Dirt' : 'Crushed Gravel';
    return {
      h1: `${name} — Cubic Yards & Short Tons (US Imperial)`,
      lead: `Estimate exact cubic yards, US short tons, dump truck loads, and bulk material cost for ${unitName.toLowerCase()} projects using real US aggregate and soil density constants.`,
      formulaBlock: `Volume (cu ft)    = Length (ft) × Width (ft) × (Depth in inches ÷ 12)\nCubic Yards       = (Volume ÷ 27) × (1 + Compaction/Swell% ÷ 100)\nShort Tons (US)   = (Cubic Yards × ${density} lbs/yd³) ÷ 2,000\n10-Ton Truck Loads= ceil(Short Tons ÷ 10)`,
      assumptions: [
        `Default bulk weight is ${density.toLocaleString('en-US')} lbs per cubic yard (${(density / 2000).toFixed(2)} US short tons/yd³).`,
        'Crushed stone (#57, ABC road base) compacts 10%–15% under a plate compactor; order extra depth accordingly.',
        'Standard US single-axle dump trucks haul ~5–7 tons; tandem-axle dump trucks haul ~12–15 short tons.',
      ],
      inputs: [
        { id: 'len', label: 'Area Length (feet)', defaultVal: 40, min: 1, max: 2000, step: 1 },
        { id: 'wid', label: 'Area Width (feet)', defaultVal: 12, min: 1, max: 2000, step: 1 },
        { id: 'depth', label: 'Depth / Thickness (inches)', defaultVal: isMulch ? 3 : 4, min: 1, max: 120, step: 0.5 },
        { id: 'factor', label: isExcav ? 'Soil Swell Factor (%)' : 'Compaction / Waste (%)', defaultVal: isExcav ? 20 : 10, min: 0, max: 40, step: 5 },
      ],
      primaryLabel: `${unitName} Cubic Yards Needed`,
      metrics: [
        { id: 'tons', label: 'Weight (US Short Tons)' },
        { id: 'bags', label: isMulch ? '2 Cu Ft Bags Equivalent' : '10-Ton Dump Loads' },
        { id: 'sqft', label: 'Total Coverage Area' },
        { id: 'cost', label: `Est. Bulk Cost ($${priceYd}/yd³)` },
      ],
      jsBody: `
        var sqft = v.len * v.wid;
        var cuft = sqft * (v.depth / 12) * (1 + v.factor / 100);
        var yds = cuft / 27;
        var tons = (yds * ${density}) / 2000;
        var bagsOrLoads = ${isMulch ? 'Math.ceil(cuft / 2) + " bags (2 cu ft)"' : 'Math.max(1, Math.ceil(tons / 10)) + " load(s)"'};
        return {
          primary: yds.toFixed(2) + ' cu yd',
          primarySub: tons.toFixed(2) + ' US short tons (incl. ' + v.factor + '% allowance)',
          metrics: {
            tons: tons.toFixed(2) + ' tons',
            bags: bagsOrLoads,
            sqft: Math.round(sqft).toLocaleString('en-US') + ' sq ft',
            cost: '$' + Math.round(yds * ${priceYd}).toLocaleString('en-US')
          }
        };
      `,
      tableTitle: `Common US ${unitName} Project Volumes (Cubic Yards & Short Tons)`,
      tableHeaders: ['Area (sq ft)', 'Depth', 'Cubic Yards (Exact)', 'With 10% Allowance', 'Short Tons (US)', 'Est. Bulk Cost'],
      tableRows: [100, 200, 300, 500, 750, 1000, 1500, 2000].map((sq) => {
        const d = isMulch ? 3 : 4;
        const yd = (sq * (d / 12)) / 27;
        const yd10 = yd * 1.1;
        const t = (yd10 * density) / 2000;
        return [
          `${sq.toLocaleString('en-US')} sq ft`,
          `${d} in`,
          `${yd.toFixed(2)} yd³`,
          `${yd10.toFixed(2)} yd³`,
          `${t.toFixed(2)} tons`,
          `$${Math.round(yd10 * priceYd).toLocaleString('en-US')}`,
        ];
      }),
      examples: [
        {
          title: `Example 1: 12×40 ft Residential Driveway / Bed (${isMulch ? '3"' : '4"'} Deep)`,
          intro: `Standard 480 sq ft residential project with 10% compaction/waste allowance.`,
          steps: [
            `Area = 12 ft × 40 ft = 480 sq ft; Depth = ${isMulch ? '3' : '4'} in (${(isMulch ? 3 / 12 : 4 / 12).toFixed(2)} ft)`,
            `Raw Volume = ${(480 * (isMulch ? 3 : 4) / 12 / 27).toFixed(2)} cu yd; +10% = ${(480 * (isMulch ? 3 : 4) / 12 / 27 * 1.1).toFixed(2)} cu yd`,
            `Total Weight ≈ ${((480 * (isMulch ? 3 : 4) / 12 / 27 * 1.1 * density) / 2000).toFixed(2)} short tons`,
          ],
        },
        {
          title: `Example 2: 2,000 sq ft Commercial Pad / Yard (${isMulch ? '3"' : '6"'} Deep)`,
          intro: `Larger site requiring tandem dump truck scheduling.`,
          steps: [
            `Raw Volume = ${(2000 * (isMulch ? 3 : 6) / 12 / 27).toFixed(2)} cu yd`,
            `With 10% allowance = ${(2000 * (isMulch ? 3 : 6) / 12 / 27 * 1.1).toFixed(2)} cu yd`,
            `Weight ≈ ${((2000 * (isMulch ? 3 : 6) / 12 / 27 * 1.1 * density) / 2000).toFixed(1)} US short tons`,
          ],
        },
      ],
      faqs: [
        { q: `How much does a cubic yard of ${unitName.toLowerCase()} weigh?`, a: `Typical ${unitName.toLowerCase()} weighs roughly ${density.toLocaleString('en-US')} lbs (${(density / 2000).toFixed(2)} US short tons) per cubic yard, varying slightly with moisture and gradation.` },
        { q: `How many square feet does 1 cubic yard cover at 4 inches deep?`, a: `One cubic yard (27 cu ft) covers 81 square feet at 4 inches deep, 108 square feet at 3 inches deep, or 162 square feet at 2 inches deep.` },
        { q: `Should I buy ${unitName.toLowerCase()} by the bag or in bulk?`, a: `Above 2 to 3 cubic yards, bulk delivery from a local landscape supply or quarry is usually 40%–60% cheaper than retail bags.` },
        { q: `Why should I add a compaction or swell allowance?`, a: `Loose gravel and soil settle 10%–15% once watered or plate-compacted, whereas excavated bank dirt swells 15%–25% when dug into dump trucks.` },
        { q: `How much fits in a standard pickup truck bed?`, a: `A half-ton US pickup safely carries roughly 0.5 to 0.75 cubic yards of stone/soil (1,500–2,000 lb payload limit) or up to 2 cubic yards of dry hardwood mulch.` },
      ],
    };
  }

  if (engine === 'loan_amort' || engine === 'hard_money' || engine === 'sba_504' || engine === 'sba_guaranty' || engine === 'cd_interest' || engine === 'mca') {
    const isCd = engine === 'cd_interest';
    const isMca = engine === 'mca';
    const isSba504 = engine === 'sba_504';
    const isHardMoney = engine === 'hard_money';
    if (isCd) {
      return {
        h1: `${name} — APY & After-Tax Yield (2026 USD)`,
        lead: `Calculate exact US Certificate of Deposit (CD) maturity value, compound interest earned, APY, and after-tax net return across monthly, daily, or quarterly compounding.`,
        formulaBlock: `Maturity Value A  = P × (1 + r ÷ n)^(n × t)\nEffective APY     = (1 + r ÷ n)^n − 1\nAfter-Tax Profit  = (A − P) × (1 − Marginal Tax Rate)`,
        assumptions: [
          'US bank CD interest is taxed as ordinary income (reported on Form 1099-INT) in the year credited.',
          'Early withdrawal penalties typically equal 3–12 months of simple interest depending on CD term.',
          'FDIC and NCUA deposit insurance covers up to $250,000 per depositor, per insured bank, per ownership category.',
        ],
        inputs: [
          { id: 'principal', label: 'Initial CD Deposit ($)', defaultVal: 25000, min: 500, max: 5000000, step: 500 },
          { id: 'apr', label: 'Annual Interest Rate — APR (%)', defaultVal: 4.35, min: 0.1, max: 12, step: 0.05 },
          { id: 'months', label: 'CD Term (Months)', defaultVal: 12, min: 1, max: 120, step: 1 },
          { id: 'tax', label: 'Combined Tax Bracket (%)', defaultVal: 24, min: 0, max: 50, step: 1 },
        ],
        primaryLabel: 'CD Value at Maturity',
        metrics: [
          { id: 'interest', label: 'Total Gross Interest' },
          { id: 'apy', label: 'Effective APY (Daily Comp.)' },
          { id: 'aftertax', label: 'After-Tax Net Interest' },
          { id: 'afterval', label: 'After-Tax Ending Balance' },
        ],
        jsBody: `
          var t = v.months / 12;
          var r = v.apr / 100;
          var n = 365;
          var amt = v.principal * Math.pow(1 + r / n, n * t);
          var interest = amt - v.principal;
          var apy = (Math.pow(1 + r / n, n) - 1) * 100;
          var netInt = interest * (1 - v.tax / 100);
          return {
            primary: '$' + Math.round(amt).toLocaleString('en-US'),
            primarySub: 'Earned $' + interest.toFixed(2) + ' gross over ' + v.months + ' months',
            metrics: {
              interest: '$' + interest.toFixed(2),
              apy: apy.toFixed(2) + '%',
              aftertax: '$' + netInt.toFixed(2),
              afterval: '$' + Math.round(v.principal + netInt).toLocaleString('en-US')
            }
          };
        `,
        tableTitle: '2026 US CD Maturity Reference Table (4.35% APR, Daily Compounding)',
        tableHeaders: ['Deposit Amount', '6-Month Interest', '12-Month Interest', '24-Month Interest', '36-Month Interest', '60-Month Interest'],
        tableRows: [5000, 10000, 25000, 50000, 75000, 100000, 150000, 250000].map((p) => {
          const calc = (m: number) => '$' + Math.round(p * (Math.pow(1 + 0.0435 / 365, 365 * (m / 12)) - 1)).toLocaleString('en-US');
          return [`$${p.toLocaleString('en-US')}`, calc(6), calc(12), calc(24), calc(36), calc(60)];
        }),
        examples: [
          { title: 'Example 1: $25,000 12-Month CD at 4.35% APR', intro: 'Daily compounding for a saver in the 24% combined federal/state bracket.', steps: ['APY = (1 + 0.0435/365)^365 − 1 = 4.45%', 'Gross interest = $1,111.50; Ending balance = $26,111.50', 'After 24% tax ($266.76), net interest = $844.74'] },
          { title: 'Example 2: $100,000 36-Month CD Ladder Anchor at 4.10% APR', intro: 'Locking in multi-year yield with full FDIC coverage.', steps: ['3-Year compound growth = $100,000 × 1.1309 = $113,088', 'Total gross interest = $13,088 (~$4,363/yr avg)', 'Compare against US Treasury bills if your state levies high income tax (Treasuries are state-tax exempt).'] },
        ],
        faqs: [
          { q: 'What is the difference between CD APR and APY?', a: 'APR is the nominal annual interest rate without compounding, while APY includes the effect of daily or monthly compounding over one year.' },
          { q: 'Are CD earnings taxed every year or only at maturity?', a: 'For multi-year CDs, banks issue Form 1099-INT annually for interest credited each calendar year, even if you cannot withdraw it without penalty until maturity.' },
          { q: 'Are CDs safer than high-yield savings accounts?', a: 'Both carry identical $250,000 FDIC/NCUA insurance; CDs lock in your rate for the full term while HYSA rates can drop anytime the Federal Reserve cuts rates.' },
          { q: 'What is a typical CD early withdrawal penalty?', a: 'Most US banks charge 90 days of interest on CDs under 1 year and 180 to 365 days of interest on 2- to 5-year CDs.' },
          { q: 'When are US Treasury bills better than a bank CD?', a: 'In high-tax states like California, New York, or New Jersey, T-bills are exempt from state and local income tax, often boosting after-tax yield above a comparable CD.' },
        ],
      };
    }

    if (isMca) {
      return {
        h1: `${name} (2026 Factor Rate to APR)`,
        lead: `Convert a Merchant Cash Advance (MCA) factor rate and holdback term into total payback cost, daily/weekly payment, and true annualized APR so business owners can compare against SBA or bank loans.`,
        formulaBlock: `Total Payback ($) = Advance Amount × Factor Rate\nTotal Cost ($)    = Total Payback − Advance Amount + Origination Fee\nDaily Payment ($) = Total Payback ÷ Business Days in Term (21/month)\nEffective APR     ≈ ((Total Cost ÷ Advance Amount) ÷ (Term Months ÷ 12)) × 1.85`,
        assumptions: [
          'MCA factor rates (typically 1.15 to 1.48) are NOT interest rates; they apply to the entire principal regardless of rapid daily amortization.',
          'Because principal is repaid every business day, the true effective APR is roughly 1.8×–2.0× the simple annualized fee rate.',
          'Most MCAs offer little or no prepayment interest savings unless an explicit early-payoff addendum is negotiated.',
        ],
        inputs: [
          { id: 'adv', label: 'Advance Amount ($)', defaultVal: 50000, min: 5000, max: 1000000, step: 1000 },
          { id: 'factor', label: 'MCA Factor Rate (e.g., 1.32)', defaultVal: 1.32, min: 1.05, max: 1.75, step: 0.01 },
          { id: 'months', label: 'Repayment Term (Months)', defaultVal: 9, min: 2, max: 24, step: 1 },
          { id: 'fee', label: 'Origination / Admin Fee ($)', defaultVal: 1500, min: 0, max: 25000, step: 100 },
        ],
        primaryLabel: 'Estimated Effective Annual APR',
        metrics: [
          { id: 'payback', label: 'Total Payback Amount' },
          { id: 'cost', label: 'Total Financing Cost' },
          { id: 'daily', label: 'Est. Business-Day Debit' },
          { id: 'weekly', label: 'Est. Weekly Debit' },
        ],
        jsBody: `
          var payback = v.adv * v.factor;
          var cost = (payback - v.adv) + v.fee;
          var bizDays = v.months * 21;
          var daily = payback / bizDays;
          var weekly = daily * 5;
          var simpleAnn = (cost / v.adv) / (v.months / 12);
          var effApr = simpleAnn * 1.88 * 100;
          return {
            primary: effApr.toFixed(1) + '% APR',
            primarySub: 'Factor ' + v.factor.toFixed(2) + ' over ' + v.months + ' months costs $' + Math.round(cost).toLocaleString('en-US'),
            metrics: {
              payback: '$' + Math.round(payback).toLocaleString('en-US'),
              cost: '$' + Math.round(cost).toLocaleString('en-US'),
              daily: '$' + daily.toFixed(2) + ' / day',
              weekly: '$' + weekly.toFixed(2) + ' / wk'
            }
          };
        `,
        tableTitle: 'MCA Factor Rate to True Effective APR Conversion Table ($50,000 Advance)',
        tableHeaders: ['Factor Rate', 'Term', 'Total Payback', 'Financing Cost', 'Est. Daily Debit', 'Approx. Effective APR'],
        tableRows: [
          ['1.15', '6 Months', '$57,500', '$7,500', '$456/day', '~56% APR'],
          ['1.20', '6 Months', '$60,000', '$10,000', '$476/day', '~75% APR'],
          ['1.25', '9 Months', '$62,500', '$12,500', '$331/day', '~63% APR'],
          ['1.30', '9 Months', '$65,000', '$15,000', '$344/day', '~75% APR'],
          ['1.35', '9 Months', '$67,500', '$17,500', '$357/day', '~88% APR'],
          ['1.35', '12 Months', '$67,500', '$17,500', '$268/day', '~66% APR'],
          ['1.40', '12 Months', '$70,000', '$20,000', '$278/day', '~75% APR'],
          ['1.45', '12 Months', '$72,500', '$22,500', '$288/day', '~85% APR'],
        ],
        examples: [
          { title: 'Example 1: $50,000 Restaurant MCA at 1.32 Factor (9 Months)', intro: 'With $1,500 origination fee deducted from funding.', steps: ['Total payback = $50,000 × 1.32 = $66,000; Total cost = $17,500', 'Daily ACH debit across ~189 business days = $349.21/day', 'Effective annualized APR ≈ 87.7% — compare against an SBA 7(a) loan (~10.5%–13% APR).'] },
          { title: 'Example 2: $100,000 Seasonal Inventory MCA at 1.22 Factor (6 Months)', intro: 'Short-term bridge paid off over 126 business days.', steps: ['Total payback = $122,000 ($22,000 fee cost)', 'Daily ACH debit ≈ $968/business day (~$4,841/wk)', 'Only viable if gross profit margin on inventory exceeds 35%–45%.'] },
        ],
        faqs: [
          { q: 'Why is an MCA APR so much higher than the factor rate?', a: 'A 1.30 factor rate looks like 30%, but because you repay principal every business day over 6 to 12 months, your average outstanding balance is roughly half the advance—nearly doubling the true APR.' },
          { q: 'Are Merchant Cash Advances regulated like bank loans?', a: 'MCAs are structured as purchases of future receivables rather than traditional loans, though states like California and New York now require commercial APR disclosures.' },
          { q: 'Do I save money by paying off an MCA early?', a: 'Usually not—most MCA agreements require the full factor payback regardless of early payoff unless a written early-payoff discount schedule is included.' },
          { q: 'What is MCA stacking and why is it dangerous?', a: 'Stacking means taking a second or third MCA while still repaying the first, creating multiple daily ACH debits that frequently trigger cash-flow insolvency.' },
          { q: 'What are cheaper alternatives to an MCA in 2026?', a: 'SBA 7(a) working capital loans, bank lines of credit, equipment financing, and invoice factoring typically cost 9% to 24% APR instead of 55% to 120% APR.' },
        ],
      };
    }

    // Standard US Loan / SBA 504 / Hard Money / Specialty Loan Amortization
    const defaultAmt = isSba504 ? 1000000 : isHardMoney ? 250000 : 120000;
    const defaultDown = isSba504 ? 10 : isHardMoney ? 20 : 15;
    const defaultApr = isSba504 ? 6.75 : isHardMoney ? 11.5 : 8.25;
    const defaultYrs = isHardMoney ? 1 : isSba504 ? 20 : 15;
    return {
      h1: `${name} (2026 US Payment & Interest Estimator)`,
      lead: `Estimate monthly payments, total interest cost, down payment cash required, and full payoff schedule in USD for ${keyword} scenarios under 2026 US lending guidelines.`,
      formulaBlock: `Loan Principal P  = Purchase Price × (1 − Down Payment% ÷ 100)\nMonthly Rate r    = (APR ÷ 100) ÷ 12   |   Months n = Years × 12\nMonthly Payment M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1]\nTotal Interest    = (M × n) − P`,
      assumptions: [
        'Rates vary by credit score (FICO), loan-to-value (LTV), collateral age, and lender origination fees.',
        isSba504
          ? 'SBA 504 financing uses a 50% first-lien bank loan, 40% CDC debenture (up to 25 years), and 10% borrower equity.'
          : isHardMoney
          ? 'Hard money rehab loans are typically 6–18 month interest-only notes charging 2–3 origination points upfront.'
          : 'Excludes property taxes, hazard insurance, slip/storage fees, or dealer doc fees unless budgeted separately.',
        'Prepaying even 1 extra monthly principal payment per year can cut 2–3 years off long-term amortization.',
      ],
      inputs: [
        { id: 'price', label: 'Asset / Project Price ($)', defaultVal: defaultAmt, min: 5000, max: 25000000, step: 1000 },
        { id: 'down', label: 'Down Payment (%)', defaultVal: defaultDown, min: 0, max: 80, step: 1 },
        { id: 'apr', label: 'Interest Rate — APR (%)', defaultVal: defaultApr, min: 1, max: 25, step: 0.125 },
        { id: 'years', label: 'Loan Term (Years)', defaultVal: defaultYrs, min: 1, max: 30, step: 1 },
      ],
      primaryLabel: isHardMoney ? 'Monthly Interest-Only Payment' : 'Estimated Monthly Payment (P&I)',
      metrics: [
        { id: 'principal', label: 'Financed Loan Amount' },
        { id: 'downcash', label: 'Down Payment Cash' },
        { id: 'interest', label: 'Total Interest Paid' },
        { id: 'total', label: 'Total Loan Payments' },
      ],
      jsBody: `
        var downCash = v.price * (v.down / 100);
        var P = Math.max(0, v.price - downCash);
        var r = (v.apr / 100) / 12;
        var n = Math.max(1, Math.round(v.years * 12));
        var M = ${isHardMoney ? 'P * r' : 'r > 0 ? P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n'};
        var totalPay = ${isHardMoney ? '(M * n) + P' : 'M * n'};
        var totalInt = Math.max(0, totalPay - P);
        return {
          primary: '$' + M.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' / mo',
          primarySub: 'On $' + Math.round(P).toLocaleString('en-US') + ' financed at ' + v.apr.toFixed(2) + '% for ' + v.years + ' yrs',
          metrics: {
            principal: '$' + Math.round(P).toLocaleString('en-US'),
            downcash: '$' + Math.round(downCash).toLocaleString('en-US'),
            interest: '$' + Math.round(totalInt).toLocaleString('en-US'),
            total: '$' + Math.round(totalPay).toLocaleString('en-US')
          }
        };
      `,
      tableTitle: `2026 ${name} Payment Tiers (${defaultApr}% APR, ${defaultDown}% Down)`,
      tableHeaders: ['Purchase Price', 'Down Payment', 'Loan Amount', 'Monthly Payment', 'Total Interest', 'Total Cost'],
      tableRows: [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3].map((mult) => {
        const pr = Math.round(defaultAmt * mult);
        const dn = pr * (defaultDown / 100);
        const P = pr - dn;
        const r = defaultApr / 100 / 12;
        const n = defaultYrs * 12;
        const M = isHardMoney ? P * r : (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
        const totInt = isHardMoney ? M * n : M * n - P;
        return [
          `$${pr.toLocaleString('en-US')}`,
          `$${Math.round(dn).toLocaleString('en-US')}`,
          `$${Math.round(P).toLocaleString('en-US')}`,
          `$${Math.round(M).toLocaleString('en-US')}/mo`,
          `$${Math.round(totInt).toLocaleString('en-US')}`,
          `$${Math.round(P + totInt).toLocaleString('en-US')}`,
        ];
      }),
      examples: [
        {
          title: `Example 1: Standard $${defaultAmt.toLocaleString('en-US')} Purchase (${defaultDown}% Down)`,
          intro: `Financing at ${defaultApr}% APR over ${defaultYrs} years.`,
          steps: [
            `Down payment = $${Math.round(defaultAmt * (defaultDown / 100)).toLocaleString('en-US')}; Loan Principal = $${Math.round(defaultAmt * (1 - defaultDown / 100)).toLocaleString('en-US')}`,
            `Apply standard US monthly amortization formula at ${(defaultApr / 12).toFixed(3)}% per month`,
            `Review total interest versus putting an extra 5% down to improve underwriting terms.`,
          ],
        },
        {
          title: `Example 2: Larger $${(defaultAmt * 2).toLocaleString('en-US')} Deal with 20% Down`,
          intro: `Higher equity contribution to reduce monthly debt service and strengthen DSCR.`,
          steps: [
            `20% down payment = $${Math.round(defaultAmt * 0.4).toLocaleString('en-US')}; Loan Principal = $${Math.round(defaultAmt * 1.6).toLocaleString('en-US')}`,
            `Lower LTV typically qualifies for 0.25%–0.50% lower APR from US lenders`,
            `Always reserve 3–6 months of debt service plus closing costs in liquid reserves.`,
          ],
        },
      ],
      faqs: [
        { q: `What credit score do US lenders require for ${keyword.replace(/ calculator$/, '')}s?`, a: `Most mainstream banks and credit unions look for a 680+ FICO score for best pricing, while specialty or asset-based lenders may approve 620–660 with a larger down payment.` },
        { q: `How much down payment is typically required?`, a: `Typical down payments range from 10% to 25% depending on asset type, collateral age, and borrower experience.` },
        { q: `Does this estimate include closing costs, taxes, or insurance?`, a: `The core payment reflects principal and interest (P&I). Budget separately for origination fees (1%–3%), sales/transfer tax, title/filing fees, and required insurance.` },
        { q: `How can I lower total interest paid?`, a: `Shortening the amortization term, putting an extra 5%–10% down, or making extra principal-only payments early in the schedule yields the largest interest savings.` },
        { q: `Are there prepayment penalties on US specialty or commercial loans?`, a: `Consumer loans rarely carry prepayment penalties, whereas SBA 7(a) 15+ year real estate loans, SBA 504 debentures, and commercial notes often carry step-down prepayment fees in years 1–5.` },
      ],
    };
  }

  if (engine === 'closing_cost') {
    return {
      h1: `${name} (2026 Buyer & Seller Estimate)`,
      lead: `Estimate 2026 buyer and seller real estate closing costs in USD—including loan origination, title insurance, escrow/attorney fees, transfer taxes, and prepaid property tax/insurance escrows.`,
      formulaBlock: `Loan Amount       = Home Price × (1 − Down Payment% ÷ 100)\nLender & Title    = (Loan Amount × Lender Fee%) + Title & Escrow Fees\nTransfer / Tax    = Home Price × State/Local Transfer Tax%\nTotal Cash to Close = Down Payment + Total Closing Costs`,
      assumptions: [
        'US buyer closing costs typically average 2.0% to 5.0% of the purchase price depending on state transfer taxes and lender points.',
        'Sellers separately pay brokerage commissions (negotiable) plus state/county transfer taxes where customary.',
        'Prepaid items (homeowners insurance, daily mortgage interest, and property tax escrow reserves) are separate from one-time settlement fees.',
      ],
      inputs: [
        { id: 'price', label: 'Home Purchase Price ($)', defaultVal: 425000, min: 50000, max: 10000000, step: 5000 },
        { id: 'down', label: 'Down Payment (%)', defaultVal: 10, min: 0, max: 100, step: 1 },
        { id: 'lender', label: 'Lender & Origination Fees (%)', defaultVal: 1.0, min: 0, max: 4, step: 0.25 },
        { id: 'tax', label: 'State/Local Transfer & Recording (%)', defaultVal: 0.75, min: 0, max: 4, step: 0.05 },
      ],
      primaryLabel: 'Estimated Buyer Closing Costs',
      metrics: [
        { id: 'pct', label: 'Closing Costs (% of Price)' },
        { id: 'cash', label: 'Total Cash to Close' },
        { id: 'title', label: 'Title, Appraisal & Settlement' },
        { id: 'prepaid', label: 'Est. Tax & Insurance Escrows' },
      ],
      jsBody: `
        var downCash = v.price * (v.down / 100);
        var loan = Math.max(0, v.price - downCash);
        var lenderFee = loan * (v.lender / 100);
        var transfer = v.price * (v.tax / 100);
        var titleEscrow = 1250 + (v.price * 0.0045);
        var prepaids = 950 + (v.price * 0.005);
        var closing = lenderFee + transfer + titleEscrow + prepaids;
        var pct = v.price > 0 ? (closing / v.price) * 100 : 0;
        return {
          primary: '$' + Math.round(closing).toLocaleString('en-US'),
          primarySub: pct.toFixed(2) + '% of purchase price (excluding down payment)',
          metrics: {
            pct: pct.toFixed(2) + '%',
            cash: '$' + Math.round(downCash + closing).toLocaleString('en-US'),
            title: '$' + Math.round(titleEscrow).toLocaleString('en-US'),
            prepaid: '$' + Math.round(prepaids).toLocaleString('en-US')
          }
        };
      `,
      tableTitle: `2026 ${name} Tiers (10% Down, Standard Title & Prepaids)`,
      tableHeaders: ['Home Price', 'Loan Amount', 'Est. Closing Costs', '% of Price', '10% Down Payment', 'Total Cash to Close'],
      tableRows: [250000, 325000, 400000, 500000, 650000, 800000, 1000000, 1500000].map((pr) => {
        const dn = pr * 0.1;
        const ln = pr - dn;
        const cc = ln * 0.01 + pr * 0.0075 + (1250 + pr * 0.0045) + (950 + pr * 0.005);
        return [
          `$${pr.toLocaleString('en-US')}`,
          `$${ln.toLocaleString('en-US')}`,
          `$${Math.round(cc).toLocaleString('en-US')}`,
          `${((cc / pr) * 100).toFixed(2)}%`,
          `$${dn.toLocaleString('en-US')}`,
          `$${Math.round(dn + cc).toLocaleString('en-US')}`,
        ];
      }),
      examples: [
        { title: 'Example 1: $425,000 Primary Residence (10% Down)', intro: 'Conventional loan with 1.0% lender fees and 0.75% transfer/recording fees.', steps: ['Loan Amount = $382,500; Lender origination/underwriting ≈ $3,825', 'Title/settlement (~$3,163) + Transfer/recording ($3,188) + Prepaids (~$3,075)', 'Estimated buyer closing costs ≈ $13,250 (~3.12%); Total cash to close ≈ $55,750.'] },
        { title: 'Example 2: $750,000 Move-Up Home (20% Down)', intro: 'Avoiding PMI with 20% down while budgeting for title and escrows.', steps: ['Down payment = $150,000; Loan Amount = $600,000', 'Total closing costs ≈ $21,375 (~2.85% of price)', 'Compare Section A lender fees across 3 Loan Estimates (LE) to save $1,500–$3,000.'] },
      ],
      faqs: [
        { q: 'How much are buyer closing costs on average?', a: 'Most US homebuyers pay between 2% and 5% of the home purchase price in closing costs, depending on state transfer taxes, mortgage type, and prepaid tax escrows.' },
        { q: 'Can the seller pay my closing costs?', a: 'Yes—seller concessions can cover up to 3%–6% of the purchase price on conventional/FHA loans (and up to 4% on VA loans) subject to loan-to-value caps.' },
        { q: 'Which closing costs are easiest to shop for?', a: 'Under TRID Loan Estimate rules, borrowers can shop Section A lender origination charges and Section C title/settlement services to reduce upfront cash needed.' },
        { q: 'Are closing costs included in my down payment?', a: 'No. Closing costs are paid in addition to your down payment (minus your earnest money deposit already held in escrow).' },
        { q: 'When do I receive exact final closing figures?', a: 'Federal law requires your lender to deliver an official Closing Disclosure (CD) at least 3 business days before settlement.' },
      ],
    };
  }

  if (engine === 'cap_rate' || engine === 'coc_return' || engine === 'dscr' || engine === 'brrrr' || engine === 'exchange_1031' || engine === 'price_to_rent' || engine === 'home_inspection' || engine === 'house_flip' || engine === 'grm' || engine === 'airbnb' || engine === 'amazon_roi' || engine === 'markup' || engine === 'rate_cap' || engine === 'freight_class') {
    const isFlip = engine === 'house_flip';
    const isMarkup = engine === 'markup';
    const isDscr = engine === 'dscr';
    return {
      h1: `${name} (2026 US Investor & Business Tool)`,
      lead: `Run fast, institutional-grade ${keyword} math in US dollars with realistic operating expense ratios, financing sensitivity, and side-by-side benchmark tiers.`,
      formulaBlock: isFlip
        ? `70% Rule MAO ($)  = (After-Repair Value × 0.70) − Estimated Rehab Cost\nProjected Profit  = ARV − Purchase Price − Rehab − Holding & Selling Costs (~10% ARV)`
        : isMarkup
        ? `Sale Price ($)    = Unit Cost × (1 + Markup% ÷ 100)\nGross Profit ($)  = Sale Price − Unit Cost\nGross Margin (%)  = (Gross Profit ÷ Sale Price) × 100`
        : isDscr
        ? `DSCR Ratio        = Monthly Gross Rent ÷ Monthly PITIA (Principal + Interest + Tax + Ins + HOA)\nTarget Minimum    = 1.20× – 1.25× for standard US DSCR investment loans`
        : `Annual NOI ($)    = (Monthly Gross Income × 12) × (1 − Operating Expense Ratio%)\nCore Metric       = (Annual NOI ÷ Total Purchase / Investment Value) × 100`,
      assumptions: [
        'Always stress-test vacancy (5%–10%), maintenance reserves (8%–10%), and local property taxes before signing a purchase contract.',
        'Do not confuse retail markup (percentage of cost) with gross margin (percentage of selling price).',
        'Verify lender DSCR thresholds, closing fees, and CPA tax rules on depreciation or 1031 exchange timelines.',
      ],
      inputs: isMarkup
        ? [
            { id: 'a', label: 'Wholesale / Landed Unit Cost ($)', defaultVal: 40, min: 0.5, max: 100000, step: 1 },
            { id: 'b', label: 'Target Markup (%)', defaultVal: 60, min: 1, max: 500, step: 5 },
            { id: 'c', label: 'Monthly Unit Volume', defaultVal: 250, min: 1, max: 1000000, step: 10 },
            { id: 'd', label: 'Fulfillment / Fees per Unit ($)', defaultVal: 4, min: 0, max: 5000, step: 0.5 },
          ]
        : [
            { id: 'a', label: isFlip ? 'After-Repair Value — ARV ($)' : 'Property / Investment Value ($)', defaultVal: 350000, min: 10000, max: 50000000, step: 5000 },
            { id: 'b', label: isFlip ? 'Estimated Rehab Budget ($)' : 'Monthly Gross Revenue / Rent ($)', defaultVal: isFlip ? 55000 : 2900, min: 100, max: 1000000, step: 100 },
            { id: 'c', label: isFlip ? 'Holding & Selling Costs (% ARV)' : 'Operating Expense Ratio (%)', defaultVal: isFlip ? 10 : 35, min: 0, max: 85, step: 1 },
            { id: 'd', label: isFlip ? 'Target Purchase Price ($)' : 'Monthly Debt Service / PITIA ($)', defaultVal: isFlip ? 185000 : 1950, min: 0, max: 5000000, step: 50 },
          ],
      primaryLabel: isFlip ? 'Maximum Allowable Offer (70% Rule)' : isMarkup ? 'Recommended Retail Price' : isDscr ? 'Debt Service Coverage Ratio (DSCR)' : 'Estimated Annual Return / Cap Rate',
      metrics: [
        { id: 'm1', label: isFlip ? 'Projected Net Flip Profit' : isMarkup ? 'Gross Margin (%)' : 'Annual NOI / Net Operating Income' },
        { id: 'm2', label: isFlip ? 'All-In Project Basis' : isMarkup ? 'Net Profit per Unit' : 'Monthly Cash Flow' },
        { id: 'm3', label: isFlip ? 'Return on Cash Basis' : isMarkup ? 'Monthly Gross Revenue' : 'Gross Rent Multiplier (GRM)' },
        { id: 'm4', label: isFlip ? '70% Rule Margin Cushion' : isMarkup ? 'Monthly Net Profit' : 'Annual Cash Flow' },
      ],
      jsBody: isMarkup
        ? `
          var price = v.a * (1 + v.b / 100);
          var gross = price - v.a;
          var netUnit = gross - v.d;
          var margin = price > 0 ? (gross / price) * 100 : 0;
          return {
            primary: '$' + price.toFixed(2),
            primarySub: v.b + '% markup equals ' + margin.toFixed(1) + '% gross margin',
            metrics: {
              m1: margin.toFixed(1) + '%',
              m2: '$' + netUnit.toFixed(2) + ' / unit',
              m3: '$' + Math.round(price * v.c).toLocaleString('en-US'),
              m4: '$' + Math.round(netUnit * v.c).toLocaleString('en-US')
            }
          };
        `
        : isFlip
        ? `
          var mao = (v.a * 0.70) - v.b;
          var sellHold = v.a * (v.c / 100);
          var basis = v.d + v.b + sellHold;
          var profit = v.a - basis;
          var roi = basis > 0 ? (profit / basis) * 100 : 0;
          return {
            primary: '$' + Math.round(mao).toLocaleString('en-US'),
            primarySub: '70% of $' + Math.round(v.a).toLocaleString('en-US') + ' ARV minus $' + Math.round(v.b).toLocaleString('en-US') + ' rehab',
            metrics: {
              m1: '$' + Math.round(profit).toLocaleString('en-US'),
              m2: '$' + Math.round(basis).toLocaleString('en-US'),
              m3: roi.toFixed(1) + '%',
              m4: '$' + Math.round(mao - v.d).toLocaleString('en-US')
            }
          };
        `
        : `
          var annRev = v.b * 12;
          var noi = annRev * (1 - v.c / 100);
          var cap = v.a > 0 ? (noi / v.a) * 100 : 0;
          var dscr = v.d > 0 ? v.b / v.d : 0;
          var annCf = noi - (v.d * 12);
          var grm = annRev > 0 ? v.a / annRev : 0;
          return {
            primary: ${isDscr ? 'dscr.toFixed(2) + "× DSCR"' : 'cap.toFixed(2) + "% Cap Rate"'},
            primarySub: ${isDscr ? '(dscr >= 1.25 ? "Strong lender approval range (≥1.25×)" : "Below standard 1.25× lender target")' : '"Annual NOI: $" + Math.round(noi).toLocaleString("en-US")'},
            metrics: {
              m1: '$' + Math.round(noi).toLocaleString('en-US') + ' / yr',
              m2: '$' + Math.round(annCf / 12).toLocaleString('en-US') + ' / mo',
              m3: grm.toFixed(1) + '× GRM',
              m4: '$' + Math.round(annCf).toLocaleString('en-US') + ' / yr'
            }
          };
        `,
      tableTitle: `2026 US ${name} Quick-Reference Benchmarks`,
      tableHeaders: ['Scenario / Deal Tier', 'Base Value', 'Revenue / Metric', 'Expense / Cost Factor', 'Target Benchmark', 'Investor Takeaway'],
      tableRows: [
        ['Entry Residential', '$200,000', '$1,850/mo', '35% OpEx', '7.2% Cap / 1.25×', 'Cash-flow Midwest market'],
        ['Mid-Tier Duplex', '$320,000', '$2,900/mo', '35% OpEx', '7.1% Cap / 1.30×', 'Balanced equity + yield'],
        ['Suburban Single-Family', '$425,000', '$3,100/mo', '32% OpEx', '6.0% Cap / 1.15×', 'Appreciation-tilted deal'],
        ['Small 4-Plex', '$600,000', '$5,400/mo', '38% OpEx', '6.7% Cap / 1.28×', 'Resilient multi-unit income'],
        ['Value-Add Rehab', '$350,000 ARV', '$55k Rehab', '10% Hold/Sell', '$190k MAO', 'Meets 70% flip rule'],
        ['Short-Term Rental', '$450,000', '62% Occ.', '42% OpEx', '8.4% Gross Yield', 'Seasonality reserve needed'],
        ['Retail Keystone', '$40 Cost', '100% Markup', '50% Margin', '$80 Retail', 'Standard apparel/goods'],
        ['Commercial NNN', '$1,250,000', '$8,200/mo', '12% Landlord', '6.9% Cap Rate', 'Lower management overhead'],
      ],
      examples: [
        { title: 'Example 1: Standard Residential / Small Business Deal', intro: 'Evaluating cash flow and margin discipline before committing capital.', steps: ['Start with verified market comps rather than pro-forma seller projections', 'Deduct realistic 35% operating expenses (taxes, insurance, repairs, CapEx, vacancy)', 'Confirm positive cash flow margin even if interest rates or costs rise 10%.'] },
        { title: 'Example 2: Scaled Multi-Unit or Higher-Volume Case', intro: 'Stress-testing leverage and downside protection on a larger investment.', steps: ['Compare leverage return against an all-cash purchase basis', 'Verify lender coverage ratios (≥1.25× DSCR) and closing reserve requirements', 'Model exit cap rate or resale costs conservatively.'] },
      ],
      faqs: [
        { q: `What is considered a good result for ${keyword.replace(/ calculator$/, '')} in 2026?`, a: `Target benchmarks vary by US metro—Midwest cash-flow markets often target 7%–9% cap rates and ≥1.25× DSCR, whereas coastal growth markets trade at 4.5%–6% cap rates.` },
        { q: 'Which expenses do investors most commonly underestimate?', a: 'Property tax reassessment after sale, landlord hazard insurance spikes, capital expenditures (roof/HVAC), and turnover vacancy between tenants.' },
        { q: 'Does debt financing change Cap Rate or GRM?', a: 'No. Cap Rate and Gross Rent Multiplier measure unlevered property performance independent of your mortgage, whereas Cash-on-Cash Return and DSCR include debt service.' },
        { q: 'How should I validate rental income or ARV assumptions?', a: 'Pull at least 3 closed 90-day comparables within 0.5 miles of the property and verify active rental listings rather than relying solely on automated estimates.' },
        { q: 'Are these calculations formal financial or tax advice?', a: 'No. Use these figures for deal screening and verify final underwriting with your lender, CPA, and licensed real estate attorney.' },
      ],
    };
  }

  // Default US Construction & Trade Estimator Engine (Concrete Slabs, Framing, Roofing, Siding, Drywall, Flooring, Paint, HVAC, Electrical, Home Additions)
  return {
    h1: `${name} (2026 US Imperial Estimator)`,
    lead: `Estimate exact US Imperial material quantities, waste allowance, and 2026 retail material cost for ${keyword} jobs. Built for American contractors and DIY builders with live instant updates.`,
    formulaBlock: `Net Area (sq ft)  = Length (ft) × Width (ft)\nAdjusted Area     = Net Area × (1 + Waste% ÷ 100)\nMaterial Units    = ceil(Adjusted Area ÷ Coverage per Unit)\nEst. Material Cost= Material Units × Unit Price ($ USD)`,
    assumptions: [
      'All measurements default to US Imperial units (feet, inches, square feet, board feet, cubic yards) and US Dollars ($).',
      'Standard trade waste allowance is 10% for straight rectangular layouts and 15% for diagonal cuts, gables, or complex footprints.',
      'Material cost estimates exclude local sales tax, delivery/boom fees, permits, and licensed contractor labor.',
    ],
    inputs: [
      { id: 'len', label: 'Length (feet)', defaultVal: 24, min: 1, max: 2000, step: 0.5 },
      { id: 'wid', label: 'Width / Height (feet)', defaultVal: 16, min: 1, max: 2000, step: 0.5 },
      { id: 'waste', label: 'Trade Waste Allowance (%)', defaultVal: 10, min: 0, max: 30, step: 5 },
      { id: 'unitCost', label: 'Material Cost per Sq Ft / Unit ($)', defaultVal: 4.5, min: 0.25, max: 500, step: 0.25 },
    ],
    primaryLabel: 'Total Adjusted Area / Units Needed',
    metrics: [
      { id: 'raw', label: 'Net Geometric Area' },
      { id: 'sheets', label: 'Std. 4×8 Sheet / 32 sq ft Equiv.' },
      { id: 'squares', label: 'Roofing / Siding Squares (100 sq ft)' },
      { id: 'cost', label: 'Estimated Material Cost ($)' },
    ],
    jsBody: `
      var raw = v.len * v.wid;
      var adj = raw * (1 + v.waste / 100);
      var sheets = Math.ceil(adj / 32);
      var squares = adj / 100;
      var cost = adj * v.unitCost;
      return {
        primary: Math.ceil(adj).toLocaleString('en-US') + ' sq ft',
        primarySub: 'Net ' + Math.round(raw).toLocaleString('en-US') + ' sq ft + ' + v.waste + '% trade waste',
        metrics: {
          raw: Math.round(raw).toLocaleString('en-US') + ' sq ft',
          sheets: sheets.toLocaleString('en-US') + ' units',
          squares: squares.toFixed(2) + ' squares',
          cost: '$' + Math.round(cost).toLocaleString('en-US')
        }
      };
    `,
    tableTitle: `US Jobsite Quick-Reference Table — ${name} (10% Waste Included)`,
    tableHeaders: ['Dimensions (ft)', 'Net Area (sq ft)', 'With 10% Waste', '4×8 Units (32 sq ft)', 'Squares (100 sq ft)', 'Est. Material ($4.50/sf)'],
    tableRows: [
      ['10 × 10 ft', '100 sq ft', '110 sq ft', '4 units', '1.10 sq', '$495'],
      ['10 × 12 ft', '120 sq ft', '132 sq ft', '5 units', '1.32 sq', '$594'],
      ['12 × 16 ft', '192 sq ft', '212 sq ft', '7 units', '2.12 sq', '$954'],
      ['16 × 20 ft', '320 sq ft', '352 sq ft', '11 units', '3.52 sq', '$1,584'],
      ['20 × 20 ft', '400 sq ft', '440 sq ft', '14 units', '4.40 sq', '$1,980'],
      ['20 × 24 ft', '480 sq ft', '528 sq ft', '17 units', '5.28 sq', '$2,376'],
      ['24 × 30 ft', '720 sq ft', '792 sq ft', '25 units', '7.92 sq', '$3,564'],
      ['30 × 40 ft', '1,200 sq ft', '1,320 sq ft', '42 units', '13.20 sq', '$5,940'],
    ],
    examples: [
      {
        title: `Example 1: Standard 16×24 ft Residential Project`,
        intro: `Calculating net footprint plus a 10% contractor cut-and-waste buffer.`,
        steps: [
          'Net Area = 16 ft × 24 ft = 384 sq ft',
          'Add 10% waste = 384 × 1.10 = 422.4 sq ft (round up to 423 sq ft)',
          'At $4.50/sq ft materials, budget ~$1,904 before fasteners, delivery, and local sales tax.',
        ],
      },
      {
        title: `Example 2: Larger 30×40 ft Shop / Commercial Layout`,
        intro: `Ordering full bundles or pallets with 15% waste for openings and off-cuts.`,
        steps: [
          'Net Area = 30 ft × 40 ft = 1,200 sq ft',
          'With 15% waste = 1,380 sq ft (~44 standard 4×8 sheets or 13.8 squares)',
          'Request contractor bulk pricing from a local supply house—orders over $2,500 frequently qualify for 8%–12% pro discounts.',
        ],
      },
    ],
    faqs: [
      { q: `How much waste factor should I add when using a ${keyword}?`, a: `Add 10% for straightforward rectangular rooms or roofs, and 15% when working around hips, valleys, bay windows, or diagonal layouts.` },
      { q: 'Are these measurements in US Imperial units?', a: 'Yes. All inputs and tables use US Imperial standards (feet, inches, square feet, cubic yards, and USD) matching Home Depot, Lowe\'s, and US lumberyard stock.' },
      { q: 'Does the estimated cost include contractor installation labor?', a: 'No. The cost output estimates raw materials only. Depending on your US region, turnkey licensed labor typically adds 1.2× to 2.5× the material cost.' },
      { q: 'Should I round material orders up to the next full box, bundle, or sheet?', a: 'Always round up to the nearest full retail package and keep 1–2 extra units from the same dye/production lot for future repairs.' },
      { q: 'Do I need a local building permit for structural or exterior work?', a: 'Most US municipalities require permits and inspections for structural framing, roofing tear-offs, footings, electrical circuits, and home additions. Confirm with your local building department.' },
    ],
  };
}
