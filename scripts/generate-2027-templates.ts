/**
 * Generates 4 formula-driven 2027 Excel (.xlsx) templates in downloads/files/
 * plus 4 pixel-perfect SVG preview images in image/templates/ (converted to PNG via ImageMagick if available).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import ExcelJS from 'exceljs';

const ROOT = process.cwd();
const FILES_DIR = path.join(ROOT, 'downloads', 'files');
const IMG_DIR = path.join(ROOT, 'image', 'templates');

fs.mkdirSync(FILES_DIR, { recursive: true });
fs.mkdirSync(IMG_DIR, { recursive: true });

// Palette
const NAVY = 'FF0F172A';
const SLATE = 'FF1E293B';
const BLUE = 'FF1D4ED8';
const EMERALD = 'FF047857';
const TEAL = 'FF0F766E';
const PURPLE = 'FF6D28D9';
const AMBER = 'FFB45309';
const INPUT_BG = 'FFEFF6FF';
const ZEBRA = 'FFF8FAFC';
const TOTAL_BG = 'FFDBEAFE';
const BORDER_COLOR = 'FFCBD5E1';

const thinBorder: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: BORDER_COLOR } },
  left: { style: 'thin', color: { argb: BORDER_COLOR } },
  bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
  right: { style: 'thin', color: { argb: BORDER_COLOR } },
};

function styleTitleBanner(ws: ExcelJS.Worksheet, endCol: string, title: string, subtitle: string, argb: string) {
  ws.mergeCells(`A1:${endCol}1`);
  ws.mergeCells(`A2:${endCol}2`);
  const t = ws.getCell('A1');
  t.value = title;
  t.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
  t.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 34;

  const s = ws.getCell('A2');
  s.value = subtitle;
  s.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FFE2E8F0' } };
  s.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } };
  s.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 20;
  ws.views = [{ showGridLines: true, state: 'frozen', ySplit: 2 }];
}

function styleSectionHeader(ws: ExcelJS.Worksheet, row: number, colStart: string, colEnd: string, text: string, argb = BLUE) {
  ws.mergeCells(`${colStart}${row}:${colEnd}${row}`);
  const c = ws.getCell(`${colStart}${row}`);
  c.value = text;
  c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
  c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(row).height = 24;
}

function styleInput(cell: ExcelJS.Cell, value: number | string, numFmt?: string) {
  cell.value = value;
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT_BG } };
  cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1E3A8A' } };
  cell.border = thinBorder;
  if (numFmt) cell.numFmt = numFmt;
}

function styleFormula(cell: ExcelJS.Cell, formula: string, result: number | string, numFmt?: string, bold = false) {
  cell.value = { formula, result };
  cell.font = { name: 'Calibri', size: 10, bold, color: { argb: 'FF0F172A' } };
  cell.border = thinBorder;
  if (bold) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOTAL_BG } };
  if (numFmt) cell.numFmt = numFmt;
}

// ─────────────────────────────────────────────────────────────────────────
// 1. 2027 RENTAL PROPERTY ANALYSIS SPREADSHEET
// ─────────────────────────────────────────────────────────────────────────
async function buildRentalSpreadsheet() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AmericaCalculator.com';
  wb.created = new Date('2026-12-31');

  const dash = wb.addWorksheet('Property Dashboard', { properties: { tabColor: { argb: EMERALD } } });
  dash.columns = [{ width: 32 }, { width: 18 }, { width: 4 }, { width: 30 }, { width: 18 }];
  styleTitleBanner(
    dash,
    'E',
    '2027 RENTAL PROPERTY ANALYSIS SPREADSHEET',
    'Blue cells are editable inputs — formulas update automatically | AmericaCalculator.com',
    NAVY
  );

  styleSectionHeader(dash, 4, 'A', 'B', 'PURCHASE & FINANCING ASSUMPTIONS', BLUE);
  styleSectionHeader(dash, 4, 'D', 'E', 'KEY DEAL METRICS (AUTO-CALCULATED)', EMERALD);

  const inputsLeft: Array<[number, string, number, string]> = [
    [5, 'Purchase Price', 275000, '$#,##0'],
    [6, 'Closing Costs (Est.)', 8250, '$#,##0'],
    [7, 'Initial Rehab / Repairs', 12000, '$#,##0'],
    [8, 'Down Payment (%)', 0.2, '0.0%'],
    [9, 'Mortgage Interest Rate (%)', 0.065, '0.00%'],
    [10, 'Loan Term (Years)', 30, '0'],
  ];
  inputsLeft.forEach(([r, lbl, val, fmt]) => {
    dash.getCell(`A${r}`).value = lbl;
    dash.getCell(`A${r}`).border = thinBorder;
    styleInput(dash.getCell(`B${r}`), val, fmt);
    dash.getRow(r).height = 20;
  });

  styleSectionHeader(dash, 12, 'A', 'B', 'INCOME & OPERATING EXPENSES', BLUE);
  const inputsInc: Array<[number, string, number, string]> = [
    [13, 'Gross Monthly Rent', 2450, '$#,##0'],
    [14, 'Other Monthly Income (Parking/Pet)', 50, '$#,##0'],
    [15, 'Vacancy Rate (%)', 0.05, '0.0%'],
    [16, 'Annual Property Taxes', 3300, '$#,##0'],
    [17, 'Annual Insurance', 1500, '$#,##0'],
    [18, 'Monthly HOA Fee', 0, '$#,##0'],
    [19, 'Maintenance (% of Rent)', 0.08, '0.0%'],
    [20, 'CapEx Reserve (% of Rent)', 0.05, '0.0%'],
    [21, 'Property Management (% of GOI)', 0.08, '0.0%'],
    [22, 'Annual Rent Growth Assumption', 0.03, '0.0%'],
    [23, 'Annual Expense Growth Assumption', 0.025, '0.0%'],
    [24, 'Annual Appreciation Assumption', 0.035, '0.0%'],
  ];
  inputsInc.forEach(([r, lbl, val, fmt]) => {
    dash.getCell(`A${r}`).value = lbl;
    dash.getCell(`A${r}`).border = thinBorder;
    styleInput(dash.getCell(`B${r}`), val, fmt);
    dash.getRow(r).height = 20;
  });

  // Derived values for cached Excel results
  const price = 275000, closing = 8250, rehab = 12000, downPct = 0.2, rate = 0.065, yrs = 30;
  const downAmt = price * downPct; // 55000
  const loanAmt = price - downAmt; // 220000
  const totalCash = downAmt + closing + rehab; // 75250
  const mr = rate / 12, mn = yrs * 12;
  const monthlyPI = (loanAmt * mr) / (1 - Math.pow(1 + mr, -mn)); // 1390.55
  const annualDebt = monthlyPI * 12;
  const grossMonthly = 2500;
  const grossAnnual = grossMonthly * 12;
  const goi = grossAnnual * (1 - 0.05); // 28500
  const opEx = 3300 + 1500 + 0 + grossAnnual * 0.08 + grossAnnual * 0.05 + goi * 0.08; // 10980
  const noi = goi - opEx; // 17520
  const annualCF = noi - annualDebt;
  const monthlyCF = annualCF / 12;
  const capRate = noi / price;
  const coc = annualCF / totalCash;
  const dscr = noi / annualDebt;

  const rightRows: Array<[number, string, string, number | string, string, boolean]> = [
    [5, 'Down Payment ($)', 'B5*B8', downAmt, '$#,##0', false],
    [6, 'Loan Amount ($)', 'B5-E5', loanAmt, '$#,##0', false],
    [7, 'Total Cash Invested', 'E5+B6+B7', totalCash, '$#,##0', true],
    [8, 'Monthly Mortgage (P&I)', 'IF(B9=0,E6/(B10*12),-PMT(B9/12,B10*12,E6))', monthlyPI, '$#,##0.00', false],
    [9, 'Annual Debt Service', 'E8*12', annualDebt, '$#,##0', false],
    [10, 'Gross Operating Income (GOI)', '(B13+B14)*12*(1-B15)', goi, '$#,##0', false],
    [11, 'Total Annual Operating Expenses', 'B16+B17+(B18*12)+((B13+B14)*12*(B19+B20))+(E10*B21)', opEx, '$#,##0', false],
    [12, 'Net Operating Income (NOI)', 'E10-E11', noi, '$#,##0', true],
    [13, 'Annual Cash Flow (Pre-Tax)', 'E12-E9', annualCF, '$#,##0', false],
    [14, 'Monthly Cash Flow', 'E13/12', monthlyCF, '$#,##0.00', true],
    [15, 'Cap Rate (Unlevered)', 'IF(B5=0,0,E12/B5)', capRate, '0.00%', true],
    [16, 'Cash-on-Cash Return', 'IF(E7=0,0,E13/E7)', coc, '0.00%', true],
    [17, 'Debt Service Coverage (DSCR)', 'IF(E9=0,0,E12/E9)', dscr, '0.00"x"', true],
    [18, '1% Rule Check', 'IF(B13>=B5*0.01,"PASS","CHECK")', 2450 >= 2750 ? 'PASS' : 'CHECK', '@', false],
    [19, 'Expense Ratio (% of GOI)', 'IF(E10=0,0,E11/E10)', opEx / goi, '0.0%', false],
    [20, 'Gross Rent Multiplier (GRM)', 'IF((B13*12)=0,0,B5/(B13*12))', price / (2450 * 12), '0.0"x"', false],
  ];
  rightRows.forEach(([r, lbl, formula, res, fmt, bold]) => {
    dash.getCell(`D${r}`).value = lbl;
    dash.getCell(`D${r}`).border = thinBorder;
    if (bold) dash.getCell(`D${r}`).font = { name: 'Calibri', size: 10, bold: true };
    styleFormula(dash.getCell(`E${r}`), formula, res, fmt, bold);
  });

  // Tab 2: 10-Year Projection
  const proj = wb.addWorksheet('10-Year Projection', { properties: { tabColor: { argb: BLUE } } });
  proj.columns = [
    { width: 8 }, { width: 14 }, { width: 14 }, { width: 14 },
    { width: 14 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 },
  ];
  styleTitleBanner(proj, 'I', '10-YEAR RENTAL CASH FLOW & EQUITY PROJECTION', 'All rows link dynamically to Property Dashboard assumptions', NAVY);

  const projHeaders = ['Year', 'Gross Income', 'Oper. Expenses', 'NOI', 'Debt Service', 'Net Cash Flow', 'Property Value', 'Loan Balance', 'Total Equity'];
  projHeaders.forEach((h, i) => {
    const c = proj.getCell(4, i + 1);
    c.value = h;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BLUE } };
    c.alignment = { horizontal: 'center', vertical: 'middle' };
    c.border = thinBorder;
  });
  proj.getRow(4).height = 24;

  for (let y = 1; y <= 10; y++) {
    const r = y + 4;
    const goiY = goi * Math.pow(1.03, y - 1);
    const expY = opEx * Math.pow(1.025, y - 1);
    const noiY = goiY - expY;
    const cfY = noiY - annualDebt;
    const valY = price * Math.pow(1.035, y);
    const balY = loanAmt * Math.pow(1 + mr, y * 12) - monthlyPI * ((Math.pow(1 + mr, y * 12) - 1) / mr);
    const eqY = valY - balY;

    proj.getCell(`A${r}`).value = 2026 + y;
    proj.getCell(`A${r}`).alignment = { horizontal: 'center' };
    proj.getCell(`A${r}`).border = thinBorder;
    styleFormula(proj.getCell(`B${r}`), y === 1 ? "'Property Dashboard'!E10" : `B${r - 1}*(1+'Property Dashboard'!$B$22)`, goiY, '$#,##0');
    styleFormula(proj.getCell(`C${r}`), y === 1 ? "'Property Dashboard'!E11" : `C${r - 1}*(1+'Property Dashboard'!$B$23)`, expY, '$#,##0');
    styleFormula(proj.getCell(`D${r}`), `B${r}-C${r}`, noiY, '$#,##0');
    styleFormula(proj.getCell(`E${r}`), "'Property Dashboard'!$E$9", annualDebt, '$#,##0');
    styleFormula(proj.getCell(`F${r}`), `D${r}-E${r}`, cfY, '$#,##0');
    styleFormula(proj.getCell(`G${r}`), `'Property Dashboard'!$B$5*(1+'Property Dashboard'!$B$24)^${y}`, valY, '$#,##0');
    styleFormula(proj.getCell(`H${r}`), `MAX(0,FV('Property Dashboard'!$B$9/12,${y}*12,'Property Dashboard'!$E$8,-'Property Dashboard'!$E$6))`, Math.max(0, balY), '$#,##0');
    styleFormula(proj.getCell(`I${r}`), `G${r}-H${r}`, eqY, '$#,##0', true);
    if (y % 2 === 0) {
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach((col) => {
        proj.getCell(`${col}${r}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } };
      });
    }
  }
  proj.getCell('A15').value = '10-Yr Total';
  proj.getCell('A15').font = { bold: true };
  proj.getCell('A15').border = thinBorder;
  styleFormula(proj.getCell('B15'), 'SUM(B5:B14)', goi * 11.4639, '$#,##0', true);
  styleFormula(proj.getCell('C15'), 'SUM(C5:C14)', opEx * 11.2034, '$#,##0', true);
  styleFormula(proj.getCell('D15'), 'SUM(D5:D14)', (goi * 11.4639) - (opEx * 11.2034), '$#,##0', true);
  styleFormula(proj.getCell('E15'), 'SUM(E5:E14)', annualDebt * 10, '$#,##0', true);
  styleFormula(proj.getCell('F15'), 'SUM(F5:F14)', (goi * 11.4639) - (opEx * 11.2034) - annualDebt * 10, '$#,##0', true);

  // Tab 3: BRRRR Deal Check
  const brrrr = wb.addWorksheet('BRRRR Deal Check', { properties: { tabColor: { argb: PURPLE } } });
  brrrr.columns = [{ width: 34 }, { width: 20 }, { width: 28 }];
  styleTitleBanner(brrrr, 'C', 'BRRRR STRATEGY DEAL ANALYZER (2027)', 'Buy · Rehab · Rent · Refinance · Repeat — Test cash left in the deal', PURPLE);
  const brRows: Array<[number, string, number | string, string, boolean, boolean]> = [
    [4, 'Purchase Price', 180000, '$#,##0', true, false],
    [5, 'Rehab / Renovation Budget', 45000, '$#,##0', true, false],
    [6, 'Closing & Holding Costs', 10000, '$#,##0', true, false],
    [7, 'Total All-In Cost', '=SUM(B4:B6)', '$#,##0', false, true],
    [8, 'After Repair Value (ARV)', 300000, '$#,##0', true, false],
    [9, 'Refinance LTV (%)', 0.75, '0.0%', true, false],
    [10, 'New Refinance Loan Amount', '=B8*B9', '$#,##0', false, true],
    [11, 'Refinance Closing Costs', 4500, '$#,##0', true, false],
    [12, 'Net Cash Returned at Refi', '=B10-B11', '$#,##0', false, false],
    [13, 'Cash Left in Deal', '=B7-B12', '$#,##0', false, true],
    [14, 'Instant Equity Created', '=B8-B10', '$#,##0', false, false],
    [15, 'BRRRR Status', '=IF(B13<=0,"FULL CAPITAL RECOVERY","CASH LEFT IN DEAL")', '@', false, true],
  ];
  brRows.forEach(([r, lbl, val, fmt, isInput, bold]) => {
    brrrr.getCell(`A${r}`).value = lbl;
    brrrr.getCell(`A${r}`).border = thinBorder;
    if (bold) brrrr.getCell(`A${r}`).font = { bold: true };
    if (isInput) styleInput(brrrr.getCell(`B${r}`), val, fmt);
    else styleFormula(brrrr.getCell(`B${r}`), String(val).replace(/^=/, ''), 0, fmt, bold);
    brrrr.getRow(r).height = 21;
  });

  await wb.xlsx.writeFile(path.join(FILES_DIR, 'free-rental-property-spreadsheet-2027.xlsx'));
}

// ─────────────────────────────────────────────────────────────────────────
// 2. DIY HOME RENOVATION & MATERIAL ESTIMATOR 2027
// ─────────────────────────────────────────────────────────────────────────
async function buildRenovationSpreadsheet() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AmericaCalculator.com';
  const bud = wb.addWorksheet('Project Budget', { properties: { tabColor: { argb: AMBER } } });
  bud.columns = [{ width: 32 }, { width: 14 }, { width: 12 }, { width: 13 }, { width: 14 }, { width: 14 }, { width: 13 }, { width: 14 }];
  styleTitleBanner(bud, 'H', 'DIY HOME RENOVATION & MATERIAL ESTIMATOR (2027)', 'Edit blue cells for quantities, unit costs, and actual spend | AmericaCalculator.com', SLATE);

  const headers = ['Category / Task', 'Unit', 'Est. Qty', 'Unit Cost', 'Estimated Total', 'Actual Spent', 'Variance', 'Status'];
  headers.forEach((h, i) => {
    const c = bud.getCell(4, i + 1);
    c.value = h;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: AMBER } };
    c.alignment = { horizontal: 'center', vertical: 'middle' };
    c.border = thinBorder;
  });
  bud.getRow(4).height = 24;

  const items: Array<[string, string, number, number, number, string]> = [
    ['Permits & Architectural Plans', 'Flat Fee', 1, 1250, 1250, 'Completed'],
    ['Demolition & Dumpster Rental', 'Load', 2, 550, 1100, 'Completed'],
    ['Framing Lumber (2x4, 2x6, 2x10)', 'Board Feet', 850, 1.95, 1720, 'Completed'],
    ['Concrete Slab / Footings (Ready-Mix)', 'Cubic Yards', 6.5, 185, 1250, 'Completed'],
    ['Drywall Sheets (4x8 Half-Inch)', 'Sheets', 72, 16.5, 0, 'In Progress'],
    ['Mud, Tape & Fasteners', 'Lot', 1, 380, 0, 'Pending'],
    ['Insulation (R-13 / R-19 Batts)', 'Sq Ft', 900, 1.35, 0, 'Pending'],
    ['Plumbing Rough-In & Fixtures', 'Lot', 1, 4800, 1200, 'In Progress'],
    ['Electrical Rough-In & Panel', 'Lot', 1, 3600, 0, 'Pending'],
    ['Flooring & Underlayment', 'Sq Ft', 450, 5.2, 0, 'Pending'],
    ['Interior Paint, Primer & Trim', 'Lot', 1, 1650, 0, 'Pending'],
    ['Contractor / Specialty Labor', 'Hours', 95, 85, 4250, 'In Progress'],
  ];
  let estSum = 0, actSum = 0;
  items.forEach(([name, unit, qty, cost, actual, status], idx) => {
    const r = idx + 5;
    const lineEst = qty * cost;
    estSum += lineEst;
    actSum += actual;
    bud.getCell(`A${r}`).value = name; bud.getCell(`A${r}`).border = thinBorder;
    bud.getCell(`B${r}`).value = unit; bud.getCell(`B${r}`).border = thinBorder; bud.getCell(`B${r}`).alignment = { horizontal: 'center' };
    styleInput(bud.getCell(`C${r}`), qty, '#,##0.0');
    styleInput(bud.getCell(`D${r}`), cost, '$#,##0.00');
    styleFormula(bud.getCell(`E${r}`), `C${r}*D${r}`, lineEst, '$#,##0');
    styleInput(bud.getCell(`F${r}`), actual, '$#,##0');
    styleFormula(bud.getCell(`G${r}`), `E${r}-F${r}`, lineEst - actual, '$#,##0');
    styleInput(bud.getCell(`H${r}`), status);
    bud.getRow(r).height = 20;
  });

  const subRow = items.length + 5;
  bud.getCell(`A${subRow}`).value = 'Project Subtotal (Before Contingency)';
  bud.getCell(`A${subRow}`).font = { bold: true }; bud.getCell(`A${subRow}`).border = thinBorder;
  styleFormula(bud.getCell(`E${subRow}`), `SUM(E5:E${subRow - 1})`, estSum, '$#,##0', true);
  styleFormula(bud.getCell(`F${subRow}`), `SUM(F5:F${subRow - 1})`, actSum, '$#,##0', true);
  styleFormula(bud.getCell(`G${subRow}`), `E${subRow}-F${subRow}`, estSum - actSum, '$#,##0', true);

  const contRow = subRow + 1;
  bud.getCell(`A${contRow}`).value = 'Contingency Reserve (%)';
  bud.getCell(`A${contRow}`).border = thinBorder;
  styleInput(bud.getCell(`D${contRow}`), 0.15, '0.0%');
  styleFormula(bud.getCell(`E${contRow}`), `E${subRow}*D${contRow}`, estSum * 0.15, '$#,##0');

  const totRow = contRow + 1;
  bud.getCell(`A${totRow}`).value = 'TOTAL RENOVATION BUDGET';
  bud.getCell(`A${totRow}`).font = { bold: true, size: 11 }; bud.getCell(`A${totRow}`).border = thinBorder;
  styleFormula(bud.getCell(`E${totRow}`), `E${subRow}+E${contRow}`, estSum * 1.15, '$#,##0', true);
  styleFormula(bud.getCell(`F${totRow}`), `F${subRow}`, actSum, '$#,##0', true);
  styleFormula(bud.getCell(`G${totRow}`), `E${totRow}-F${totRow}`, estSum * 1.15 - actSum, '$#,##0', true);

  // Tab 2: Material Calculators
  const calc = wb.addWorksheet('Material Calculators', { properties: { tabColor: { argb: BLUE } } });
  calc.columns = [{ width: 32 }, { width: 16 }, { width: 4 }, { width: 30 }, { width: 16 }];
  styleTitleBanner(calc, 'E', 'BUILT-IN CONCRETE, DRYWALL & LUMBER CALCULATORS', 'Enter project dimensions in blue cells — quantities auto-update with 10% waste', NAVY);

  styleSectionHeader(calc, 4, 'A', 'B', 'CONCRETE SLAB CALCULATOR', BLUE);
  styleInput(calc.getCell('B5'), 20, '0.0'); calc.getCell('A5').value = 'Slab Length (feet)';
  styleInput(calc.getCell('B6'), 12, '0.0'); calc.getCell('A6').value = 'Slab Width (feet)';
  styleInput(calc.getCell('B7'), 4, '0.0'); calc.getCell('A7').value = 'Slab Thickness (inches)';
  styleInput(calc.getCell('B8'), 0.1, '0%'); calc.getCell('A8').value = 'Waste Factor (%)';
  calc.getCell('A9').value = 'Cubic Yards Needed'; styleFormula(calc.getCell('B9'), 'ROUNDUP((B5*B6*(B7/12)/27)*(1+B8),2)', 3.26, '0.00', true);
  calc.getCell('A10').value = '80 lb Bags Needed (0.60 ft³ ea)'; styleFormula(calc.getCell('B10'), 'ROUNDUP((B5*B6*(B7/12)*(1+B8))/0.6,0)', 147, '#,##0');
  calc.getCell('A11').value = '60 lb Bags Needed (0.45 ft³ ea)'; styleFormula(calc.getCell('B11'), 'ROUNDUP((B5*B6*(B7/12)*(1+B8))/0.45,0)', 196, '#,##0');

  styleSectionHeader(calc, 4, 'D', 'E', 'DRYWALL SHEET ESTIMATOR', AMBER);
  styleInput(calc.getCell('E5'), 16, '0.0'); calc.getCell('D5').value = 'Room Length (feet)';
  styleInput(calc.getCell('E6'), 12, '0.0'); calc.getCell('D6').value = 'Room Width (feet)';
  styleInput(calc.getCell('E7'), 8, '0.0'); calc.getCell('D7').value = 'Wall Height (feet)';
  styleInput(calc.getCell('E8'), 40, '0'); calc.getCell('D8').value = 'Door / Window Deductions (sq ft)';
  calc.getCell('D9').value = 'Total Wall + Ceiling Sq Ft'; styleFormula(calc.getCell('E9'), '2*(E5+E6)*E7+(E5*E6)-E8', 600, '#,##0', true);
  calc.getCell('D10').value = '4×8 Sheets Needed (+10% waste)'; styleFormula(calc.getCell('E10'), 'ROUNDUP((E9*1.1)/32,0)', 21, '#,##0', true);
  calc.getCell('D11').value = '4×12 Sheets Needed (+10% waste)'; styleFormula(calc.getCell('E11'), 'ROUNDUP((E9*1.1)/48,0)', 14, '#,##0');

  styleSectionHeader(calc, 13, 'A', 'B', 'LUMBER BOARD FOOT CALCULATOR', EMERALD);
  styleInput(calc.getCell('B14'), 2, '0.0'); calc.getCell('A14').value = 'Nominal Thickness (inches)';
  styleInput(calc.getCell('B15'), 6, '0.0'); calc.getCell('A15').value = 'Nominal Width (inches)';
  styleInput(calc.getCell('B16'), 10, '0.0'); calc.getCell('A16').value = 'Board Length (feet)';
  styleInput(calc.getCell('B17'), 40, '#,##0'); calc.getCell('A17').value = 'Number of Boards';
  styleInput(calc.getCell('B18'), 1.95, '$#,##0.00'); calc.getCell('A18').value = 'Price per Board Foot';
  calc.getCell('A19').value = 'Total Board Feet'; styleFormula(calc.getCell('B19'), '(B14*B15*B16/12)*B17', 400, '#,##0.0', true);
  calc.getCell('A20').value = 'Estimated Lumber Cost'; styleFormula(calc.getCell('B20'), 'B19*B18', 780, '$#,##0', true);

  // Tab 3: Checklist
  const chk = wb.addWorksheet('Renovation Checklist', { properties: { tabColor: { argb: EMERALD } } });
  chk.columns = [{ width: 14 }, { width: 42 }, { width: 16 }, { width: 22 }];
  styleTitleBanner(chk, 'D', 'PHASE-BY-PHASE RENOVATION CHECKLIST', 'Track permits, inspections, and contractor milestones', EMERALD);
  ['Phase', 'Task / Milestone', 'Status', 'Notes'].forEach((h, i) => {
    const c = chk.getCell(4, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } }; c.border = thinBorder;
  });
  [
    ['1. Planning', 'Confirm zoning, HOA rules & building permits', 'Not Started', 'Check local city portal'],
    ['1. Planning', 'Gather 3 contractor quotes & verify insurance', 'Not Started', 'License + COI required'],
    ['2. Prep', 'Protect floors & schedule dumpster delivery', 'Not Started', ''],
    ['3. Rough-In', 'Complete framing, plumbing & electrical rough-in', 'Not Started', 'Schedule rough-in inspection'],
    ['4. Close-Up', 'Install insulation, hang & tape drywall', 'Not Started', ''],
    ['5. Finish', 'Prime, paint, install trim, flooring & fixtures', 'Not Started', ''],
    ['6. Closeout', 'Pass final inspection & archive warranty receipts', 'Not Started', 'Save for home resale basis'],
  ].forEach((row, i) => {
    row.forEach((v, j) => {
      const c = chk.getCell(i + 5, j + 1); c.value = v; c.border = thinBorder;
    });
  });

  await wb.xlsx.writeFile(path.join(FILES_DIR, 'diy-home-renovation-material-estimator-2027.xlsx'));
}

// ─────────────────────────────────────────────────────────────────────────
// 3. FREELANCER TAKE-HOME PAY & TAX ESTIMATOR 2027
// ─────────────────────────────────────────────────────────────────────────
async function buildFreelancerSpreadsheet() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AmericaCalculator.com';
  const dash = wb.addWorksheet('Profit & Tax Dashboard', { properties: { tabColor: { argb: TEAL } } });
  dash.columns = [{ width: 34 }, { width: 18 }, { width: 4 }, { width: 32 }, { width: 18 }];
  styleTitleBanner(dash, 'E', 'FREELANCER TAKE-HOME PAY & TAX ESTIMATOR (2027)', 'Estimate net profit, 15.3% self-employment tax, federal/state tax & quarterly IRS payments', NAVY);

  styleSectionHeader(dash, 4, 'A', 'B', 'INCOME & RATE INPUTS', TEAL);
  styleSectionHeader(dash, 4, 'D', 'E', 'ANNUAL TAX & PROFIT SUMMARY', BLUE);

  const fInputs: Array<[number, string, number, string]> = [
    [5, 'Billable Hours per Week', 30, '0.0'],
    [6, 'Working Weeks per Year', 48, '0'],
    [7, 'Hourly Billing Rate ($)', 95, '$#,##0.00'],
    [8, 'Other Retainer / Project Income', 5000, '$#,##0'],
    [9, 'Business Expenses (Schedule C)', 14200, '$#,##0'],
    [10, 'Health Insurance Deduction (Annual)', 6000, '$#,##0'],
    [11, 'Solo 401(k) / SEP-IRA Contribution', 12000, '$#,##0'],
    [12, 'State Effective Income Tax Rate', 0.0275, '0.00%'],
    [13, 'Federal Standard Deduction (Single)', 16100, '$#,##0'],
  ];
  fInputs.forEach(([r, lbl, val, fmt]) => {
    dash.getCell(`A${r}`).value = lbl; dash.getCell(`A${r}`).border = thinBorder;
    styleInput(dash.getCell(`B${r}`), val, fmt);
    dash.getRow(r).height = 20;
  });

  const gross = 30 * 48 * 95 + 5000; // 141800
  const netBiz = gross - 14200; // 127600
  const seBase = netBiz * 0.9235;
  const seTax = Math.min(seBase, 184500) * 0.124 + seBase * 0.029;
  const halfSe = seTax / 2;
  const agi = netBiz - halfSe - 6000 - 12000;
  const qbi = Math.max(0, (netBiz - halfSe) * 0.2);
  const taxableFed = Math.max(0, agi - 16100 - qbi);
  const fedTax =
    Math.min(taxableFed, 12400) * 0.1 +
    Math.max(0, Math.min(taxableFed, 50400) - 12400) * 0.12 +
    Math.max(0, Math.min(taxableFed, 105700) - 50400) * 0.22 +
    Math.max(0, taxableFed - 105700) * 0.24;
  const stateTax = Math.max(0, agi) * 0.0275;
  const totalTax = seTax + Math.max(0, fedTax) + stateTax;
  const takeHome = netBiz - totalTax;

  const outRows: Array<[number, string, string, number, string, boolean]> = [
    [5, 'Gross Freelance Revenue', '(B5*B6*B7)+B8', gross, '$#,##0', false],
    [6, 'Net Business Profit (Sched. C)', 'E5-B9', netBiz, '$#,##0', true],
    [7, 'SE Taxable Base (92.35%)', 'MAX(0,E6*0.9235)', seBase, '$#,##0', false],
    [8, 'Self-Employment Tax (15.3%)', 'MIN(E7,184500)*0.124+E7*0.029', seTax, '$#,##0', false],
    [9, '50% SE Tax Deduction', 'E8*0.5', halfSe, '$#,##0', false],
    [10, 'Est. Adjusted Gross Income (AGI)', 'MAX(0,E6-E9-B10-B11)', agi, '$#,##0', false],
    [11, 'Est. 20% QBI Deduction', 'MAX(0,(E6-E9)*0.2)', qbi, '$#,##0', false],
    [12, 'Est. Federal Taxable Income', 'MAX(0,E10-B13-E11)', taxableFed, '$#,##0', false],
    [13, 'Est. Federal Income Tax (Prog.)', 'MAX(0,MIN(E12,12400)*0.1+MAX(0,MIN(E12,50400)-12400)*0.12+MAX(0,MIN(E12,105700)-50400)*0.22+MAX(0,E12-105700)*0.24)', Math.max(0, fedTax), '$#,##0', false],
    [14, 'Est. State Income Tax', 'MAX(0,E10*B12)', stateTax, '$#,##0', false],
    [15, 'TOTAL ESTIMATED TAXES', 'E8+E13+E14', totalTax, '$#,##0', true],
    [16, 'Effective Total Tax Rate', 'IF(E6=0,0,E15/E6)', totalTax / netBiz, '0.0%', false],
    [17, 'ANNUAL TAKE-HOME PAY', 'E6-E15', takeHome, '$#,##0', true],
    [18, 'Monthly Take-Home Pay', 'E17/12', takeHome / 12, '$#,##0', false],
    [19, 'True Net Hourly Rate', 'IF((B5*B6)=0,0,E17/(B5*B6))', takeHome / (30 * 48), '$#,##0.00', true],
  ];
  outRows.forEach(([r, lbl, f, res, fmt, bold]) => {
    dash.getCell(`D${r}`).value = lbl; dash.getCell(`D${r}`).border = thinBorder;
    if (bold) dash.getCell(`D${r}`).font = { bold: true };
    styleFormula(dash.getCell(`E${r}`), f, res, fmt, bold);
  });

  // Tab 2: Quarterly Taxes
  const qtr = wb.addWorksheet('Quarterly Taxes', { properties: { tabColor: { argb: BLUE } } });
  qtr.columns = [{ width: 16 }, { width: 22 }, { width: 18 }, { width: 18 }, { width: 18 }];
  styleTitleBanner(qtr, 'E', '2027 IRS QUARTERLY ESTIMATED TAX SCHEDULE (1040-ES)', 'Due dates follow standard IRS safe-harbor quarterly deadlines', BLUE);
  ['Quarter', 'IRS Due Date', 'Federal + SE Est.', 'State Tax Est.', 'Total Quarterly'].forEach((h, i) => {
    const c = qtr.getCell(4, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } }; c.border = thinBorder;
  });
  [['Q1', 'April 15, 2027'], ['Q2', 'June 15, 2027'], ['Q3', 'September 15, 2027'], ['Q4', 'January 18, 2028']].forEach(([q, dt], i) => {
    const r = i + 5;
    qtr.getCell(`A${r}`).value = q; qtr.getCell(`A${r}`).border = thinBorder;
    qtr.getCell(`B${r}`).value = dt; qtr.getCell(`B${r}`).border = thinBorder;
    styleFormula(qtr.getCell(`C${r}`), "('Profit & Tax Dashboard'!$E$8+'Profit & Tax Dashboard'!$E$13)/4", (seTax + Math.max(0, fedTax)) / 4, '$#,##0');
    styleFormula(qtr.getCell(`D${r}`), "'Profit & Tax Dashboard'!$E$14/4", stateTax / 4, '$#,##0');
    styleFormula(qtr.getCell(`E${r}`), `C${r}+D${r}`, totalTax / 4, '$#,##0', true);
  });

  // Tab 3: Expense Log
  const exp = wb.addWorksheet('Expense Log', { properties: { tabColor: { argb: EMERALD } } });
  exp.columns = [{ width: 14 }, { width: 28 }, { width: 22 }, { width: 15 }];
  styleTitleBanner(exp, 'D', 'DEDUCTIBLE BUSINESS EXPENSE LOG (SCHEDULE C)', 'Log receipts monthly to reduce self-employment and federal taxable income', EMERALD);
  ['Date', 'Vendor / Description', 'Category', 'Amount ($)'].forEach((h, i) => {
    const c = exp.getCell(4, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: EMERALD } }; c.border = thinBorder;
  });
  [
    ['2027-01-05', 'Adobe Creative Cloud + SaaS', 'Software', 1200],
    ['2027-01-18', 'Laptop Upgrade (Section 179)', 'Equipment', 2400],
    ['2027-02-01', 'Home Office Deduction', 'Home Office', 1500],
    ['2027-02-15', 'Internet & Business Phone', 'Utilities', 1800],
    ['2027-03-04', 'CPA Bookkeeping & Tax Prep', 'Professional Fees', 2200],
    ['2027-03-20', 'Client Travel & Conferences', 'Travel', 3100],
    ['2027-04-02', 'Website Hosting & Marketing', 'Advertising', 2000],
  ].forEach(([d, v, cat, amt], i) => {
    const r = i + 5;
    styleInput(exp.getCell(`A${r}`), d);
    styleInput(exp.getCell(`B${r}`), v);
    styleInput(exp.getCell(`C${r}`), cat);
    styleInput(exp.getCell(`D${r}`), amt, '$#,##0');
  });
  exp.getCell('C13').value = 'TOTAL EXPENSES'; exp.getCell('C13').font = { bold: true };
  styleFormula(exp.getCell('D13'), 'SUM(D5:D11)', 14200, '$#,##0', true);

  await wb.xlsx.writeFile(path.join(FILES_DIR, 'freelancer-tax-take-home-estimator-2027.xlsx'));
}

// ─────────────────────────────────────────────────────────────────────────
// 4. DEBT PAYOFF TRACKER (SNOWBALL VS. AVALANCHE) 2027
// ─────────────────────────────────────────────────────────────────────────
interface DebtItem { name: string; balance: number; apr: number; min: number; }
function simulatePayoff(debts: DebtItem[], extra: number, mode: 'snowball' | 'avalanche') {
  const list = debts.map((d) => ({ ...d }));
  const schedule: Array<{ month: number; totalBal: number; totalPaid: number; interest: number }> = [];
  let totalInterest = 0;
  let month = 0;
  while (month < 180 && list.some((d) => d.balance > 0.01)) {
    month++;
    let mInt = 0;
    let mPaid = 0;
    let availExtra = extra;
    // Charge interest first
    for (const d of list) {
      if (d.balance <= 0.01) continue;
      const intr = d.balance * (d.apr / 12);
      d.balance += intr;
      mInt += intr;
      totalInterest += intr;
      const minPay = Math.min(d.balance, d.min);
      d.balance -= minPay;
      mPaid += minPay;
      if (d.min > minPay) availExtra += (d.min - minPay); // freed minimum rolls over
    }
    // Sort active debts for extra attack
    const active = list.filter((d) => d.balance > 0.01);
    active.sort((a, b) => (mode === 'snowball' ? a.balance - b.balance : b.apr - a.apr));
    for (const d of active) {
      if (availExtra <= 0.01) break;
      const pay = Math.min(d.balance, availExtra);
      d.balance -= pay;
      availExtra -= pay;
      mPaid += pay;
    }
    const rem = list.reduce((s, d) => s + Math.max(0, d.balance), 0);
    schedule.push({ month, totalBal: rem, totalPaid: mPaid, interest: mInt });
  }
  return { months: month, totalInterest, schedule };
}

async function buildDebtSpreadsheet() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AmericaCalculator.com';
  const debts: DebtItem[] = [
    { name: 'Medical Payment Plan', balance: 2800, apr: 0.04, min: 95 },
    { name: 'Credit Card (Visa)', balance: 9600, apr: 0.2499, min: 265 },
    { name: 'Personal Loan', balance: 5400, apr: 0.125, min: 185 },
    { name: 'Auto Loan', balance: 16200, apr: 0.069, min: 365 },
  ];
  const extra = 450;
  const sb = simulatePayoff(debts, extra, 'snowball');
  const av = simulatePayoff(debts, extra, 'avalanche');

  const dash = wb.addWorksheet('Strategy Comparison', { properties: { tabColor: { argb: PURPLE } } });
  dash.columns = [{ width: 28 }, { width: 15 }, { width: 11 }, { width: 15 }, { width: 16 }, { width: 16 }];
  styleTitleBanner(dash, 'F', 'DEBT PAYOFF TRACKER: SNOWBALL VS. AVALANCHE (2027)', 'List your debts in blue cells to compare payoff priority, months to debt-free & interest saved', NAVY);

  styleSectionHeader(dash, 4, 'A', 'F', 'YOUR DEBT LIST (EDIT BLUE CELLS)', BLUE);
  ['Debt Name', 'Balance ($)', 'APR (%)', 'Min Payment', 'Snowball Order', 'Avalanche Order'].forEach((h, i) => {
    const c = dash.getCell(5, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } }; c.alignment = { horizontal: 'center' }; c.border = thinBorder;
  });
  const sbSorted = [...debts].sort((a, b) => a.balance - b.balance);
  const avSorted = [...debts].sort((a, b) => b.apr - a.apr);
  debts.forEach((d, idx) => {
    const r = idx + 6;
    styleInput(dash.getCell(`A${r}`), d.name);
    styleInput(dash.getCell(`B${r}`), d.balance, '$#,##0');
    styleInput(dash.getCell(`C${r}`), d.apr, '0.00%');
    styleInput(dash.getCell(`D${r}`), d.min, '$#,##0');
    styleFormula(dash.getCell(`E${r}`), `IF(B${r}>0,RANK(B${r},$B$6:$B$9,1),"—")`, sbSorted.indexOf(d) + 1, '"#"0');
    styleFormula(dash.getCell(`F${r}`), `IF(B${r}>0,RANK(C${r},$C$6:$C$9,0),"—")`, avSorted.indexOf(d) + 1, '"#"0');
  });

  dash.getCell('A10').value = 'TOTAL / WEIGHTED AVG'; dash.getCell('A10').font = { bold: true }; dash.getCell('A10').border = thinBorder;
  const totalBal = debts.reduce((s, d) => s + d.balance, 0);
  const wApr = debts.reduce((s, d) => s + d.balance * d.apr, 0) / totalBal;
  const totalMin = debts.reduce((s, d) => s + d.min, 0);
  styleFormula(dash.getCell('B10'), 'SUM(B6:B9)', totalBal, '$#,##0', true);
  styleFormula(dash.getCell('C10'), 'IF(B10=0,0,SUMPRODUCT(B6:B9,C6:C9)/B10)', wApr, '0.00%', true);
  styleFormula(dash.getCell('D10'), 'SUM(D6:D9)', totalMin, '$#,##0', true);

  dash.getCell('A12').value = 'Extra Monthly Payment ($)'; dash.getCell('A12').font = { bold: true }; dash.getCell('A12').border = thinBorder;
  styleInput(dash.getCell('B12'), extra, '$#,##0');
  dash.getCell('A13').value = 'Total Monthly Debt Attack'; dash.getCell('A13').border = thinBorder;
  styleFormula(dash.getCell('B13'), 'D10+B12', totalMin + extra, '$#,##0', true);

  styleSectionHeader(dash, 15, 'A', 'F', 'SNOWBALL VS. AVALANCHE RESULTS SUMMARY (DEFAULT DEBTS)', PURPLE);
  ['Strategy', 'Months to Debt-Free', 'Total Interest Paid', 'Interest Saved vs. Snowball', 'Best For'].forEach((h, i) => {
    const c = dash.getCell(16, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } }; c.border = thinBorder;
  });
  dash.getCell('A17').value = 'Snowball (Smallest Balance First)'; dash.getCell('A17').border = thinBorder;
  dash.getCell('B17').value = sb.months; dash.getCell('B17').border = thinBorder; dash.getCell('B17').numFmt = '0" mos"';
  dash.getCell('C17').value = sb.totalInterest; dash.getCell('C17').border = thinBorder; dash.getCell('C17').numFmt = '$#,##0';
  dash.getCell('D17').value = 0; dash.getCell('D17').border = thinBorder; dash.getCell('D17').numFmt = '$#,##0';
  dash.getCell('E17').value = 'Quick motivational wins'; dash.getCell('E17').border = thinBorder;

  dash.getCell('A18').value = 'Avalanche (Highest APR First)'; dash.getCell('A18').border = thinBorder; dash.getCell('A18').font = { bold: true };
  dash.getCell('B18').value = av.months; dash.getCell('B18').border = thinBorder; dash.getCell('B18').numFmt = '0" mos"';
  dash.getCell('C18').value = av.totalInterest; dash.getCell('C18').border = thinBorder; dash.getCell('C18').numFmt = '$#,##0';
  styleFormula(dash.getCell('D18'), 'MAX(0,C17-C18)', Math.max(0, sb.totalInterest - av.totalInterest), '$#,##0', true);
  dash.getCell('E18').value = 'Lowest total interest cost'; dash.getCell('E18').border = thinBorder;

  for (const [title, data, color] of [
    ['Snowball Schedule', sb, PURPLE],
    ['Avalanche Schedule', av, EMERALD],
  ] as const) {
    const sh = wb.addWorksheet(title, { properties: { tabColor: { argb: color } } });
    sh.columns = [{ width: 10 }, { width: 18 }, { width: 16 }, { width: 18 }];
    styleTitleBanner(sh, 'D', `${title.toUpperCase()} — MONTHLY PAYOFF WATERFALL`, `Total Interest: $${Math.round(data.totalInterest).toLocaleString()} | Debt-Free in ${data.months} Months`, color);
    ['Month', 'Monthly Payment', 'Interest Charged', 'Remaining Balance'].forEach((h, i) => {
      const c = sh.getCell(4, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SLATE } }; c.border = thinBorder;
    });
    data.schedule.forEach((row, i) => {
      const r = i + 5;
      sh.getCell(`A${r}`).value = row.month; sh.getCell(`A${r}`).border = thinBorder;
      sh.getCell(`B${r}`).value = row.totalPaid; sh.getCell(`B${r}`).numFmt = '$#,##0.00'; sh.getCell(`B${r}`).border = thinBorder;
      sh.getCell(`C${r}`).value = row.interest; sh.getCell(`C${r}`).numFmt = '$#,##0.00'; sh.getCell(`C${r}`).border = thinBorder;
      sh.getCell(`D${r}`).value = row.totalBal; sh.getCell(`D${r}`).numFmt = '$#,##0.00'; sh.getCell(`D${r}`).border = thinBorder;
    });
  }

  await wb.xlsx.writeFile(path.join(FILES_DIR, 'debt-payoff-tracker-snowball-avalanche-2027.xlsx'));
}

// ─────────────────────────────────────────────────────────────────────────
// PIXEL-PERFECT SVG PREVIEW SCREENSHOTS (+ PNG via ImageMagick convert)
// ─────────────────────────────────────────────────────────────────────────
function saveSvgAndPng(name: string, svg: string) {
  const svgPath = path.join(IMG_DIR, `${name}.svg`);
  const pngPath = path.join(IMG_DIR, `${name}.png`);
  fs.writeFileSync(svgPath, svg, 'utf8');
  try {
    execSync(`convert -background white -density 144 "${svgPath}" -resize 1200x675 "${pngPath}"`, { stdio: 'ignore' });
  } catch {
    // SVG fallback remains ready
  }
}

function buildPreviews() {
  saveSvgAndPng(
    'rental-property-spreadsheet-2027',
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="DejaVu Sans, Arial, sans-serif">
  <rect width="1200" height="675" fill="#f1f5f9"/>
  <rect x="32" y="24" width="1136" height="627" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="32" y="24" width="1136" height="68" rx="14" fill="#0f172a"/>
  <rect x="32" y="70" width="1136" height="22" fill="#047857"/>
  <text x="64" y="60" font-size="25" font-weight="bold" fill="#ffffff">2027 RENTAL PROPERTY ANALYSIS SPREADSHEET</text>
  <text x="64" y="86" font-size="13" fill="#d1fae5">Property Dashboard   |   10-Year Projection   |   BRRRR Deal Check   |   AmericaCalculator.com</text>
  <!-- Left Card -->
  <rect x="60" y="118" width="440" height="32" rx="6" fill="#1d4ed8"/>
  <text x="76" y="139" font-size="14" font-weight="bold" fill="#ffffff">PURCHASE &amp; FINANCING ASSUMPTIONS</text>
  <rect x="60" y="150" width="440" height="250" fill="#ffffff" stroke="#e2e8f0"/>
  ${[
    ['Purchase Price', '$275,000'],
    ['Closing Costs + Rehab', '$20,250'],
    ['Down Payment (20%)', '$55,000'],
    ['Mortgage Rate (30-Yr)', '6.50%'],
    ['Gross Monthly Rent', '$2,450'],
    ['Vacancy Allowance', '5.0%'],
  ].map(([k, v], i) => `
    <rect x="60" y="${150 + i * 41}" width="275" height="41" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <rect x="335" y="${150 + i * 41}" width="165" height="41" fill="#eff6ff" stroke="#cbd5e1"/>
    <text x="76" y="${176 + i * 41}" font-size="15" fill="#1e293b">${k}</text>
    <text x="484" y="${176 + i * 41}" font-size="15" font-weight="bold" fill="#1e3a8a" text-anchor="end">${v}</text>`).join('')}
  <!-- Right KPI Boxes -->
  <rect x="530" y="118" width="608" height="32" rx="6" fill="#047857"/>
  <text x="546" y="139" font-size="14" font-weight="bold" fill="#ffffff">LIVE DEAL METRICS &amp; 10-YEAR CASH FLOW</text>
  ${[
    ['CAP RATE', '6.37%', '#1d4ed8'],
    ['MONTHLY NOI', '$1,460', '#047857'],
    ['DSCR RATIO', '1.05x', '#0f766e'],
    ['TOTAL CASH IN', '$75,250', '#334155'],
  ].map(([lbl, val, col], i) => `
    <rect x="${530 + i * 155}" y="162" width="143" height="82" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="${601 + i * 155}" y="188" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">${lbl}</text>
    <text x="${601 + i * 155}" y="224" font-size="23" font-weight="bold" fill="${col}" text-anchor="middle">${val}</text>`).join('')}
  <!-- Bar Chart -->
  <rect x="530" y="262" width="608" height="190" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="550" y="288" font-size="13" font-weight="bold" fill="#334155">10-Year Projected Total Equity Growth ($100K → $235K)</text>
  ${[48, 58, 68, 79, 91, 104, 117, 130, 144, 158].map((h, i) => `
    <rect x="${560 + i * 54}" y="${420 - h * 0.72}" width="36" height="${h * 0.72}" rx="4" fill="${i === 9 ? '#047857' : '#10b981'}"/>
    <text x="${578 + i * 54}" y="438" font-size="11" fill="#64748b" text-anchor="middle">Y${i + 1}</text>`).join('')}
  <!-- Bottom Table -->
  <rect x="60" y="472" width="1078" height="32" rx="6" fill="#1e293b"/>
  <text x="80" y="493" font-size="13" font-weight="bold" fill="#ffffff">Year       Gross Income          Oper. Expenses          NOI             Debt Service       Property Value       Total Equity</text>
  ${[
    ['2027', '$28,500', '$10,980', '$17,520', '$16,687', '$284,625', '$67,114'],
    ['2031', '$32,077', '$12,120', '$19,957', '$16,687', '$326,612', '$121,490'],
    ['2036', '$37,186', '$13,713', '$23,473', '$16,687', '$387,915', '$204,882'],
  ].map((row, i) => `
    <rect x="60" y="${504 + i * 38}" width="1078" height="38" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <text x="80" y="${528 + i * 38}" font-size="14" fill="#0f172a" font-weight="${i === 2 ? 'bold' : 'normal'}">${row[0]}</text>
    <text x="200" y="${528 + i * 38}" font-size="14" fill="#334155">${row[1]}</text>
    <text x="365" y="${528 + i * 38}" font-size="14" fill="#334155">${row[2]}</text>
    <text x="530" y="${528 + i * 38}" font-size="14" fill="#047857" font-weight="bold">${row[3]}</text>
    <text x="650" y="${528 + i * 38}" font-size="14" fill="#334155">${row[4]}</text>
    <text x="805" y="${528 + i * 38}" font-size="14" fill="#334155">${row[5]}</text>
    <text x="980" y="${528 + i * 38}" font-size="14" fill="#1d4ed8" font-weight="bold">${row[6]}</text>`).join('')}
  <text x="600" y="638" font-size="12" fill="#64748b" text-anchor="middle">100% Free Excel (.xlsx) &amp; Google Sheets Compatible · Macro-Free Live Formulas · AmericaCalculator.com</text>
</svg>`
  );

  saveSvgAndPng(
    'diy-home-renovation-material-estimator-2027',
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="DejaVu Sans, Arial, sans-serif">
  <rect width="1200" height="675" fill="#f1f5f9"/>
  <rect x="32" y="24" width="1136" height="627" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="32" y="24" width="1136" height="68" rx="14" fill="#1e293b"/>
  <rect x="32" y="70" width="1136" height="22" fill="#b45309"/>
  <text x="64" y="60" font-size="25" font-weight="bold" fill="#ffffff">DIY HOME RENOVATION &amp; MATERIAL ESTIMATOR (2027)</text>
  <text x="64" y="86" font-size="13" fill="#fef3c7">Project Budget   |   Concrete, Drywall &amp; Lumber Calculators   |   Renovation Checklist</text>
  ${[
    ['EST. SUBTOTAL', '$28,458', '#1e293b'],
    ['15% CONTINGENCY', '$4,269', '#b45309'],
    ['TOTAL BUDGET', '$32,727', '#1d4ed8'],
    ['SPENT TO DATE', '$10,770', '#047857'],
  ].map(([lbl, val, col], i) => `
    <rect x="${60 + i * 276}" y="114" width="254" height="84" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="${187 + i * 276}" y="142" font-size="12" font-weight="bold" fill="#64748b" text-anchor="middle">${lbl}</text>
    <text x="${187 + i * 276}" y="180" font-size="28" font-weight="bold" fill="${col}" text-anchor="middle">${val}</text>`).join('')}
  <rect x="60" y="220" width="690" height="34" rx="6" fill="#1d4ed8"/>
  <text x="78" y="242" font-size="13" font-weight="bold" fill="#ffffff">ITEM / MATERIAL                    UNIT             QTY       UNIT COST      ESTIMATED</text>
  ${[
    ['Permits &amp; Plans', 'Flat Fee', '1.0', '$1,250.00', '$1,250'],
    ['Framing Lumber', 'Board Ft', '850.0', '$1.95', '$1,658'],
    ['Concrete Slab', 'Cu Yards', '6.5', '$185.00', '$1,203'],
    ['Drywall (4x8)', 'Sheets', '72.0', '$16.50', '$1,188'],
    ['Plumbing Rough-In', 'Lot', '1.0', '$4,800.00', '$4,800'],
    ['Electrical &amp; Panel', 'Lot', '1.0', '$3,600.00', '$3,600'],
    ['Specialty Labor', 'Hours', '95.0', '$85.00', '$8,075'],
  ].map((row, i) => `
    <rect x="60" y="${254 + i * 44}" width="690" height="44" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <text x="78" y="${281 + i * 44}" font-size="14" fill="#0f172a" font-weight="bold">${row[0]}</text>
    <text x="315" y="${281 + i * 44}" font-size="14" fill="#475569">${row[1]}</text>
    <text x="435" y="${281 + i * 44}" font-size="14" fill="#1e3a8a">${row[2]}</text>
    <text x="530" y="${281 + i * 44}" font-size="14" fill="#334155">${row[3]}</text>
    <text x="728" y="${281 + i * 44}" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="end">${row[4]}</text>`).join('')}
  <!-- Right Built-In Calculators -->
  <rect x="780" y="220" width="358" height="34" rx="6" fill="#047857"/>
  <text x="798" y="242" font-size="13" font-weight="bold" fill="#ffffff">BUILT-IN MATERIAL FORMULAS</text>
  <rect x="780" y="266" width="358" height="96" rx="8" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="798" y="294" font-size="14" font-weight="bold" fill="#1e40af">Concrete Slab (20×12 ft, 4&quot; thick)</text>
  <text x="798" y="320" font-size="14" fill="#1e293b">3.26 cu yds (+10% waste)</text>
  <text x="798" y="344" font-size="14" fill="#047857" font-weight="bold">147 bags (80 lb)  ·  196 bags (60 lb)</text>
  <rect x="780" y="376" width="358" height="96" rx="8" fill="#fef3c7" stroke="#fde68a"/>
  <text x="798" y="404" font-size="14" font-weight="bold" fill="#92400e">Drywall Estimator (16×12×8 ft)</text>
  <text x="798" y="430" font-size="14" fill="#1e293b">600 sq ft wall + ceiling net area</text>
  <text x="798" y="454" font-size="14" fill="#b45309" font-weight="bold">21 sheets (4×8)  ·  14 sheets (4×12)</text>
  <rect x="780" y="486" width="358" height="96" rx="8" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="798" y="514" font-size="14" font-weight="bold" fill="#065f46">Lumber Board Feet (40 pcs 2×6×10)</text>
  <text x="798" y="540" font-size="14" fill="#1e293b">Formula: (T × W × L ÷ 12) × Qty</text>
  <text x="798" y="564" font-size="14" fill="#047857" font-weight="bold">400.0 board ft  ·  Est. $780</text>
  <text x="600" y="638" font-size="12" fill="#64748b" text-anchor="middle">100% Free Excel (.xlsx) &amp; Google Sheets Compatible · Includes Checklist Tab · AmericaCalculator.com</text>
</svg>`
  );

  saveSvgAndPng(
    'freelancer-tax-take-home-estimator-2027',
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="DejaVu Sans, Arial, sans-serif">
  <rect width="1200" height="675" fill="#f1f5f9"/>
  <rect x="32" y="24" width="1136" height="627" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="32" y="24" width="1136" height="68" rx="14" fill="#0f172a"/>
  <rect x="32" y="70" width="1136" height="22" fill="#0f766e"/>
  <text x="64" y="60" font-size="25" font-weight="bold" fill="#ffffff">FREELANCER TAKE-HOME PAY &amp; TAX ESTIMATOR (2027)</text>
  <text x="64" y="86" font-size="13" fill="#ccfbf1">Profit &amp; Tax Dashboard   |   IRS Quarterly 1040-ES Schedule   |   Schedule C Expense Log</text>
  ${[
    ['GROSS REVENUE', '$141,800', '#0f172a'],
    ['NET PROFIT', '$127,600', '#0f766e'],
    ['TOTAL TAXES', '$28,876', '#dc2626'],
    ['ANNUAL TAKE-HOME', '$98,724', '#047857'],
  ].map(([lbl, val, col], i) => `
    <rect x="${60 + i * 276}" y="114" width="254" height="84" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="${187 + i * 276}" y="142" font-size="12" font-weight="bold" fill="#64748b" text-anchor="middle">${lbl}</text>
    <text x="${187 + i * 276}" y="180" font-size="28" font-weight="bold" fill="${col}" text-anchor="middle">${val}</text>`).join('')}
  <rect x="60" y="220" width="510" height="34" rx="6" fill="#0f766e"/>
  <text x="78" y="242" font-size="13" font-weight="bold" fill="#ffffff">RATE, EXPENSES &amp; DEDUCTIONS (EDITABLE)</text>
  ${[
    ['Billable Hours / Week', '30.0 hrs'],
    ['Working Weeks / Year', '48 wks'],
    ['Hourly Billing Rate', '$95.00 / hr'],
    ['Business Expenses (Sched. C)', '$14,200'],
    ['Health Insurance Deduction', '$6,000'],
    ['Solo 401(k) / SEP-IRA', '$12,000'],
    ['State Effective Tax Rate', '2.75%'],
  ].map(([k, v], i) => `
    <rect x="60" y="${254 + i * 44}" width="330" height="44" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <rect x="390" y="${254 + i * 44}" width="180" height="44" fill="#eff6ff" stroke="#cbd5e1"/>
    <text x="78" y="${281 + i * 44}" font-size="14" fill="#1e293b">${k}</text>
    <text x="554" y="${281 + i * 44}" font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="end">${v}</text>`).join('')}
  <rect x="600" y="220" width="538" height="34" rx="6" fill="#1d4ed8"/>
  <text x="618" y="242" font-size="13" font-weight="bold" fill="#ffffff">2027 IRS QUARTERLY ESTIMATED PAYMENTS (1040-ES)</text>
  ${[
    ['Q1', 'April 15, 2027', '$7,219'],
    ['Q2', 'June 15, 2027', '$7,219'],
    ['Q3', 'September 15, 2027', '$7,219'],
    ['Q4', 'January 18, 2028', '$7,219'],
  ].map(([q, dt, amt], i) => `
    <rect x="600" y="${254 + i * 48}" width="538" height="48" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <text x="624" y="${284 + i * 48}" font-size="16" font-weight="bold" fill="#1d4ed8">${q}</text>
    <text x="710" y="${284 + i * 48}" font-size="15" fill="#334155">Due ${dt}</text>
    <text x="1116" y="${284 + i * 48}" font-size="17" font-weight="bold" fill="#0f172a" text-anchor="end">${amt}</text>`).join('')}
  <rect x="600" y="468" width="538" height="94" rx="10" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="624" y="500" font-size="14" font-weight="bold" fill="#065f46">TRUE NET HOURLY RATE &amp; MONTHLY PAY</text>
  <text x="624" y="538" font-size="26" font-weight="bold" fill="#047857">$68.56 / hr net    ·    $8,227 / month</text>
  <text x="600" y="638" font-size="12" fill="#64748b" text-anchor="middle">Includes 15.3% SE Tax, 50% SE Deduction &amp; 20% QBI Deduction · Works in Any US State · AmericaCalculator.com</text>
</svg>`
  );

  saveSvgAndPng(
    'debt-payoff-tracker-snowball-avalanche-2027',
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="DejaVu Sans, Arial, sans-serif">
  <rect width="1200" height="675" fill="#f1f5f9"/>
  <rect x="32" y="24" width="1136" height="627" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="32" y="24" width="1136" height="68" rx="14" fill="#0f172a"/>
  <rect x="32" y="70" width="1136" height="22" fill="#6d28d9"/>
  <text x="64" y="60" font-size="25" font-weight="bold" fill="#ffffff">DEBT PAYOFF TRACKER: SNOWBALL VS. AVALANCHE (2027)</text>
  <text x="64" y="86" font-size="13" fill="#ede9fe">Strategy Comparison   |   Snowball Waterfall Schedule   |   Avalanche Waterfall Schedule</text>
  ${[
    ['TOTAL DEBT OWED', '$34,000', '#0f172a'],
    ['EXTRA PAYMENT', '$450 / mo', '#1d4ed8'],
    ['DEBT-FREE (AVALANCHE)', '34 Months', '#6d28d9'],
    ['INTEREST SAVED', '$1,817', '#047857'],
  ].map(([lbl, val, col], i) => `
    <rect x="${60 + i * 276}" y="114" width="254" height="84" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="${187 + i * 276}" y="142" font-size="12" font-weight="bold" fill="#64748b" text-anchor="middle">${lbl}</text>
    <text x="${187 + i * 276}" y="180" font-size="28" font-weight="bold" fill="${col}" text-anchor="middle">${val}</text>`).join('')}
  <rect x="60" y="220" width="600" height="34" rx="6" fill="#1e293b"/>
  <text x="78" y="242" font-size="13" font-weight="bold" fill="#ffffff">DEBT NAME                    BALANCE      APR         MIN        SB / AV</text>
  ${[
    ['Medical Payment Plan', '$2,800', '4.00%', '$95', '#1 / #4'],
    ['Personal Loan', '$5,400', '12.50%', '$185', '#2 / #2'],
    ['Credit Card (Visa)', '$9,600', '24.99%', '$265', '#3 / #1'],
    ['Auto Loan', '$16,200', '6.90%', '$365', '#4 / #3'],
  ].map((row, i) => `
    <rect x="60" y="${254 + i * 50}" width="600" height="50" fill="${i % 2 ? '#f8fafc' : '#ffffff'}" stroke="#e2e8f0"/>
    <text x="78" y="${284 + i * 50}" font-size="14" font-weight="bold" fill="#0f172a">${row[0]}</text>
    <text x="275" y="${284 + i * 50}" font-size="14" fill="#1e3a8a">${row[1]}</text>
    <text x="368" y="${284 + i * 50}" font-size="14" fill="#dc2626" font-weight="bold">${row[2]}</text>
    <text x="458" y="${284 + i * 50}" font-size="14" fill="#334155">${row[3]}</text>
    <text x="535" y="${284 + i * 50}" font-size="13" fill="#6d28d9" font-weight="bold">${row[4]}</text>`).join('')}
  <rect x="60" y="476" width="600" height="96" rx="10" fill="#f5f3ff" stroke="#ddd6fe"/>
  <text x="82" y="508" font-size="14" font-weight="bold" fill="#5b21b6">SNOWBALL: 38 mos ($6,593 int)  vs.  AVALANCHE: 34 mos ($4,775 int)</text>
  <text x="82" y="538" font-size="15" fill="#1e293b">Total Attack Budget: <tspan font-weight="bold" fill="#1d4ed8">$1,360 / mo</tspan>   ·   Weighted APR: <tspan font-weight="bold" fill="#dc2626">12.66%</tspan></text>
  <!-- Right Payoff Chart -->
  <rect x="688" y="220" width="450" height="352" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="712" y="252" font-size="14" font-weight="bold" fill="#0f172a">Projected Balance Payoff Curve</text>
  <line x1="730" y1="280" x2="730" y2="510" stroke="#94a3b8" stroke-width="1.5"/>
  <line x1="730" y1="510" x2="1105" y2="510" stroke="#94a3b8" stroke-width="1.5"/>
  <polyline fill="none" stroke="#6d28d9" stroke-width="4" points="730,295 795,332 860,375 925,418 990,462 1055,498 1100,510"/>
  <polyline fill="none" stroke="#047857" stroke-width="3" stroke-dasharray="8,5" points="730,295 795,326 860,368 925,410 990,454 1038,494 1072,510"/>
  <text x="730" y="536" font-size="11" fill="#64748b">Mo 1</text>
  <text x="900" y="536" font-size="11" fill="#64748b">Mo 19</text>
  <text x="1065" y="536" font-size="11" fill="#64748b">Mo 38</text>
  <circle cx="755" cy="555" r="5" fill="#6d28d9"/><text x="767" y="559" font-size="12" fill="#334155">Snowball (Smallest Balance)</text>
  <circle cx="955" cy="555" r="5" fill="#047857"/><text x="967" y="559" font-size="12" fill="#334155">Avalanche (Highest APR)</text>
  <text x="600" y="638" font-size="12" fill="#64748b" text-anchor="middle">100% Free Excel (.xlsx) &amp; Google Sheets Compatible · Built-In Payoff Waterfalls · AmericaCalculator.com</text>
</svg>`
  );
}

async function main() {
  await buildRentalSpreadsheet();
  await buildRenovationSpreadsheet();
  await buildFreelancerSpreadsheet();
  await buildDebtSpreadsheet();
  buildPreviews();
  console.log('Generated 4 formula-driven 2027 .xlsx templates + 4 SVG/PNG preview screenshots.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
