'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, ShieldAlert, Sparkles, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Textarea } from '@/components/ui/primitives';
import { HelpPanel, PageHeader, StepList } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';
import { formatPHP } from '@/lib/utils';

const EXAMPLE_PROBLEMS = [
  {
    label: 'Depreciation',
    text: 'On March 1, Cruz Co. purchased equipment for ₱450,000 cash with ₱50,000 residual value and a 5-year useful life. Compute Year 1 depreciation using the straight-line method and prepare the December 31 adjusting entry.',
  },
  {
    label: 'Bank Reconciliation',
    text: 'The cash balance per books is ₱120,000 and per bank statement is ₱135,000. Outstanding checks total ₱22,000, deposits in transit ₱15,000, and bank service charges are ₱2,000. Prepare the bank reconciliation and the required adjusting entries.',
  },
  {
    label: 'Journal Entry',
    text: 'Record the journal entries for a ₱100,000 credit sale subject to 12% VAT, collecting half in cash and the remainder on account.',
  },
];

const SOLVER_MODES = [
  'Journal Entry Solver',
  'Adjusting Entry Solver',
  'Trial Balance Solver',
  'Financial Statement Solver',
  'Bank Reconciliation Solver',
  'Depreciation Solver',
  'Inventory Valuation Solver',
  'Cost Accounting Solver',
  'Partnership Accounting Solver',
  'Corporation Accounting Solver',
  'Tax Computation Solver',
  'Financial Management Solver',
];

interface StructuredSolution {
  understandProblem: string;
  givenInformation: string[];
  requiredOutput: string;
  accountingConcept: string;
  applicableFormulaOrMethod: string;
  whyMethodApplies: string;
  stepByStepComputation: string[];
  journalEntries: Array<{ account: string; debit: number | null; credit: number | null; note?: string }>;
  finalAnswer: string;
  verification: string;
  assumptions: string[];
  citations: Array<{ label: string; pageNumber?: number }>;
}

