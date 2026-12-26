import { formatNumber, formatPHP, round2, round4 } from '@/lib/utils';

export interface CalculatorResult {
  title: string;
  formula: string;
  substitution: string;
  steps: string[];
  result: number;
  formattedResult: string;
  secondaryMetrics?: Array<{ label: string; value: string }>;
  table?: { headers: string[]; rows: Array<Array<string | number>> };
  explanation: string;
  verification: string;
}

export interface InventoryLayer {
  label: string;
  units: number;
  unitCost: number;
}

export const CALCULATOR_IDS = [
  'accounting_equation',
  'depreciation_overview',
  'straight_line',
  'declining_balance',
  'break_even',
  'gross_profit',
  'net_income',
  'current_ratio',
  'quick_ratio',
  'inventory_valuation',
  'fifo',
  'weighted_average',
  'present_value',
  'future_value',
  'cvp',
  'contribution_margin',
  'profit_margin',
] as const;

export type CalculatorId = (typeof CALCULATOR_IDS)[number];

function n(v: unknown, fallback = 0): number {
  const num = Number(v);
  return Number.isFinite(num) ? num : fallback;
}

export function runCalculator(id: CalculatorId, inputs: Record<string, unknown>): CalculatorResult {
  switch (id) {
    case 'accounting_equation': {
      const solveFor = String(inputs.solveFor || 'assets');
      const assets = n(inputs.assets);
      const liabilities = n(inputs.liabilities);
      const equity = n(inputs.equity);

      if (solveFor === 'liabilities') {
        const res = round2(assets - equity);
        return {
          title: 'Accounting Equation — Total Liabilities',
          formula: 'Liabilities = Assets − Equity',
          substitution: `Liabilities = ${formatPHP(assets)} − ${formatPHP(equity)}`,
          steps: [
            'Start from the basic accounting equation: Assets = Liabilities + Equity.',
            'Subtract Equity from both sides to isolate Liabilities.',
            `${formatPHP(assets)} − ${formatPHP(equity)} = ${formatPHP(res)}.`,
          ],
          result: res,
          formattedResult: formatPHP(res),
          explanation: 'Liabilities represent present obligations of the entity arising from past events (Revised Conceptual Framework, PH).',
          verification: `Check: Liabilities (${formatPHP(res)}) + Equity (${formatPHP(equity)}) = ${formatPHP(res + equity)} = Assets.`,
        };
      }
      if (solveFor === 'equity') {
        const res = round2(assets - liabilities);
        return {
          title: 'Accounting Equation — Total Equity',
          formula: 'Equity = Assets − Liabilities',
          substitution: `Equity = ${formatPHP(assets)} − ${formatPHP(liabilities)}`,
          steps: [
            'Start from Assets = Liabilities + Equity.',
            'Subtract Liabilities from both sides to isolate Equity (net assets).',
            `${formatPHP(assets)} − ${formatPHP(liabilities)} = ${formatPHP(res)}.`,
          ],
          result: res,
          formattedResult: formatPHP(res),
          explanation: 'Equity is the residual interest in the assets of the entity after deducting all its liabilities.',
          verification: `Check: Liabilities (${formatPHP(liabilities)}) + Equity (${formatPHP(res)}) = ${formatPHP(liabilities + res)} = Assets.`,
        };
      }
      const res = round2(liabilities + equity);
      return {
        title: 'Accounting Equation — Total Assets',
        formula: 'Assets = Liabilities + Equity',
        substitution: `Assets = ${formatPHP(liabilities)} + ${formatPHP(equity)}`,
        steps: [
          'Apply the fundamental accounting equation.',
          'Add Total Liabilities and Total Equity.',
          `${formatPHP(liabilities)} + ${formatPHP(equity)} = ${formatPHP(res)}.`,
        ],
        result: res,
        formattedResult: formatPHP(res),
        explanation: 'Every economic resource controlled by the entity (Asset) is financed by creditors (Liabilities) or owners (Equity).',
        verification: `Check: Assets (${formatPHP(res)}) − Liabilities (${formatPHP(liabilities)}) = Equity (${formatPHP(res - liabilities)}).`,
      };
    }

    case 'straight_line':
    case 'depreciation_overview': {
      const cost = n(inputs.cost);
      const salvage = n(inputs.salvageValue);
      const life = Math.max(1, n(inputs.usefulLife, 1));
      const depreciableAmount = round2(Math.max(0, cost - salvage));
      const annual = round2(depreciableAmount / life);
      const monthly = round2(annual / 12);
      const rows: Array<Array<string | number>> = [];
      let accum = 0;
      for (let yr = 1; yr <= Math.min(life, 30); yr++) {
        const exp = yr === life ? round2(depreciableAmount - accum) : annual;
        accum = round2(accum + exp);
        const nbv = round2(cost - accum);
        rows.push([yr, formatPHP(exp), formatPHP(accum), formatPHP(nbv)]);
      }
      return {
        title: 'Straight-Line Depreciation (PAS 16)',
        formula: 'Annual Depreciation = (Cost − Residual Value) ÷ Useful Life',
        substitution: `Annual Depreciation = (${formatPHP(cost)} − ${formatPHP(salvage)}) ÷ ${life} years`,
        steps: [
          `Compute depreciable amount: ${formatPHP(cost)} − ${formatPHP(salvage)} = ${formatPHP(depreciableAmount)}.`,
          `Divide by estimated useful life (${life} yrs): ${formatPHP(depreciableAmount)} ÷ ${life} = ${formatPHP(annual)}/yr.`,
          `Monthly depreciation: ${formatPHP(annual)} ÷ 12 = ${formatPHP(monthly)}/mo.`,
        ],
        result: annual,
        formattedResult: `${formatPHP(annual)} / yr`,
        secondaryMetrics: [
          { label: 'Depreciable Amount', value: formatPHP(depreciableAmount) },
          { label: 'Monthly Expense', value: formatPHP(monthly) },
          { label: 'SL Rate', value: `${round2((1 / life) * 100)}%` },
        ],
        table: { headers: ['Year', 'Depreciation Expense', 'Accumulated Depreciation', 'Carrying Amount'], rows },
        explanation: 'Under PAS 16, straight-line depreciation allocates the depreciable amount evenly over the asset’s useful life.',
        verification: `Check: Ending carrying amount equals residual value (${formatPHP(salvage)}) after ${life} years.`,
      };
    }

    case 'declining_balance': {
      const cost = n(inputs.cost);
      const salvage = n(inputs.salvageValue);
      const life = Math.max(1, n(inputs.usefulLife, 5));
      const factor = Math.max(1, n(inputs.factor, 2)); // 2 = Double-Declining
      const rate = round4(factor / life);
      let bv = cost;
      let accum = 0;
      const rows: Array<Array<string | number>> = [];
      let firstYearExp = 0;
      for (let yr = 1; yr <= Math.min(life, 30); yr++) {
        let exp = round2(bv * rate);
        if (bv - exp < salvage) exp = round2(Math.max(0, bv - salvage));
        if (yr === 1) firstYearExp = exp;
        accum = round2(accum + exp);
        bv = round2(cost - accum);
        rows.push([yr, formatPHP(exp), formatPHP(accum), formatPHP(bv)]);
      }
      return {
        title: `${factor === 2 ? 'Double-' : ''}Declining Balance Depreciation`,
        formula: 'Annual Depreciation = Beginning Carrying Amount × (Factor ÷ Useful Life)',
        substitution: `Rate = ${factor} ÷ ${life} = ${round2(rate * 100)}% | Year 1 = ${formatPHP(cost)} × ${round2(rate * 100)}%`,
        steps: [
          `Compute declining balance rate: ${factor} ÷ ${life} = ${round2(rate * 100)}%.`,
          `Year 1 ignores residual value in the base: ${formatPHP(cost)} × ${round2(rate * 100)}% = ${formatPHP(firstYearExp)}.`,
          `Cap depreciation in later years so carrying amount never falls below residual value (${formatPHP(salvage)}).`,
        ],
        result: firstYearExp,
        formattedResult: `${formatPHP(firstYearExp)} (Year 1)`,
        secondaryMetrics: [
          { label: 'Annual Rate', value: `${round2(rate * 100)}%` },
          { label: 'Total Depreciated', value: formatPHP(accum) },
          { label: 'Ending Carrying Amount', value: formatPHP(bv) },
        ],
        table: { headers: ['Year', 'Depreciation Expense', 'Accumulated Depreciation', 'Carrying Amount'], rows },
        explanation: 'Accelerated depreciation recognizes higher expense in earlier years when the asset provides greater economic benefit.',
        verification: `Check: Cost (${formatPHP(cost)}) − Total Accumulated (${formatPHP(accum)}) = Ending BV (${formatPHP(bv)} ≥ ${formatPHP(salvage)}).`,
      };
    }

    case 'break_even': {
      const fixedCosts = n(inputs.fixedCosts);
      const price = n(inputs.sellingPrice);
      const variableCost = n(inputs.variableCost);
      const cmUnit = round2(price - variableCost);
      if (cmUnit <= 0) {
        throw new Error('Selling price per unit must exceed variable cost per unit to compute break-even point.');
      }
      const cmRatio = round4(cmUnit / price);
      const bepUnits = round2(fixedCosts / cmUnit);
      const bepPesos = round2(fixedCosts / cmRatio);
      return {
        title: 'Break-Even Point Analysis (CVP)',
        formula: 'BEP (Units) = Fixed Costs ÷ (Selling Price − Variable Cost)',
        substitution: `BEP = ${formatPHP(fixedCosts)} ÷ (${formatPHP(price)} − ${formatPHP(variableCost)})`,
        steps: [
          `Contribution Margin per Unit = ${formatPHP(price)} − ${formatPHP(variableCost)} = ${formatPHP(cmUnit)}.`,
          `Contribution Margin Ratio = ${formatPHP(cmUnit)} ÷ ${formatPHP(price)} = ${round2(cmRatio * 100)}%.`,
          `BEP (Units) = ${formatPHP(fixedCosts)} ÷ ${formatPHP(cmUnit)} = ${formatNumber(bepUnits, 2)} units.`,
          `BEP (Sales) = ${formatPHP(fixedCosts)} ÷ ${round4(cmRatio)} = ${formatPHP(bepPesos)}.`,
        ],
        result: bepUnits,
        formattedResult: `${formatNumber(bepUnits, 2)} units`,
        secondaryMetrics: [
          { label: 'BEP in Sales (PHP)', value: formatPHP(bepPesos) },
          { label: 'Unit Contribution Margin', value: formatPHP(cmUnit) },
          { label: 'CM Ratio', value: `${round2(cmRatio * 100)}%` },
        ],
        explanation: 'At the break-even point, total contribution margin exactly covers fixed costs, producing zero operating income.',
        verification: `Check: (${formatNumber(bepUnits, 2)} × ${formatPHP(cmUnit)}) − ${formatPHP(fixedCosts)} = ${formatPHP(round2(bepUnits * cmUnit - fixedCosts))}.`,
      };
    }

    case 'cvp': {
      const fixedCosts = n(inputs.fixedCosts);
      const targetProfit = n(inputs.targetProfit);
      const price = n(inputs.sellingPrice);
      const vc = n(inputs.variableCost);
      const actualUnits = n(inputs.actualUnits, 0);
      const cmUnit = round2(price - vc);
      if (cmUnit <= 0) throw new Error('Selling price must exceed variable cost per unit.');
      const cmRatio = round4(cmUnit / price);
      const requiredUnits = round2((fixedCosts + targetProfit) / cmUnit);
      const requiredSales = round2(requiredUnits * price);
      const bepUnits = round2(fixedCosts / cmUnit);
      const mosUnits = actualUnits > 0 ? round2(actualUnits - bepUnits) : 0;
      const mosRatio = actualUnits > 0 ? round2((mosUnits / actualUnits) * 100) : 0;
      return {
        title: 'Cost-Volume-Profit (CVP) Target Profit',
        formula: 'Required Units = (Fixed Costs + Target Profit) ÷ Unit CM',
        substitution: `Required Units = (${formatPHP(fixedCosts)} + ${formatPHP(targetProfit)}) ÷ ${formatPHP(cmUnit)}`,
        steps: [
          `Unit Contribution Margin = ${formatPHP(price)} − ${formatPHP(vc)} = ${formatPHP(cmUnit)} (${round2(cmRatio * 100)}%).`,
          `Total Needed CM = ${formatPHP(fixedCosts)} + ${formatPHP(targetProfit)} = ${formatPHP(fixedCosts + targetProfit)}.`,
          `Required Sales Volume = ${formatNumber(requiredUnits, 2)} units (${formatPHP(requiredSales)}).`,
          ...(actualUnits > 0
            ? [`Margin of Safety = ${formatNumber(actualUnits, 0)} − ${formatNumber(bepUnits, 2)} = ${formatNumber(mosUnits, 2)} units (${mosRatio}%).`]
            : []),
        ],
        result: requiredUnits,
        formattedResult: `${formatNumber(requiredUnits, 2)} units`,
        secondaryMetrics: [
          { label: 'Required Sales', value: formatPHP(requiredSales) },
          { label: 'BEP Units', value: formatNumber(bepUnits, 2) },
          { label: 'CM Ratio', value: `${round2(cmRatio * 100)}%` },
          ...(actualUnits > 0 ? [{ label: 'Margin of Safety', value: `${mosRatio}%` }] : []),
        ],
        explanation: 'CVP modeling measures how sales volume, unit price, variable cost, and fixed costs interact to determine operating profit.',
        verification: `Check: Total CM (${formatPHP(round2(requiredUnits * cmUnit))}) − Fixed Costs (${formatPHP(fixedCosts)}) = ${formatPHP(round2(requiredUnits * cmUnit - fixedCosts))}.`,
      };
    }

    case 'contribution_margin': {
      const sales = n(inputs.sales);
      const variableCosts = n(inputs.variableCosts);
      const units = Math.max(1, n(inputs.units, 1));
      const cmTotal = round2(sales - variableCosts);
      const cmUnit = round2(cmTotal / units);
      const cmRatio = sales > 0 ? round2((cmTotal / sales) * 100) : 0;
      return {
        title: 'Contribution Margin Analysis',
        formula: 'CM = Sales − Variable Costs | CM Ratio = (CM ÷ Sales) × 100%',
        substitution: `CM = ${formatPHP(sales)} − ${formatPHP(variableCosts)}`,
        steps: [
          `Total Contribution Margin = ${formatPHP(sales)} − ${formatPHP(variableCosts)} = ${formatPHP(cmTotal)}.`,
          `Unit Contribution Margin = ${formatPHP(cmTotal)} ÷ ${units} units = ${formatPHP(cmUnit)}.`,
          `CM Ratio = ${formatPHP(cmTotal)} ÷ ${formatPHP(sales)} = ${cmRatio}%.`,
        ],
        result: cmTotal,
        formattedResult: formatPHP(cmTotal),
        secondaryMetrics: [
          { label: 'Unit CM', value: formatPHP(cmUnit) },
          { label: 'CM Ratio', value: `${cmRatio}%` },
          { label: 'Variable Cost Ratio', value: `${round2(100 - cmRatio)}%` },
        ],
        explanation: 'Contribution margin is the revenue remaining after deducting variable costs, available to cover fixed costs and generate profit.',
        verification: `Check: CM Ratio (${cmRatio}%) + VC Ratio (${round2(100 - cmRatio)}%) = 100%.`,
      };
    }

    case 'gross_profit': {
      const netSales = n(inputs.netSales);
      const cogs = n(inputs.cogs);
      const gp = round2(netSales - cogs);
      const gpRate = netSales > 0 ? round2((gp / netSales) * 100) : 0;
      const markupOnCost = cogs > 0 ? round2((gp / cogs) * 100) : 0;
      return {
        title: 'Gross Profit & Margin Calculator',
        formula: 'Gross Profit = Net Sales − Cost of Goods Sold',
        substitution: `Gross Profit = ${formatPHP(netSales)} − ${formatPHP(cogs)}`,
        steps: [
          `Subtract COGS from Net Sales: ${formatPHP(netSales)} − ${formatPHP(cogs)} = ${formatPHP(gp)}.`,
          `Gross Profit Rate (on Sales) = ${formatPHP(gp)} ÷ ${formatPHP(netSales)} = ${gpRate}%.`,
          `Markup Rate (on Cost) = ${formatPHP(gp)} ÷ ${formatPHP(cogs)} = ${markupOnCost}%.`,
        ],
        result: gp,
        formattedResult: formatPHP(gp),
        secondaryMetrics: [
          { label: 'GP Rate (on Sales)', value: `${gpRate}%` },
          { label: 'Markup (on Cost)', value: `${markupOnCost}%` },
        ],
        explanation: 'Gross profit reflects core merchandising profitability before operating expenses, interest, and income taxes.',
        verification: `Check: COGS (${formatPHP(cogs)}) + Gross Profit (${formatPHP(gp)}) = Net Sales (${formatPHP(netSales)}).`,
      };
    }

    case 'net_income': {
      const revenue = n(inputs.revenue);
      const cogs = n(inputs.cogs);
      const opex = n(inputs.operatingExpenses);
      const otherIncome = n(inputs.otherIncome);
      const interest = n(inputs.interestExpense);
      const taxRate = n(inputs.taxRate, 25); // PH CREATE Act default corporate rate 25%
      const gp = round2(revenue - cogs);
      const opIncome = round2(gp - opex);
      const ebt = round2(opIncome + otherIncome - interest);
      const tax = ebt > 0 ? round2(ebt * (taxRate / 100)) : 0;
      const ni = round2(ebt - tax);
      return {
        title: 'Net Income Calculator (Multi-Step)',
        formula: 'Net Income = Revenue − COGS − OpEx + Other Income − Interest − Tax',
        substitution: `EBT = ${formatPHP(ebt)}, Tax (${taxRate}%) = ${formatPHP(tax)}`,
        steps: [
          `Gross Profit = ${formatPHP(revenue)} − ${formatPHP(cogs)} = ${formatPHP(gp)}.`,
          `Operating Income = ${formatPHP(gp)} − ${formatPHP(opex)} = ${formatPHP(opIncome)}.`,
          `Income Before Tax = ${formatPHP(opIncome)} + ${formatPHP(otherIncome)} − ${formatPHP(interest)} = ${formatPHP(ebt)}.`,
          `Income Tax Expense (${taxRate}%) = ${formatPHP(tax)}.`,
          `Net Income = ${formatPHP(ebt)} − ${formatPHP(tax)} = ${formatPHP(ni)}.`,
        ],
        result: ni,
        formattedResult: formatPHP(ni),
        secondaryMetrics: [
          { label: 'Gross Profit', value: formatPHP(gp) },
          { label: 'Operating Income', value: formatPHP(opIncome) },
          { label: 'Income Tax', value: formatPHP(tax) },
          { label: 'Net Margin', value: `${revenue > 0 ? round2((ni / revenue) * 100) : 0}%` },
        ],
        explanation: 'Computes bottom-line profit using the default Philippine corporate income tax rate of 25% under the CREATE Act (RA 11534), editable for MSMEs (20%) or other jurisdictions.',
        verification: `Check: EBT (${formatPHP(ebt)}) − Tax (${formatPHP(tax)}) = ${formatPHP(ni)}.`,
      };
    }

    case 'profit_margin': {
      const netIncome = n(inputs.netIncome);
      const revenue = n(inputs.revenue);
      if (revenue <= 0) throw new Error('Revenue must be greater than zero.');
      const margin = round2((netIncome / revenue) * 100);
      return {
        title: 'Net Profit Margin Calculator',
        formula: 'Net Profit Margin = (Net Income ÷ Net Sales) × 100%',
        substitution: `(${formatPHP(netIncome)} ÷ ${formatPHP(revenue)}) × 100%`,
        steps: [
          `Divide Net Income by Net Sales: ${round4(netIncome / revenue)}.`,
          `Convert to percentage: ${round4(netIncome / revenue)} × 100% = ${margin}%.`,
        ],
        result: margin,
        formattedResult: `${margin}%`,
        explanation: `For every ₱1.00 of revenue earned, the company retains ₱${round2(netIncome / revenue)} as net profit.`,
        verification: `Check: ${formatPHP(revenue)} × ${margin}% = ${formatPHP(round2((revenue * margin) / 100))}.`,
      };
    }

    case 'current_ratio': {
      const currentAssets = n(inputs.currentAssets);
      const currentLiabilities = n(inputs.currentLiabilities);
      if (currentLiabilities <= 0) throw new Error('Current Liabilities must be greater than zero.');
      const ratio = round2(currentAssets / currentLiabilities);
      const wc = round2(currentAssets - currentLiabilities);
      return {
        title: 'Current Ratio (Liquidity)',
        formula: 'Current Ratio = Current Assets ÷ Current Liabilities',
        substitution: `${formatPHP(currentAssets)} ÷ ${formatPHP(currentLiabilities)}`,
        steps: [
          `Divide Total Current Assets (${formatPHP(currentAssets)}) by Total Current Liabilities (${formatPHP(currentLiabilities)}).`,
          `Result = ${ratio.toFixed(2)}:1.`,
          `Net Working Capital = ${formatPHP(currentAssets)} − ${formatPHP(currentLiabilities)} = ${formatPHP(wc)}.`,
        ],
        result: ratio,
        formattedResult: `${ratio.toFixed(2)}x`,
        secondaryMetrics: [
          { label: 'Working Capital', value: formatPHP(wc) },
          { label: 'Assessment', value: ratio >= 2 ? 'Strong' : ratio >= 1 ? 'Adequate' : 'Tight Liquidity' },
        ],
        explanation: 'Measures the entity’s ability to settle short-term obligations falling due within 12 months using current assets.',
        verification: `Check: Current Liabilities (${formatPHP(currentLiabilities)}) × ${ratio.toFixed(2)} ≈ ${formatPHP(round2(currentLiabilities * ratio))}.`,
      };
    }

    case 'quick_ratio': {
      const cash = n(inputs.cash);
      const marketable = n(inputs.marketableSecurities);
      const receivables = n(inputs.receivables);
      const currentLiabilities = n(inputs.currentLiabilities);
      if (currentLiabilities <= 0) throw new Error('Current Liabilities must be greater than zero.');
      const quickAssets = round2(cash + marketable + receivables);
      const ratio = round2(quickAssets / currentLiabilities);
      return {
        title: 'Quick Ratio (Acid-Test Ratio)',
        formula: 'Quick Ratio = (Cash + Marketable Securities + Net Receivables) ÷ Current Liabilities',
        substitution: `(${formatPHP(cash)} + ${formatPHP(marketable)} + ${formatPHP(receivables)}) ÷ ${formatPHP(currentLiabilities)}`,
        steps: [
          `Sum Quick Assets (excluding inventory and prepaids): ${formatPHP(quickAssets)}.`,
          `Divide by Current Liabilities (${formatPHP(currentLiabilities)}): ${ratio.toFixed(2)}x.`,
        ],
        result: ratio,
        formattedResult: `${ratio.toFixed(2)}x`,
        secondaryMetrics: [
          { label: 'Quick Assets', value: formatPHP(quickAssets) },
          { label: 'Assessment', value: ratio >= 1 ? 'Healthy (≥ 1.0x)' : 'Below 1.0x Benchmark' },
        ],
        explanation: 'A stricter test of immediate liquidity that excludes inventory and prepaid expenses because they convert to cash more slowly.',
        verification: `Check: Quick Assets ÷ Current Liabilities = ${formatPHP(quickAssets)} ÷ ${formatPHP(currentLiabilities)} = ${ratio.toFixed(2)}.`,
      };
    }

    case 'inventory_valuation':
    case 'fifo': {
      const layers: InventoryLayer[] = Array.isArray(inputs.layers) && inputs.layers.length > 0
        ? (inputs.layers as InventoryLayer[]).map((l, i) => ({
            label: String(l.label || `Layer ${i + 1}`),
            units: Math.max(0, n(l.units)),
            unitCost: Math.max(0, n(l.unitCost)),
          }))
        : [
            { label: 'Beginning Inventory', units: n(inputs.begUnits, 100), unitCost: n(inputs.begCost, 50) },
            { label: 'Purchase 1', units: n(inputs.p1Units, 200), unitCost: n(inputs.p1Cost, 55) },
            { label: 'Purchase 2', units: n(inputs.p2Units, 150), unitCost: n(inputs.p2Cost, 60) },
          ];
      const unitsSold = Math.max(0, n(inputs.unitsSold, 250));
      const totalUnits = layers.reduce((s, l) => s + l.units, 0);
      const tgas = round2(layers.reduce((s, l) => s + l.units * l.unitCost, 0));
      const soldClamped = Math.min(unitsSold, totalUnits);

      let remainingToSell = soldClamped;
      let cogs = 0;
      const rows: Array<Array<string | number>> = [];
      for (const l of layers) {
        const take = Math.min(l.units, remainingToSell);
        const kept = l.units - take;
        remainingToSell -= take;
        const takeCost = round2(take * l.unitCost);
        cogs = round2(cogs + takeCost);
        rows.push([l.label, l.units, formatPHP(l.unitCost), take, kept, formatPHP(round2(kept * l.unitCost))]);
      }
      const endingInv = round2(tgas - cogs);
      const endingUnits = totalUnits - soldClamped;
      return {
        title: 'Inventory Valuation — FIFO (PAS 2)',
        formula: 'TGAS = Beginning Inventory + Purchases | Ending Inventory = TGAS − COGS',
        substitution: `Total Goods Available = ${totalUnits} units costing ${formatPHP(tgas)}; Sold = ${soldClamped} units`,
        steps: [
          `Compute Total Goods Available for Sale (TGAS): ${formatPHP(tgas)} (${totalUnits} units).`,
          `Under FIFO, oldest cost layers flow to COGS first (${soldClamped} units sold = ${formatPHP(cogs)}).`,
          `Ending Inventory consists of the most recent ${endingUnits} units = ${formatPHP(endingInv)}.`,
        ],
        result: endingInv,
        formattedResult: formatPHP(endingInv),
        secondaryMetrics: [
          { label: 'COGS (FIFO)', value: formatPHP(cogs) },
          { label: 'Ending Units', value: String(endingUnits) },
          { label: 'TGAS', value: formatPHP(tgas) },
        ],
        table: { headers: ['Layer', 'Units', 'Unit Cost', 'Sold', 'Ending', 'Ending Value'], rows },
        explanation: 'PAS 2 permits FIFO and Weighted Average cost formulas (LIFO is prohibited under PFRS/PAS 2).',
        verification: `Check: COGS (${formatPHP(cogs)}) + Ending Inventory (${formatPHP(endingInv)}) = TGAS (${formatPHP(tgas)}).`,
      };
    }

    case 'weighted_average': {
      const layers: InventoryLayer[] = Array.isArray(inputs.layers) && inputs.layers.length > 0
        ? (inputs.layers as InventoryLayer[]).map((l, i) => ({
            label: String(l.label || `Layer ${i + 1}`),
            units: Math.max(0, n(l.units)),
            unitCost: Math.max(0, n(l.unitCost)),
          }))
        : [
            { label: 'Beginning Inventory', units: n(inputs.begUnits, 100), unitCost: n(inputs.begCost, 50) },
            { label: 'Purchase 1', units: n(inputs.p1Units, 200), unitCost: n(inputs.p1Cost, 55) },
            { label: 'Purchase 2', units: n(inputs.p2Units, 150), unitCost: n(inputs.p2Cost, 60) },
          ];
      const unitsSold = Math.max(0, n(inputs.unitsSold, 250));
      const totalUnits = layers.reduce((s, l) => s + l.units, 0);
      if (totalUnits <= 0) throw new Error('Total units available must be greater than zero.');
      const tgas = round2(layers.reduce((s, l) => s + l.units * l.unitCost, 0));
      const waCost = round4(tgas / totalUnits);
      const soldClamped = Math.min(unitsSold, totalUnits);
      const endingUnits = totalUnits - soldClamped;
      const endingInv = round2(endingUnits * waCost);
      const cogs = round2(tgas - endingInv);
      return {
        title: 'Inventory Valuation — Weighted Average (PAS 2)',
        formula: 'Weighted Avg Unit Cost = TGAS ÷ Total Units Available',
        substitution: `${formatPHP(tgas)} ÷ ${totalUnits} units = ${formatPHP(waCost, 4)}/unit`,
        steps: [
          `Compute TGAS: ${formatPHP(tgas)} across ${totalUnits} units.`,
          `Weighted Average Unit Cost = ${formatPHP(tgas)} ÷ ${totalUnits} = ${formatPHP(waCost, 4)}.`,
          `Ending Inventory = ${endingUnits} × ${formatPHP(waCost, 4)} = ${formatPHP(endingInv)}.`,
          `COGS = ${formatPHP(tgas)} − ${formatPHP(endingInv)} = ${formatPHP(cogs)}.`,
        ],
        result: endingInv,
        formattedResult: formatPHP(endingInv),
        secondaryMetrics: [
          { label: 'Avg Unit Cost', value: formatPHP(waCost, 4) },
          { label: 'COGS', value: formatPHP(cogs) },
          { label: 'Ending Units', value: String(endingUnits) },
        ],
        explanation: 'Periodic weighted average spreads the total cost of goods available evenly across all units sold and ending inventory.',
        verification: `Check: COGS (${formatPHP(cogs)}) + Ending Inventory (${formatPHP(endingInv)}) = TGAS (${formatPHP(tgas)}).`,
      };
    }

    case 'present_value': {
      const fv = n(inputs.futureValue);
      const ratePct = n(inputs.rate);
      const r = ratePct / 100;
      const periods = Math.max(0, n(inputs.periods));
      const mode = String(inputs.mode || 'lump_sum');
      if (mode === 'annuity') {
        const pmt = n(inputs.payment || fv);
        const factor = r === 0 ? periods : (1 - Math.pow(1 + r, -periods)) / r;
        const pv = round2(pmt * factor);
        return {
          title: 'Present Value of an Ordinary Annuity',
          formula: 'PV = PMT × [(1 − (1 + r)⁻ⁿ) ÷ r]',
          substitution: `PV = ${formatPHP(pmt)} × [(1 − (1 + ${r})⁻${periods}) ÷ ${r}]`,
          steps: [
            `Discount factor = ${round4(factor)}.`,
            `PV = ${formatPHP(pmt)} × ${round4(factor)} = ${formatPHP(pv)}.`,
          ],
          result: pv,
          formattedResult: formatPHP(pv),
          secondaryMetrics: [
            { label: 'PV Factor', value: String(round4(factor)) },
            { label: 'Total Cash Flows', value: formatPHP(round2(pmt * periods)) },
            { label: 'Implied Discount', value: formatPHP(round2(pmt * periods - pv)) },
          ],
          explanation: 'Used in PFRS 16 lease liabilities, bond pricing, and installment notes receivable/payable.',
          verification: `Check: Compounding PV at ${ratePct}% while withdrawing ${formatPHP(pmt)} for ${periods} periods amortizes to ₱0.00.`,
        };
      }
      const factor = Math.pow(1 + r, -periods);
      const pv = round2(fv * factor);
      return {
        title: 'Present Value (Lump Sum)',
        formula: 'PV = FV ÷ (1 + r)ⁿ',
        substitution: `PV = ${formatPHP(fv)} ÷ (1 + ${r})^${periods}`,
        steps: [
          `Compute discount factor (1 + ${r})⁻${periods} = ${round4(factor)}.`,
          `Multiply Future Value by factor: ${formatPHP(fv)} × ${round4(factor)} = ${formatPHP(pv)}.`,
        ],
        result: pv,
        formattedResult: formatPHP(pv),
        secondaryMetrics: [
          { label: 'Discount Factor', value: String(round4(factor)) },
          { label: 'Total Discount', value: formatPHP(round2(fv - pv)) },
        ],
        explanation: 'Determines today’s equivalent value of a single future cash flow given the discount rate per period.',
        verification: `Check: ${formatPHP(pv)} × (1 + ${r})^${periods} ≈ ${formatPHP(round2(pv * Math.pow(1 + r, periods)))}.`,
      };
    }

    case 'future_value': {
      const pv = n(inputs.presentValue);
      const ratePct = n(inputs.rate);
      const r = ratePct / 100;
      const periods = Math.max(0, n(inputs.periods));
      const mode = String(inputs.mode || 'lump_sum');
      if (mode === 'annuity') {
        const pmt = n(inputs.payment || pv);
        const factor = r === 0 ? periods : (Math.pow(1 + r, periods) - 1) / r;
        const fv = round2(pmt * factor);
        return {
          title: 'Future Value of an Ordinary Annuity',
          formula: 'FV = PMT × [((1 + r)ⁿ − 1) ÷ r]',
          substitution: `FV = ${formatPHP(pmt)} × [((1 + ${r})^${periods} − 1) ÷ ${r}]`,
          steps: [
            `Compounding factor = ${round4(factor)}.`,
            `FV = ${formatPHP(pmt)} × ${round4(factor)} = ${formatPHP(fv)}.`,
          ],
          result: fv,
          formattedResult: formatPHP(fv),
          secondaryMetrics: [
            { label: 'FV Factor', value: String(round4(factor)) },
            { label: 'Total Deposits', value: formatPHP(round2(pmt * periods)) },
            { label: 'Interest Earned', value: formatPHP(round2(fv - pmt * periods)) },
          ],
          explanation: 'Projects the accumulated value of equal end-of-period deposits earning compound interest.',
          verification: `Check: Interest earned (${formatPHP(round2(fv - pmt * periods))}) + Deposits (${formatPHP(round2(pmt * periods))}) = ${formatPHP(fv)}.`,
        };
      }
      const factor = Math.pow(1 + r, periods);
      const fv = round2(pv * factor);
      return {
        title: 'Future Value (Lump Sum)',
        formula: 'FV = PV × (1 + r)ⁿ',
        substitution: `FV = ${formatPHP(pv)} × (1 + ${r})^${periods}`,
        steps: [
          `Compute compounding factor (1 + ${r})^${periods} = ${round4(factor)}.`,
          `Multiply PV by factor: ${formatPHP(pv)} × ${round4(factor)} = ${formatPHP(fv)}.`,
        ],
        result: fv,
        formattedResult: formatPHP(fv),
        secondaryMetrics: [
          { label: 'Compounding Factor', value: String(round4(factor)) },
          { label: 'Interest Earned', value: formatPHP(round2(fv - pv)) },
        ],
        explanation: 'Measures how much a present sum grows over n periods with compound interest.',
        verification: `Check: Discounting ${formatPHP(fv)} back at ${ratePct}% yields ${formatPHP(round2(fv / factor))}.`,
      };
    }
  }
}

export function verifyBankReconciliation(input: {
  bankBalance: number;
  depositsInTransit: number;
  outstandingChecks: number;
  bankErrorAdjustment: number;
  bookBalance: number;
  creditMemo: number;
  bankCharges: number;
  nsfChecks: number;
  bookErrorAdjustment: number;
}) {
  const adjustedBank = round2(
    input.bankBalance + input.depositsInTransit - input.outstandingChecks + input.bankErrorAdjustment
  );
  const adjustedBook = round2(
    input.bookBalance + input.creditMemo - input.bankCharges - input.nsfChecks + input.bookErrorAdjustment
  );
  const difference = round2(adjustedBank - adjustedBook);
  return {
    adjustedBank,
    adjustedBook,
    difference,
    isBalanced: Math.abs(difference) < 0.01,
  };
}
