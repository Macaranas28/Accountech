'use client';

import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2, XCircle } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import { formatPHP, round2 } from '@/lib/utils';
import { verifyBankReconciliation } from '@/lib/accounting-calculators';

const ACCOUNT_OPTIONS = [
  'Cash in Bank',
  'Accounts Receivable',
  'Allowance for Doubtful Accounts',
  'Merchandise Inventory',
  'Prepaid Rent',
  'Supplies',
  'Equipment',
  'Accumulated Depreciation — Equipment',
  'Accounts Payable',
  'Notes Payable',
  'Salaries Payable',
  'Unearned Service Revenue',
  'Owner’s Capital',
  'Retained Earnings',
  'Service Revenue',
  'Sales Revenue',
  'Cost of Goods Sold',
  'Depreciation Expense',
  'Salaries Expense',
  'Rent Expense',
  'Bank Service Charge Expense',
  'Interest Expense',
];

const JE_SCENARIO = {
  title: 'Purchase of Equipment on Partial Cash & Credit',
  prompt: 'On July 1, Reyes Enterprises acquired office equipment worth ₱120,000, paying ₱40,000 cash and issuing a note payable for the ₱80,000 balance.',
  explanation: 'Equipment (Asset) increases by ₱120,000 (Debit). Cash (Asset) decreases by ₱40,000 (Credit). Notes Payable (Liability) increases by ₱80,000 (Credit). Total Debits = ₱120,000 = Total Credits.',
  expectedDebits: { Equipment: 120000 },
  expectedCredits: { 'Cash in Bank': 40000, 'Notes Payable': 80000 },
};