export default function SolverPage() {
  const { user, system } = useApp();
  const [solverMode, setSolverMode] = useState(SOLVER_MODES[0]);
  const [language, setLanguage] = useState<'en' | 'fil' | 'bilingual'>('en');
  const [subjectSlug, setSubjectSlug] = useState('financial-accounting-reporting');
  const [problemText, setProblemText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [materials, setMaterials] = useState<Array<{ id: string; title: string }>>([]);
  const [materialId, setMaterialId] = useState('');
  const [solving, setSolving] = useState(false);
  const [solution, setSolution] = useState<StructuredSolution | null>(null);
  const [check, setCheck] = useState<{ journalBalanced: boolean; totalDebit: number; totalCredit: number } | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch('/api/materials')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.materials && setMaterials(d.materials))
      .catch(() => {});
  }, [user]);

  const handleSolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to run the AI Problem Solver.');
      return;
    }
    if (!problemText.trim() && !file && !materialId) {
      toast.error('Enter a problem statement or attach a PDF/image.');
      return;
    }

    setSolving(true);
    setSolution(null);
    try {
      let res: Response;
      if (file) {
        const fd = new FormData();
        fd.append('problemText', problemText);
        fd.append('solverMode', solverMode);
        fd.append('language', language);
        fd.append('subjectSlug', subjectSlug);
        fd.append('file', file);
        res = await fetch('/api/ai/solver', { method: 'POST', body: fd });
      } else {
        res = await fetch('/api/ai/solver', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            problemText,
            solverMode,
            language,
            subjectSlug,
            materialId: materialId || undefined,
          }),
        });
      }
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not solve problem.');
        return;
      }
      setSolution(data.solution);
      setCheck(data.verificationCheck || null);
      toast.success('Solution generated with independent balance check.');
    } finally {
      setSolving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Accounting Problem Solver"
          icon={Sparkles}
          description="Structured 10-step pedagogical solutions across 12 specialized modes with journal entry balance verification."
        />

        <HelpPanel title="What to provide before solving">
          <StepList
            steps={[
              'Paste or type the full problem statement.',
              'Select the subject and the problem type.',
              'Optionally upload a document or image of the problem.',
              'Click Solve Problem to get an organized, step-by-step solution.',
            ]}
          />
        </HelpPanel>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-foreground">Try an example problem</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROBLEMS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setProblemText(ex.text)}
                className="rounded-full border border-gold-200 bg-white px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-gold-50 hover:text-gold-800"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {!user && <ConfigBanner kind="auth" />}
        {!system.aiConfigured && <ConfigBanner kind="ai" />}

        <div className="grid gap-5 lg:grid-cols-5">
          {/* Input Column */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Problem Input</CardTitle>
              <CardDescription>Paste text, upload a photo/PDF, or select a saved reviewer</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSolve} className="space-y-3.5">
                <div className="space-y-1">
                  <Label>Specialized Solver Mode</Label>
                  <select
                    value={solverMode}
                    onChange={(e) => setSolverMode(e.target.value)}
                    className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs text-[#1F2937]"
                  >
                    {SOLVER_MODES.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Subject</Label>
                    <select
                      value={subjectSlug}
                      onChange={(e) => setSubjectSlug(e.target.value)}
                      className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2 text-xs"
                    >
                      {SEED_SUBJECTS.map((s) => (
                        <option key={s.slug} value={s.slug}>{s.shortTitle}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Language</Label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as typeof language)}
                      className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2 text-xs"
                    >
                      <option value="en">English</option>
                      <option value="bilingual">EN + Filipino</option>
                      <option value="fil">Filipino</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Problem Statement</Label>
                  <Textarea
                    rows={6}
                    placeholder="e.g. On March 1, Cruz Co. purchased equipment for ₱450,000 cash with ₱50,000 residual value and 5-year useful life. Compute Year 1 depreciation and prepare the adjusting entry..."
                    value={problemText}
                    onChange={(e) => setProblemText(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="flex items-center gap-1.5">
                    <Upload className="h-3.5 w-3.5" /> Optional Image / PDF Attachment
                  </Label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.pptx,.txt,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-muted-foreground file:mr-2 file:rounded-lg file:border-0 file:bg-gold-50 file:px-3 file:py-1.5 file:text-xs file:font-medium"
                  />
                </div>
                {materials.length > 0 && (
                  <div className="space-y-1">
                    <Label>Or Reference Uploaded Document</Label>
                    <select
                      value={materialId}
                      onChange={(e) => setMaterialId(e.target.value)}
                      className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2 text-xs"
                    >
                      <option value="">None</option>
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={solving}>
                  {solving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {solving ? 'Solving Step-by-Step...' : 'Solve & Verify Problem'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* 10-Step Output Column */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">10-Step Guided Solution</CardTitle>
                {check && (
                  <Badge variant={check.journalBalanced ? 'success' : 'danger'}>
                    {check.journalBalanced ? <CheckCircle2 className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                    {check.journalBalanced ? 'Debits = Credits Verified' : 'Imbalance Detected — Review'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!solution ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-xs text-muted-foreground space-y-2">
                  <Sparkles className="h-8 w-8 mx-auto text-[#D1D5DB]" />
                  <p className="font-medium text-[#1F2937]">Ready to analyze your accounting problem</p>
                  <p>Every solution displays: Problem Analysis, Given, Required, Concept, Formula, Reasoning, Step-by-Step Computation, Journal Entries, Final Answer, and Verification.</p>
                </div>
              ) : (
                <div className="space-y-3 text-xs leading-relaxed">
                  <div className="rounded-lg bg-gold-50 p-3 border border-border/80">
                    <div className="font-bold text-[#1F2937] mb-1">1. Understand the Problem</div>
                    <p className="text-foreground">{solution.understandProblem}</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-gold-50 p-3 border border-border/80">
                      <div className="font-bold text-[#1F2937] mb-1">2. Given Information</div>
                      <ul className="list-disc list-inside text-foreground space-y-0.5">
                        {solution.givenInformation.map((g, i) => <li key={i}>{g}</li>)}
                      </ul>
                    </div>
                    <div className="rounded-lg bg-gold-50 p-3 border border-border/80">
                      <div className="font-bold text-[#1F2937] mb-1">3. Required Output</div>
                      <p className="text-foreground">{solution.requiredOutput}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-gold-50/60 p-3 border border-gold-100">
                      <div className="font-bold text-[#1F2937] mb-1">4. Accounting Concept</div>
                      <p className="text-gold-700 font-medium">{solution.accountingConcept}</p>
                    </div>
                    <div className="rounded-lg bg-gold-50/60 p-3 border border-gold-100">
                      <div className="font-bold text-[#1F2937] mb-1">5. Applicable Formula / Method</div>
                      <p className="font-mono text-gold-700">{solution.applicableFormulaOrMethod}</p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-gold-50 p-3 border border-border/80">
                    <div className="font-bold text-[#1F2937] mb-1">6. Why This Method Applies</div>
                    <p className="text-foreground">{solution.whyMethodApplies}</p>
                  </div>

                  <div className="rounded-lg bg-white p-3 border border-border">
                    <div className="font-bold text-[#1F2937] mb-1.5">7. Step-by-Step Computation</div>
                    <ol className="list-decimal list-inside space-y-1 text-foreground">
                      {solution.stepByStepComputation.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </div>

                  {solution.journalEntries.length > 0 && (
                    <div className="rounded-lg border border-border overflow-hidden">
                      <div className="bg-[#1F2937] px-3 py-2 text-xs font-semibold text-white">8. Journal Entries</div>
                      <table className="w-full text-xs">
                        <thead className="bg-gold-50 text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2 text-left">Account</th>
                            <th className="px-3 py-2 text-right">Debit</th>
                            <th className="px-3 py-2 text-right">Credit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {solution.journalEntries.map((je, i) => (
                            <tr key={i}>
                              <td className={`px-3 py-2 ${je.credit ? 'pl-8 text-muted-foreground' : 'font-medium text-[#1F2937]'}`}>{je.account}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">{je.debit ? formatPHP(je.debit) : ''}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">{je.credit ? formatPHP(je.credit) : ''}</td>
                            </tr>
                          ))}
                        </tbody>
                        {check && (
                          <tfoot className="bg-gold-50 font-semibold text-[#1F2937]">
                            <tr>
                              <td className="px-3 py-2">Totals</td>
                              <td className="px-3 py-2 text-right font-mono">{formatPHP(check.totalDebit)}</td>
                              <td className="px-3 py-2 text-right font-mono">{formatPHP(check.totalCredit)}</td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}

                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                    <div className="font-bold text-emerald-900 mb-0.5">9. Final Answer</div>
                    <p className="text-sm font-semibold text-emerald-800">{solution.finalAnswer}</p>
                  </div>

                  <div className="rounded-lg bg-gold-50/70 border border-gold-200/70 p-3">
                    <div className="font-bold text-gold-500 mb-0.5">10. How to Verify the Result</div>
                    <p className="text-foreground">{solution.verification}</p>
                  </div>

                  {solution.assumptions.length > 0 && (
                    <div className="text-[11px] text-muted-foreground">
                      <strong>Assumptions:</strong> {solution.assumptions.join(' · ')}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
