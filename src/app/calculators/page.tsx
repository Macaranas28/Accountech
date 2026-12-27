'use client';

import React, { useState } from 'react';
import { Calculator, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import type { CalculatorId, CalculatorResult } from '@/lib/accounting-calculators';

interface FieldDef {
  key: string;
  label: string;
  type?: 'number' | 'select';
  defaultValue: string | number;
  options?: Array<{ value: string; label: string }>;
}

const CALC_CATALOG: Array<{ id: CalculatorId; name: string; group: string; fields: FieldDef[] }> = [
  {
    id: 'accounting_equation',
    name: 'Accounting Equation',
    group: 'Core',
    fields: [
      { key: 'solveFor', label: 'Solve For', type: 'select', defaultValue: 'assets', options: [{ value: 'assets', label: 'Assets' }, { value: 'liabilities', label: 'Liabilities' }, { value: 'equity', label: 'Equity' }] },
      { key: 'assets', label: 'Assets (₱)', defaultValue: 1100000 },
      { key: 'liabilities', label: 'Liabilities (₱)', defaultValue: 420000 },
      { key: 'equity', label: 'Equity (₱)', defaultValue: 680000 },
    ],
  },
  {
    id: 'depreciation_overview',
    name: 'Depreciation Calculator',
    group: 'PPE',
    fields: [
      { key: 'cost', label: 'Asset Cost (₱)', defaultValue: 500000 },
      { key: 'salvageValue', label: 'Residual Value (₱)', defaultValue: 50000 },
      { key: 'usefulLife', label: 'Useful Life (years)', defaultValue: 5 },
    ],
  },
  {
    id: 'straight_line',
    name: 'Straight-Line Depreciation',
    group: 'PPE',
    fields: [
      { key: 'cost', label: 'Asset Cost (₱)', defaultValue: 600000 },
      { key: 'salvageValue', label: 'Residual Value (₱)', defaultValue: 60000 },
      { key: 'usefulLife', label: 'Useful Life (years)', defaultValue: 6 },
    ],
  },
  {
    id: 'declining_balance',
    name: 'Declining Balance Depreciation',
    group: 'PPE',
    fields: [
      { key: 'cost', label: 'Asset Cost (₱)', defaultValue: 500000 },
      { key: 'salvageValue', label: 'Residual Value (₱)', defaultValue: 50000 },
      { key: 'usefulLife', label: 'Useful Life (years)', defaultValue: 5 },
      { key: 'factor', label: 'Factor (2 = Double-Declining)', defaultValue: 2 },
    ],
  },
  {
    id: 'break_even',
    name: 'Break-Even Point',
    group: 'MAS / CVP',
    fields: [
      { key: 'fixedCosts', label: 'Total Fixed Costs (₱)', defaultValue: 180000 },
      { key: 'sellingPrice', label: 'Selling Price per Unit (₱)', defaultValue: 150 },
      { key: 'variableCost', label: 'Variable Cost per Unit (₱)', defaultValue: 60 },
    ],
  },
  {
    id: 'cvp',
    name: 'Cost-Volume-Profit (CVP)',
    group: 'MAS / CVP',
    fields: [
      { key: 'fixedCosts', label: 'Fixed Costs (₱)', defaultValue: 250000 },
      { key: 'targetProfit', label: 'Target Profit (₱)', defaultValue: 100000 },
      { key: 'sellingPrice', label: 'Selling Price (₱)', defaultValue: 200 },
      { key: 'variableCost', label: 'Variable Cost (₱)', defaultValue: 120 },
      { key: 'actualUnits', label: 'Actual/Budgeted Units (optional)', defaultValue: 5500 },
    ],
  },
  {
    id: 'contribution_margin',
    name: 'Contribution Margin',
    group: 'MAS / CVP',
    fields: [
      { key: 'sales', label: 'Total Sales (₱)', defaultValue: 800000 },
      { key: 'variableCosts', label: 'Total Variable Costs (₱)', defaultValue: 480000 },
      { key: 'units', label: 'Units Sold', defaultValue: 4000 },
    ],
  },
  {
    id: 'gross_profit',
    name: 'Gross Profit Calculator',
    group: 'Profitability',
    fields: [
      { key: 'netSales', label: 'Net Sales (₱)', defaultValue: 950000 },
      { key: 'cogs', label: 'Cost of Goods Sold (₱)', defaultValue: 570000 },
    ],
  },
  {
    id: 'net_income',
    name: 'Net Income Calculator',
    group: 'Profitability',
    fields: [
      { key: 'revenue', label: 'Revenue (₱)', defaultValue: 1000000 },
      { key: 'cogs', label: 'COGS (₱)', defaultValue: 400000 },
      { key: 'operatingExpenses', label: 'Operating Expenses (₱)', defaultValue: 200000 },
      { key: 'otherIncome', label: 'Other Income (₱)', defaultValue: 0 },
      { key: 'interestExpense', label: 'Interest Expense (₱)', defaultValue: 0 },
      { key: 'taxRate', label: 'PH Tax Rate % (CREATE: 25 or 20)', defaultValue: 25 },
    ],
  },
  {
    id: 'profit_margin',
    name: 'Profit Margin',
    group: 'Profitability',
    fields: [
      { key: 'netIncome', label: 'Net Income (₱)', defaultValue: 180000 },
      { key: 'revenue', label: 'Net Sales / Revenue (₱)', defaultValue: 1200000 },
    ],
  },
  {
    id: 'current_ratio',
    name: 'Current Ratio',
    group: 'Ratios',
    fields: [
      { key: 'currentAssets', label: 'Current Assets (₱)', defaultValue: 500000 },
      { key: 'currentLiabilities', label: 'Current Liabilities (₱)', defaultValue: 250000 },
    ],
  },
  {
    id: 'quick_ratio',
    name: 'Quick Ratio',
    group: 'Ratios',
    fields: [
      { key: 'cash', label: 'Cash (₱)', defaultValue: 80000 },
      { key: 'marketableSecurities', label: 'Marketable Securities (₱)', defaultValue: 20000 },
      { key: 'receivables', label: 'Net Receivables (₱)', defaultValue: 120000 },
      { key: 'currentLiabilities', label: 'Current Liabilities (₱)', defaultValue: 200000 },
    ],
  },
  {
    id: 'inventory_valuation',
    name: 'Inventory Valuation',
    group: 'Inventory',
    fields: [
      { key: 'begUnits', label: 'Beginning Units', defaultValue: 100 },
      { key: 'begCost', label: 'Beginning Unit Cost (₱)', defaultValue: 50 },
      { key: 'p1Units', label: 'Purchase 1 Units', defaultValue: 200 },
      { key: 'p1Cost', label: 'Purchase 1 Unit Cost (₱)', defaultValue: 55 },
      { key: 'p2Units', label: 'Purchase 2 Units', defaultValue: 150 },
      { key: 'p2Cost', label: 'Purchase 2 Unit Cost (₱)', defaultValue: 60 },
      { key: 'unitsSold', label: 'Total Units Sold', defaultValue: 250 },
    ],
  },
  {
    id: 'fifo',
    name: 'FIFO (PAS 2)',
    group: 'Inventory',
    fields: [
      { key: 'begUnits', label: 'Beginning Units', defaultValue: 100 },
      { key: 'begCost', label: 'Beginning Unit Cost (₱)', defaultValue: 50 },
      { key: 'p1Units', label: 'Purchase 1 Units', defaultValue: 200 },
      { key: 'p1Cost', label: 'Purchase 1 Unit Cost (₱)', defaultValue: 55 },
      { key: 'p2Units', label: 'Purchase 2 Units', defaultValue: 150 },
      { key: 'p2Cost', label: 'Purchase 2 Unit Cost (₱)', defaultValue: 60 },
      { key: 'unitsSold', label: 'Total Units Sold', defaultValue: 250 },
    ],
  },
  {
    id: 'weighted_average',
    name: 'Weighted Average (PAS 2)',
    group: 'Inventory',
    fields: [
      { key: 'begUnits', label: 'Beginning Units', defaultValue: 100 },
      { key: 'begCost', label: 'Beginning Unit Cost (₱)', defaultValue: 50 },
      { key: 'p1Units', label: 'Purchase 1 Units', defaultValue: 200 },
      { key: 'p1Cost', label: 'Purchase 1 Unit Cost (₱)', defaultValue: 55 },
      { key: 'p2Units', label: 'Purchase 2 Units', defaultValue: 150 },
      { key: 'p2Cost', label: 'Purchase 2 Unit Cost (₱)', defaultValue: 60 },
      { key: 'unitsSold', label: 'Total Units Sold', defaultValue: 250 },
    ],
  },
  {
    id: 'present_value',
    name: 'Present Value',
    group: 'TVM',
    fields: [
      { key: 'mode', label: 'Cash Flow Type', type: 'select', defaultValue: 'lump_sum', options: [{ value: 'lump_sum', label: 'Lump Sum' }, { value: 'annuity', label: 'Ordinary Annuity' }] },
      { key: 'futureValue', label: 'Future Value / Payment (₱)', defaultValue: 100000 },
      { key: 'rate', label: 'Interest Rate per Period (%)', defaultValue: 10 },
      { key: 'periods', label: 'Number of Periods (n)', defaultValue: 3 },
    ],
  },
  {
    id: 'future_value',
    name: 'Future Value',
    group: 'TVM',
    fields: [
      { key: 'mode', label: 'Cash Flow Type', type: 'select', defaultValue: 'lump_sum', options: [{ value: 'lump_sum', label: 'Lump Sum' }, { value: 'annuity', label: 'Ordinary Annuity' }] },
      { key: 'presentValue', label: 'Present Value / Payment (₱)', defaultValue: 100000 },
      { key: 'rate', label: 'Interest Rate per Period (%)', defaultValue: 10 },
      { key: 'periods', label: 'Number of Periods (n)', defaultValue: 3 },
    ],
  },
];

export default function CalculatorsPage() {
  const [selectedId, setSelectedId] = useState<CalculatorId>('straight_line');
  const active = CALC_CATALOG.find((c) => c.id === selectedId) ?? CALC_CATALOG[0];
  const [formValues, setFormValues] = useState<Record<string, Record<string, string | number>>>({});
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [calculating, setCalculating] = useState(false);

  const currentInputs = formValues[active.id] ?? Object.fromEntries(active.fields.map((f) => [f.key, f.defaultValue]));

  const updateField = (key: string, val: string) => {
    setFormValues((prev) => ({
      ...prev,
      [active.id]: { ...currentInputs, [key]: val },
    }));
  };

  const handleCompute = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const res = await fetch('/api/calculators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ calculatorId: active.id, inputs: currentInputs }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Invalid calculation inputs.');
        return;
      }
      setResult(data.result);
    } finally {
      setCalculating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Accounting Calculator Center</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            17 verified deterministic calculators displaying formula, substitution, step-by-step computation, schedules, and proof checks.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-4">
          {/* Sidebar List */}
          <Card className="p-3 lg:col-span-1 max-h-[700px] overflow-y-auto space-y-1">
            {CALC_CATALOG.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedId(c.id);
                  setResult(null);
                }}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors flex items-center justify-between ${
                  selectedId === c.id ? 'bg-gold-500 text-white font-semibold' : 'text-[#1F2937] hover:bg-gold-50'
                }`}
              >
                <span className="truncate">{c.name}</span>
                <span className={`text-[9px] uppercase ${selectedId === c.id ? 'text-gold-100' : 'text-muted-foreground'}`}>
                  {c.group}
                </span>
              </button>
            ))}
          </Card>

          {/* Input + Result Panel */}
          <div className="lg:col-span-3 space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Calculator className="h-4 w-4 text-gold-500" />
                  {active.name}
                </CardTitle>
                <CardDescription>Enter values below to compute deterministic step-by-step results</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCompute} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {active.fields.map((f) => (
                      <div key={f.key} className="space-y-1">
                        <Label>{f.label}</Label>
                        {f.type === 'select' && f.options ? (
                          <select
                            value={String(currentInputs[f.key] ?? f.defaultValue)}
                            onChange={(e) => updateField(f.key, e.target.value)}
                            className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs"
                          >
                            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        ) : (
                          <Input
                            type="number"
                            step="any"
                            value={String(currentInputs[f.key] ?? f.defaultValue)}
                            onChange={(e) => updateField(f.key, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <Button type="submit" disabled={calculating}>
                    {calculating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
                    Compute Step-by-Step
                  </Button>
                </form>
              </CardContent>
            </Card>

            {result && (
              <Card className="animate-fade-in">
                <CardHeader className="bg-[#1F2937] text-white rounded-t-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Badge className="bg-white/15 text-white border-white/20">Verified Result</Badge>
                      <CardTitle className="text-white text-lg mt-1">{result.title}</CardTitle>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">
                      {result.formattedResult}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-5 space-y-4 text-xs">
                  {result.secondaryMetrics && result.secondaryMetrics.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-3">
                      {result.secondaryMetrics.map((m) => (
                        <div key={m.label} className="rounded-lg bg-gold-50 border border-border/80 p-3">
                          <div className="text-[11px] text-muted-foreground">{m.label}</div>
                          <div className="text-sm font-bold text-[#1F2937] font-mono mt-0.5">{m.value}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-gold-50/60 border border-gold-100 p-3">
                      <div className="font-semibold text-[#1F2937] mb-1">Formula</div>
                      <div className="font-mono text-gold-700">{result.formula}</div>
                    </div>
                    <div className="rounded-lg bg-gold-50/60 border border-gold-100 p-3">
                      <div className="font-semibold text-[#1F2937] mb-1">Substitution</div>
                      <div className="font-mono text-gold-700">{result.substitution}</div>
                    </div>
                  </div>

                  <div>
                    <div className="font-semibold text-[#1F2937] mb-1.5">Computation Steps</div>
                    <ol className="list-decimal list-inside space-y-1 text-foreground leading-relaxed">
                      {result.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </div>

                  {result.table && (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-xs">
                        <thead className="bg-gold-50 text-[#1F2937]">
                          <tr>
                            {result.table.headers.map((h) => (
                              <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {result.table.rows.map((r, ri) => (
                            <tr key={ri}>
                              {r.map((cell, ci) => (
                                <td key={ci} className={`px-3 py-2 font-mono tabular-nums ${ci === 0 ? 'font-semibold text-[#1F2937]' : ''}`}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="rounded-lg bg-gold-50 border border-border/80 p-3 text-foreground">
                    <strong>Explanation:</strong> {result.explanation}
                  </div>
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-emerald-900 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{result.verification}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