export default function WorkspacePage() {
  const [tab, setTab] = useState<'journal' | 'trial' | 'fs' | 'bank'>('journal');

  // A. Journal Entry State
  const [jeRows, setJeRows] = useState([
    { account: 'Equipment', debit: '120000', credit: '' },
    { account: 'Cash in Bank', debit: '', credit: '40000' },
    { account: 'Notes Payable', debit: '', credit: '80000' },
  ]);
  const [jeChecked, setJeChecked] = useState<null | { balanced: boolean; exact: boolean }>(null);
  const [showJeExp, setShowJeExp] = useState(false);

  const jeDebitTotal = round2(jeRows.reduce((s, r) => s + (Number(r.debit) || 0), 0));
  const jeCreditTotal = round2(jeRows.reduce((s, r) => s + (Number(r.credit) || 0), 0));
  const jeBalanced = Math.abs(jeDebitTotal - jeCreditTotal) < 0.01 && jeDebitTotal > 0;

  const checkJE = () => {
    const actualD: Record<string, number> = {};
    const actualC: Record<string, number> = {};
    for (const r of jeRows) {
      if (Number(r.debit) > 0) actualD[r.account] = (actualD[r.account] || 0) + Number(r.debit);
      if (Number(r.credit) > 0) actualC[r.account] = (actualC[r.account] || 0) + Number(r.credit);
    }
    const exact =
      JSON.stringify(Object.entries(actualD).sort()) === JSON.stringify(Object.entries(JE_SCENARIO.expectedDebits).sort()) &&
      JSON.stringify(Object.entries(actualC).sort()) === JSON.stringify(Object.entries(JE_SCENARIO.expectedCredits).sort());
    setJeChecked({ balanced: jeBalanced, exact });
  };

  // B. Trial Balance State
  const [tbRows, setTbRows] = useState([
    { account: 'Cash in Bank', debit: '145000', credit: '' },
    { account: 'Accounts Receivable', debit: '65000', credit: '' },
    { account: 'Equipment', debit: '120000', credit: '' },
    { account: 'Accounts Payable', debit: '', credit: '50000' },
    { account: 'Owner’s Capital', debit: '', credit: '190000' },
    { account: 'Service Revenue', debit: '', credit: '110000' },
    { account: 'Rent Expense', debit: '20000', credit: '' },
  ]);
  const tbD = round2(tbRows.reduce((s, r) => s + (Number(r.debit) || 0), 0));
  const tbC = round2(tbRows.reduce((s, r) => s + (Number(r.credit) || 0), 0));
  const tbDiff = round2(tbD - tbC);

  // C. Financial Statement Builder State
  const [fsType, setFsType] = useState<'is' | 'sfp' | 'cf' | 'sce'>('is');
  const [fs, setFs] = useState({
    revenue: 850000, cogs: 420000, opex: 190000, taxRate: 25,
    cash: 180000, ar: 120000, inventory: 150000, ppe: 550000,
    ap: 140000, loans: 260000, capital: 420000, retainedEarnings: 180000,
    cfOperating: 210000, cfInvesting: -90000, cfFinancing: -40000, begCash: 100000,
    begEquity: 420000, investments: 50000, drawings: 25000,
  });
  const gp = fs.revenue - fs.cogs;
  const ebt = gp - fs.opex;
  const tax = ebt > 0 ? round2(ebt * (fs.taxRate / 100)) : 0;
  const netIncome = round2(ebt - tax);
  const totalAssets = fs.cash + fs.ar + fs.inventory + fs.ppe;
  const totalLiab = fs.ap + fs.loans;
  const totalEquity = fs.capital + fs.retainedEarnings;
  const sfpBalanced = Math.abs(totalAssets - (totalLiab + totalEquity)) < 0.01;
  const netCashChange = fs.cfOperating + fs.cfInvesting + fs.cfFinancing;
  const endCash = fs.begCash + netCashChange;
  const endEquity = fs.begEquity + fs.investments + netIncome - fs.drawings;

  // D. Bank Reconciliation State
  const [br, setBr] = useState({
    bankBalance: 185000,
    depositsInTransit: 24000,
    outstandingChecks: 38000,
    bankErrorAdjustment: 0,
    bookBalance: 168500,
    creditMemo: 7500,
    bankCharges: 500,
    nsfChecks: 4500,
    bookErrorAdjustment: 0,
  });
  const brRes = verifyBankReconciliation(br);

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Interactive Accounting Workspace</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Hands-on practice labs with automatic Debit/Credit validation, Trial Balance error detection, Financial Statements, and Bank Reconciliation proofs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['journal', 'A. Journal Entry Practice'],
            ['trial', 'B. Trial Balance Practice'],
            ['fs', 'C. Financial Statement Builder'],
            ['bank', 'D. Bank Reconciliation Practice'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id as typeof tab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                tab === id
                  ? 'bg-[#1F2937] text-white shadow-sm'
                  : 'bg-white border border-border text-foreground hover:bg-gold-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* A. JOURNAL ENTRY */}
        {tab === 'journal' && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{JE_SCENARIO.title}</CardTitle>
                  <CardDescription className="mt-1 text-foreground">{JE_SCENARIO.prompt}</CardDescription>
                </div>
                <Badge variant={jeBalanced ? 'success' : 'danger'}>
                  {jeBalanced ? 'Balanced' : 'Unbalanced'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-xs">
                  <thead className="bg-[#1F2937] text-white">
                    <tr>
                      <th className="p-2.5 text-left">Account Title</th>
                      <th className="p-2.5 text-right w-40">Debit (₱)</th>
                      <th className="p-2.5 text-right w-40">Credit (₱)</th>
                      <th className="p-2.5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {jeRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <select
                            value={row.account}
                            onChange={(e) =>
                              setJeRows((rows) => rows.map((r, i) => (i === idx ? { ...r, account: e.target.value } : r)))
                            }
                            className="h-9 w-full rounded-lg border border-border bg-white px-2 text-xs"
                          >
                            {ACCOUNT_OPTIONS.map((acc) => <option key={acc}>{acc}</option>)}
                          </select>
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            className="h-9 text-right font-mono"
                            value={row.debit}
                            onChange={(e) =>
                              setJeRows((rows) => rows.map((r, i) => (i === idx ? { ...r, debit: e.target.value } : r)))
                            }
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            className="h-9 text-right font-mono"
                            value={row.credit}
                            onChange={(e) =>
                              setJeRows((rows) => rows.map((r, i) => (i === idx ? { ...r, credit: e.target.value } : r)))
                            }
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setJeRows((rows) => rows.filter((_, i) => i !== idx))}
                            className="text-muted-foreground hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gold-50 font-bold text-[#1F2937]">
                    <tr>
                      <td className="p-2.5">Totals</td>
                      <td className="p-2.5 text-right font-mono tabular-nums">{formatPHP(jeDebitTotal)}</td>
                      <td className="p-2.5 text-right font-mono tabular-nums">{formatPHP(jeCreditTotal)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setJeRows((r) => [...r, { account: 'Cash in Bank', debit: '', credit: '' }])}>
                  <Plus className="h-3.5 w-3.5" /> Add Row
                </Button>
                <Button size="sm" onClick={checkJE}>Check Answer</Button>
                <Button size="sm" variant="secondary" onClick={() => setShowJeExp((v) => !v)}>
                  {showJeExp ? 'Hide Explanation' : 'Show Explanation'}
                </Button>
              </div>

              {jeChecked && (
                <div className={`rounded-xl border p-3 text-xs flex items-center gap-2 ${jeChecked.exact ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  {jeChecked.exact ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-amber-600" />}
                  <span>
                    {jeChecked.exact
                      ? 'Correct! Your journal entry matches the expected accounts and balanced amounts.'
                      : jeChecked.balanced
                        ? 'Your entry balances, but check the exact accounts and debit/credit amounts.'
                        : 'Entry is unbalanced! Total Debits must equal Total Credits.'}
                  </span>
                </div>
              )}

              {showJeExp && (
                <div className="rounded-xl bg-gold-50 border border-gold-100 p-3 text-xs text-[#1F2937]">
                  <strong>Explanation:</strong> {JE_SCENARIO.explanation}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* B. TRIAL BALANCE */}
        {tab === 'trial' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Unadjusted Trial Balance Validator</CardTitle>
                  <CardDescription>Edit accounts and amounts — automatically detects imbalance and transposition hints (divisible by 9).</CardDescription>
                </div>
                <Badge variant={Math.abs(tbDiff) < 0.01 ? 'success' : 'danger'}>
                  {Math.abs(tbDiff) < 0.01 ? 'In Balance' : `Out of Balance by ${formatPHP(Math.abs(tbDiff))}`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-xs">
                  <thead className="bg-[#1F2937] text-white">
                    <tr>
                      <th className="p-2.5 text-left">Account Name</th>
                      <th className="p-2.5 text-right w-40">Debit (₱)</th>
                      <th className="p-2.5 text-right w-40">Credit (₱)</th>
                      <th className="p-2.5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tbRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <Input
                            className="h-8.5 text-xs"
                            value={row.account}
                            onChange={(e) => setTbRows((rs) => rs.map((r, i) => (i === idx ? { ...r, account: e.target.value } : r)))}
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            className="h-8.5 text-right font-mono"
                            value={row.debit}
                            onChange={(e) => setTbRows((rs) => rs.map((r, i) => (i === idx ? { ...r, debit: e.target.value } : r)))}
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            className="h-8.5 text-right font-mono"
                            value={row.credit}
                            onChange={(e) => setTbRows((rs) => rs.map((r, i) => (i === idx ? { ...r, credit: e.target.value } : r)))}
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button onClick={() => setTbRows((rs) => rs.filter((_, i) => i !== idx))} className="text-muted-foreground hover:text-red-600">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gold-50 font-bold text-[#1F2937]">
                    <tr>
                      <td className="p-2.5">Trial Balance Totals</td>
                      <td className="p-2.5 text-right font-mono">{formatPHP(tbD)}</td>
                      <td className="p-2.5 text-right font-mono">{formatPHP(tbC)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button size="sm" variant="outline" onClick={() => setTbRows((r) => [...r, { account: 'New Account', debit: '', credit: '' }])}>
                  <Plus className="h-3.5 w-3.5" /> Add Account
                </Button>
                {Math.abs(tbDiff) >= 0.01 && (
                  <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                    Diagnostic Hint: Difference is {formatPHP(Math.abs(tbDiff))}.{' '}
                    {Math.abs(tbDiff) % 9 === 0
                      ? 'Divisible by 9 — check for a transposition or slide error!'
                      : `Check for a misposted item of ${formatPHP(Math.abs(tbDiff) / 2)} or omitted entry of ${formatPHP(Math.abs(tbDiff))}.`}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* C. FINANCIAL STATEMENT BUILDER */}
        {tab === 'fs' && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                {[
                  ['is', 'Income Statement'],
                  ['sfp', 'Statement of Financial Position'],
                  ['cf', 'Cash Flow Statement'],
                  ['sce', 'Changes in Equity'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setFsType(id as typeof fsType)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${fsType === id ? 'bg-gold-500 text-white' : 'bg-gold-50 text-foreground'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="grid gap-5 md:grid-cols-2">
              {fsType === 'is' && (
                <>
                  <div className="space-y-3">
                    {([['revenue', 'Net Sales / Revenue'], ['cogs', 'Cost of Goods Sold'], ['opex', 'Operating Expenses'], ['taxRate', 'Income Tax Rate (%)']] as const).map(([k, lbl]) => (
                      <div key={k} className="space-y-1">
                        <Label>{lbl}</Label>
                        <Input type="number" value={fs[k]} onChange={(e) => setFs((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-gold-50/70 p-4 text-xs space-y-2">
                    <div className="font-bold text-[#1F2937] text-sm border-b pb-2">Statement of Profit or Loss</div>
                    <div className="flex justify-between"><span>Revenue</span><span className="font-mono">{formatPHP(fs.revenue)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Less: Cost of Goods Sold</span><span className="font-mono">({formatPHP(fs.cogs)})</span></div>
                    <div className="flex justify-between font-semibold border-t pt-1"><span>Gross Profit</span><span className="font-mono">{formatPHP(gp)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Less: Operating Expenses</span><span className="font-mono">({formatPHP(fs.opex)})</span></div>
                    <div className="flex justify-between font-semibold border-t pt-1"><span>Income Before Tax</span><span className="font-mono">{formatPHP(ebt)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Income Tax ({fs.taxRate}%)</span><span className="font-mono">({formatPHP(tax)})</span></div>
                    <div className="flex justify-between text-sm font-bold text-emerald-700 border-t-2 border-[#1F2937] pt-2"><span>Net Income</span><span className="font-mono">{formatPHP(netIncome)}</span></div>
                  </div>
                </>
              )}

              {fsType === 'sfp' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {([['cash', 'Cash'], ['ar', 'Accounts Receivable'], ['inventory', 'Inventory'], ['ppe', 'PPE (Net)'], ['ap', 'Accounts Payable'], ['loans', 'Loans Payable'], ['capital', 'Share Capital'], ['retainedEarnings', 'Retained Earnings']] as const).map(([k, lbl]) => (
                      <div key={k} className="space-y-1">
                        <Label>{lbl}</Label>
                        <Input type="number" value={fs[k]} onChange={(e) => setFs((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-gold-50/70 p-4 text-xs space-y-2">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="font-bold text-[#1F2937] text-sm">Balance Sheet Check</span>
                      <Badge variant={sfpBalanced ? 'success' : 'danger'}>{sfpBalanced ? 'Balanced' : 'Diff: ' + formatPHP(totalAssets - (totalLiab + totalEquity))}</Badge>
                    </div>
                    <div className="flex justify-between font-semibold"><span>Total Assets</span><span className="font-mono">{formatPHP(totalAssets)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Total Liabilities</span><span className="font-mono">{formatPHP(totalLiab)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Total Equity</span><span className="font-mono">{formatPHP(totalEquity)}</span></div>
                    <div className="flex justify-between font-bold text-[#1F2937] border-t-2 border-[#1F2937] pt-2"><span>Liabilities + Equity</span><span className="font-mono">{formatPHP(totalLiab + totalEquity)}</span></div>
                  </div>
                </>
              )}

              {fsType === 'cf' && (
                <>
                  <div className="space-y-3">
                    {([['cfOperating', 'Operating Activities'], ['cfInvesting', 'Investing Activities'], ['cfFinancing', 'Financing Activities'], ['begCash', 'Beginning Cash Balance']] as const).map(([k, lbl]) => (
                      <div key={k} className="space-y-1">
                        <Label>{lbl}</Label>
                        <Input type="number" value={fs[k]} onChange={(e) => setFs((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-gold-50/70 p-4 text-xs space-y-2">
                    <div className="font-bold text-[#1F2937] text-sm border-b pb-2">Statement of Cash Flows (PAS 7)</div>
                    <div className="flex justify-between"><span>Operating</span><span className="font-mono">{formatPHP(fs.cfOperating)}</span></div>
                    <div className="flex justify-between"><span>Investing</span><span className="font-mono">{formatPHP(fs.cfInvesting)}</span></div>
                    <div className="flex justify-between"><span>Financing</span><span className="font-mono">{formatPHP(fs.cfFinancing)}</span></div>
                    <div className="flex justify-between font-semibold border-t pt-1"><span>Net Increase/(Decrease)</span><span className="font-mono">{formatPHP(netCashChange)}</span></div>
                    <div className="flex justify-between"><span>Add: Beginning Cash</span><span className="font-mono">{formatPHP(fs.begCash)}</span></div>
                    <div className="flex justify-between text-sm font-bold text-gold-600 border-t-2 border-[#1F2937] pt-2"><span>Ending Cash</span><span className="font-mono">{formatPHP(endCash)}</span></div>
                  </div>
                </>
              )}

              {fsType === 'sce' && (
                <>
                  <div className="space-y-3">
                    {([['begEquity', 'Beginning Equity'], ['investments', 'Additional Investments'], ['drawings', 'Owner Drawings / Dividends']] as const).map(([k, lbl]) => (
                      <div key={k} className="space-y-1">
                        <Label>{lbl}</Label>
                        <Input type="number" value={fs[k]} onChange={(e) => setFs((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-gold-50/70 p-4 text-xs space-y-2">
                    <div className="font-bold text-[#1F2937] text-sm border-b pb-2">Statement of Changes in Equity</div>
                    <div className="flex justify-between"><span>Beginning Equity</span><span className="font-mono">{formatPHP(fs.begEquity)}</span></div>
                    <div className="flex justify-between"><span>Add: Investments</span><span className="font-mono">{formatPHP(fs.investments)}</span></div>
                    <div className="flex justify-between"><span>Add: Net Income (from IS)</span><span className="font-mono">{formatPHP(netIncome)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Less: Drawings / Dividends</span><span className="font-mono">({formatPHP(fs.drawings)})</span></div>
                    <div className="flex justify-between text-sm font-bold text-emerald-700 border-t-2 border-[#1F2937] pt-2"><span>Ending Equity</span><span className="font-mono">{formatPHP(endEquity)}</span></div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* D. BANK RECONCILIATION */}
        {tab === 'bank' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Bank Reconciliation Proof Builder</CardTitle>
                  <CardDescription>Verify Adjusted Bank Balance = Adjusted Book Balance</CardDescription>
                </div>
                <Badge variant={brRes.isBalanced ? 'success' : 'danger'}>
                  {brRes.isBalanced ? 'Reconciled!' : `Difference: ${formatPHP(brRes.difference)}`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-border p-4">
                <div className="font-bold text-sm text-[#1F2937]">Bank Side (Timing Items)</div>
                {([['bankBalance', 'Unadjusted Bank Balance'], ['depositsInTransit', 'Add: Deposits in Transit'], ['outstandingChecks', 'Less: Outstanding Checks'], ['bankErrorAdjustment', '± Bank Error Adjustment']] as const).map(([k, lbl]) => (
                  <div key={k} className="space-y-1">
                    <Label>{lbl}</Label>
                    <Input type="number" value={br[k]} onChange={(e) => setBr((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                  </div>
                ))}
                <div className="flex justify-between border-t-2 border-[#1F2937] pt-2 font-bold text-sm text-gold-600">
                  <span>Adjusted Bank Balance</span>
                  <span className="font-mono tabular-nums">{formatPHP(brRes.adjustedBank)}</span>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-border p-4">
                <div className="font-bold text-sm text-[#1F2937]">Book Side (Journalize These!)</div>
                {([['bookBalance', 'Unadjusted Book Balance'], ['creditMemo', 'Add: Credit Memos / Collections'], ['bankCharges', 'Less: Bank Service Charges'], ['nsfChecks', 'Less: NSF / DAIF Checks'], ['bookErrorAdjustment', '± Book Error Adjustment']] as const).map(([k, lbl]) => (
                  <div key={k} className="space-y-1">
                    <Label>{lbl}</Label>
                    <Input type="number" value={br[k]} onChange={(e) => setBr((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))} />
                  </div>
                ))}
                <div className="flex justify-between border-t-2 border-[#1F2937] pt-2 font-bold text-sm text-emerald-700">
                  <span>Adjusted Book Balance</span>
                  <span className="font-mono tabular-nums">{formatPHP(brRes.adjustedBook)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
