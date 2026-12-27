export interface SeedTopic {
  subjectSlug: string;
  chapterNumber: number;
  chapterTitle: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  definitions: Array<{ term: string; definition: string }>;
  concepts: string[];
  formulas: Array<{ name: string; expression: string; note: string }>;
  examples: Array<{ title: string; scenario: string; steps: string[]; answer: string }>;
  practiceProblems: Array<{ prompt: string; hint: string; solution: string }>;
  reviewQuestions: string[];
  references: Array<{ code: string; title: string; effectiveDate: string }>;
  estimatedMinutes: number;
}

export const SEED_TOPICS: SeedTopic[] = [
  {
    subjectSlug: 'financial-accounting-reporting',
    chapterNumber: 1,
    chapterTitle: 'The Accounting Cycle & Double-Entry System',
    slug: 'accounting-equation-and-journalizing',
    title: 'Accounting Equation & Journalizing',
    summary: 'Analyzing business transactions using Assets = Liabilities + Equity, normal balances, and double-entry recording.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Asset', definition: 'Present economic resource controlled by the entity as a result of past events.' },
      { term: 'Liability', definition: 'Present obligation of the entity to transfer an economic resource as a result of past events.' },
      { term: 'Equity', definition: 'Residual interest in the assets of the entity after deducting all its liabilities.' },
    ],
    concepts: [
      'Every transaction affects at least two accounts so that Total Debits equal Total Credits.',
      'Assets and Expenses carry normal Debit balances; Liabilities, Equity, and Revenue carry normal Credit balances.',
    ],
    formulas: [
      { name: 'Basic Equation', expression: 'Assets = Liabilities + Equity', note: 'Always holds after every entry.' },
      { name: 'Expanded Equation', expression: 'A = L + Capital − Drawings + Revenue − Expenses', note: 'Links income statement to balance sheet.' },
    ],
    examples: [
      {
        title: 'Owner Investment & Service on Account',
        scenario: 'Owner invests ₱100,000 cash. Later, business renders ₱25,000 services on account.',
        steps: [
          'Investment: Debit Cash ₱100,000; Credit Owner’s Capital ₱100,000.',
          'Service on account: Debit Accounts Receivable ₱25,000; Credit Service Revenue ₱25,000.',
        ],
        answer: 'Assets = ₱125,000; Equity = ₱125,000; Liabilities = ₱0.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Assets increased by ₱40,000 and Liabilities increased by ₱15,000. What happened to Equity?',
        hint: 'Rearrange ΔA = ΔL + ΔE.',
        solution: 'Equity increased by ₱25,000 (₱40,000 − ₱15,000).',
      },
    ],
    reviewQuestions: [
      'Why does debiting an asset increase it while debiting a liability decreases it?',
      'Which accounts are closed at the end of an accounting period?',
    ],
    references: [{ code: 'CF 2018', title: 'Revised Conceptual Framework', effectiveDate: 'Effective Jan 1, 2020 (PH)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'financial-accounting-reporting',
    chapterNumber: 3,
    chapterTitle: 'Cash & Internal Controls',
    slug: 'bank-reconciliation',
    title: 'Bank Reconciliation',
    summary: 'Reconciling bank statement balances to general ledger cash balances and recording adjusting entries.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Deposit in Transit', definition: 'Cash collected and recorded in books but not yet reflected on bank statement.' },
      { term: 'Outstanding Check', definition: 'Check issued and recorded in books but not yet paid by the bank.' },
    ],
    concepts: ['Bank-side items do not require journal entries.', 'Book-side items require adjusting journal entries.'],
    formulas: [
      { name: 'Adjusted Bank Balance', expression: 'Bank + DIT − OC ± Bank Errors', note: 'Must match Adjusted Book.' },
      { name: 'Adjusted Book Balance', expression: 'Book + CM − DM − NSF ± Book Errors', note: 'Reported Cash on SFP.' },
    ],
    examples: [
      {
        title: 'Quick Reconciliation Check',
        scenario: 'Bank ₱50,000, DIT ₱8,000, OC ₱11,000.',
        steps: ['₱50,000 + ₱8,000 − ₱11,000 = ₱47,000.'],
        answer: 'Adjusted Bank Balance = ₱47,000.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Book Cash is ₱32,000, Bank service charge is ₱400, Credit memo is ₱2,500. Find Adjusted Book Cash.',
        hint: 'Add CM, deduct service charge.',
        solution: '₱34,100 (₱32,000 + ₱2,500 − ₱400).',
      },
    ],
    reviewQuestions: ['Why is an NSF check deducted from the book balance rather than the bank balance?'],
    references: [{ code: 'PAS 1', title: 'Presentation of Financial Statements', effectiveDate: 'Effective Jan 1, 2009' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'conceptual-framework-standards',
    chapterNumber: 1,
    chapterTitle: 'Qualitative Characteristics & Elements',
    slug: 'qualitative-characteristics',
    title: 'Qualitative Characteristics of Useful Information',
    summary: 'Fundamental qualities (Relevance & Faithful Representation) and enhancing qualities under the Revised Conceptual Framework.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Relevance', definition: 'Information capable of making a difference in users’ economic decisions (predictive/confirmatory value).' },
      { term: 'Faithful Representation', definition: 'Information that is complete, neutral (including prudence), and free from error.' },
    ],
    concepts: ['Enhancing qualities: Comparability, Verifiability, Timeliness, Understandability.'],
    formulas: [],
    examples: [],
    practiceProblems: [
      {
        prompt: 'Distinguish materiality from an enhancing qualitative characteristic.',
        hint: 'Materiality is an entity-specific aspect of which fundamental quality?',
        solution: 'Materiality is an entity-specific aspect of Relevance.',
      },
    ],
    reviewQuestions: ['What role does prudence play in neutrality under CF 2018?'],
    references: [{ code: 'CF 2018', title: 'Revised Conceptual Framework', effectiveDate: 'Effective Jan 1, 2020 (PH)' }],
    estimatedMinutes: 25,
  },
  {
    subjectSlug: 'intermediate-accounting',
    chapterNumber: 4,
    chapterTitle: 'Property, Plant and Equipment (PAS 16)',
    slug: 'ppe-depreciation-impairment',
    title: 'PPE Depreciation & Carrying Amount',
    summary: 'Cost model, residual value, straight-line vs. declining balance depreciation, and derecognition under PAS 16.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Depreciable Amount', definition: 'Historical cost (or revalued amount) less residual value.' },
      { term: 'Carrying Amount', definition: 'Cost less accumulated depreciation and accumulated impairment losses.' },
    ],
    concepts: ['Changes in useful life or residual value are accounted for prospectively under PAS 8.'],
    formulas: [
      { name: 'Straight-Line', expression: '(Cost − Residual Value) ÷ Useful Life', note: 'Uniform expense.' },
      { name: 'Double-Declining', expression: 'Beg. BV × (2 ÷ Useful Life)', note: 'Accelerated.' },
    ],
    examples: [],
    practiceProblems: [
      {
        prompt: 'Machine cost ₱300,000, residual ₱30,000, life 9 years. Compute annual Straight-Line depreciation.',
        hint: '(Cost − Residual) ÷ Life.',
        solution: '₱30,000/yr.',
      },
    ],
    reviewQuestions: ['When does depreciation cease under PAS 16?'],
    references: [{ code: 'PAS 16', title: 'Property, Plant and Equipment', effectiveDate: 'Effective Jan 1, 2005' }],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'intermediate-accounting',
    chapterNumber: 2,
    chapterTitle: 'Inventories (PAS 2)',
    slug: 'inventory-valuation-pas2',
    title: 'FIFO, Weighted Average & LCNRV',
    summary: 'Measuring inventory cost formulas (FIFO & Weighted Average) and lower of cost and net realizable value.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Net Realizable Value (NRV)', definition: 'Estimated selling price less estimated costs of completion and costs necessary to make the sale.' },
    ],
    concepts: ['LIFO is expressly prohibited under PAS 2.'],
    formulas: [
      { name: 'Weighted Average Unit Cost', expression: 'TGAS ÷ Total Units Available', note: 'Periodic average.' },
    ],
    examples: [],
    practiceProblems: [
      {
        prompt: 'Inventory cost is ₱120,000; estimated selling price ₱130,000; selling costs ₱18,000. Carrying value?',
        hint: 'Compare Cost with NRV.',
        solution: 'NRV = ₱112,000 < Cost ₱120,000 → Report at ₱112,000 (₱8,000 write-down).',
      },
    ],
    reviewQuestions: ['Why is LIFO prohibited under PAS 2?'],
    references: [{ code: 'PAS 2', title: 'Inventories', effectiveDate: 'Effective Jan 1, 2005' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'advanced-financial-accounting',
    chapterNumber: 1,
    chapterTitle: 'Business Combinations (PFRS 3)',
    slug: 'business-combinations-goodwill',
    title: 'Acquisition Method & Goodwill Computation',
    summary: 'Determining consideration transferred, fair value of net identifiable assets, NCI, and goodwill.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Goodwill', definition: 'Future economic benefits arising from assets not individually identified in a business combination.' },
    ],
    concepts: ['Acquisition-related costs (legal, advisory) are expensed as incurred under PFRS 3.'],
    formulas: [
      { name: 'Goodwill', expression: 'Consideration + NCI + Previously Held Equity − FV of Net Assets', note: 'Positive = Goodwill.' },
    ],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['How is a bargain purchase gain recognized under PFRS 3?'],
    references: [{ code: 'PFRS 3', title: 'Business Combinations', effectiveDate: 'Effective Jul 1, 2009' }],
    estimatedMinutes: 45,
  },
  {
    subjectSlug: 'cost-accounting',
    chapterNumber: 2,
    chapterTitle: 'Cost Flows & Overhead',
    slug: 'cogm-and-overhead-application',
    title: 'Cost of Goods Manufactured & Applied FOH',
    summary: 'Tracking Direct Materials, Direct Labor, and Factory Overhead through WIP into Finished Goods.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Conversion Cost', definition: 'Direct Labor + Manufacturing Overhead.' },
      { term: 'Prime Cost', definition: 'Direct Materials + Direct Labor.' },
    ],
    concepts: ['Over- or under-applied overhead is closed to COGS if immaterial, or prorated to WIP, FG, and COGS if material.'],
    formulas: [
      { name: 'COGM', expression: 'Beg. WIP + DM Used + DL + FOH Applied − End. WIP', note: 'Transfers to Finished Goods.' },
    ],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Differentiate Prime Cost from Conversion Cost.'],
    references: [{ code: 'PAS 2', title: 'Cost of Inventories', effectiveDate: 'Effective Jan 1, 2005' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'management-accounting',
    chapterNumber: 2,
    chapterTitle: 'CVP Analysis',
    slug: 'cvp-and-breakeven',
    title: 'Break-Even Point & Target Profit',
    summary: 'Applying contribution margin to find break-even volume, target profit sales, and margin of safety.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Margin of Safety', definition: 'Amount by which actual/budgeted sales exceed break-even sales.' },
    ],
    concepts: ['Assumes linear cost/revenue behavior within the relevant range.'],
    formulas: [
      { name: 'BEP Units', expression: 'Fixed Costs ÷ (Selling Price − Variable Cost)', note: 'Rounds up for whole units.' },
    ],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['How does operating leverage magnify profit changes when sales rise?'],
    references: [{ code: 'MAS-Core', title: 'CVP Managerial Framework', effectiveDate: 'Academic Standard' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'auditing-assurance',
    chapterNumber: 2,
    chapterTitle: 'Audit Planning & Risk Assessment',
    slug: 'audit-risk-model',
    title: 'Audit Risk Model & Materiality',
    summary: 'Understanding Inherent Risk, Control Risk, Detection Risk, and audit evidence sufficiency under PSAs.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Detection Risk', definition: 'Risk that the auditor’s procedures will not detect a material misstatement.' },
    ],
    concepts: ['RMM (IR × CR) has an inverse relationship with acceptable Detection Risk.'],
    formulas: [{ name: 'Audit Risk Model', expression: 'AR = IR × CR × DR', note: 'Used in planning audit procedures.' }],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Why can Audit Risk never be reduced to zero?'],
    references: [{ code: 'PSA 315', title: 'Risks of Material Misstatement (Revised 2019)', effectiveDate: 'Effective Dec 15, 2021' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'taxation',
    chapterNumber: 3,
    chapterTitle: 'Value-Added Tax (PH)',
    slug: 'vat-and-eopt-rules',
    title: '12% VAT, Output/Input Tax & EOPT Act',
    summary: 'Computing net VAT payable, extracting VAT from inclusive prices, and applying RA 11976 EOPT invoicing updates.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Output VAT', definition: '12% tax due on VATable sales of goods, properties, or services.' },
      { term: 'Input VAT', definition: '12% tax paid on VATable purchases supported by valid VAT invoices.' },
    ],
    concepts: ['EOPT Act (RA 11976) harmonized sales of goods and services under gross sales (accrual basis) using VAT Invoices.'],
    formulas: [
      { name: 'VAT Component (Inclusive)', expression: 'Gross Amount × (12 / 112)', note: '12% PH standard VAT.' },
    ],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['What changed for service providers under RA 11976 (EOPT Act)?'],
    references: [{ code: 'RA 11976', title: 'Ease of Paying Taxes Act', effectiveDate: 'Effective Jan 22, 2024' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'business-law-regulations',
    chapterNumber: 1,
    chapterTitle: 'Obligations & Revised Corporation Code',
    slug: 'revised-corporation-code-basics',
    title: 'Key Features of RA 11232 (RCC)',
    summary: 'Formation, perpetual term, One Person Corporation (OPC), corporate governance, and stock issuance rules.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'One Person Corporation', definition: 'Corporation with a single stockholder who is a natural person, trust, or estate.' },
    ],
    concepts: ['No minimum number of incorporators required (previously 5); perpetual corporate term by default.'],
    formulas: [],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Who may NOT form a One Person Corporation under RA 11232?'],
    references: [{ code: 'RA 11232', title: 'Revised Corporation Code of the Philippines', effectiveDate: 'Effective Feb 23, 2019' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'financial-management',
    chapterNumber: 1,
    chapterTitle: 'Time Value of Money & Liquidity Ratios',
    slug: 'tvm-and-financial-ratios',
    title: 'Present Value, Future Value & Liquidity',
    summary: 'Compounding and discounting cash flows alongside current and quick ratio analysis.',
    difficulty: 'beginner',
    definitions: [{ term: 'Quick Ratio', definition: 'Cash + Marketable Securities + Receivables divided by Current Liabilities.' }],
    concepts: ['A peso received today is worth more than a peso received in the future due to earning capacity.'],
    formulas: [
      { name: 'Present Value', expression: 'PV = FV ÷ (1 + r)ⁿ', note: 'Single lump sum.' },
      { name: 'Future Value', expression: 'FV = PV × (1 + r)ⁿ', note: 'Single lump sum.' },
    ],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Why does the Quick Ratio exclude inventory and prepaid expenses?'],
    references: [{ code: 'DCF-Core', title: 'Time Value of Money Principles', effectiveDate: 'Foundational Principle' }],
    estimatedMinutes: 25,
  },
  {
    subjectSlug: 'accounting-information-systems',
    chapterNumber: 1,
    chapterTitle: 'Internal Controls & Transaction Cycles',
    slug: 'coso-internal-controls',
    title: 'COSO Framework & Segregation of Duties',
    summary: 'Preventive, detective, and corrective controls across revenue, expenditure, and cash cycles.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Segregation of Duties', definition: 'Separating Authorization, Recording, and Custody of assets among different individuals.' },
    ],
    concepts: ['Five COSO components: Control Environment, Risk Assessment, Control Activities, Information & Communication, Monitoring.'],
    formulas: [],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Give an example of incompatible duties in the cash receipts cycle.'],
    references: [{ code: 'COSO 2013', title: 'Internal Control Integrated Framework', effectiveDate: 'Issued May 2013' }],
    estimatedMinutes: 25,
  },
  {
    subjectSlug: 'partnership-corporation-accounting',
    chapterNumber: 2,
    chapterTitle: 'Corporate Equity Transactions',
    slug: 'share-issuance-and-treasury-shares',
    title: 'Share Capital Issuance & Treasury Stock',
    summary: 'Recording par and no-par share issuances, share premium, dividends, and treasury share reacquisitions.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Treasury Shares', definition: 'Entity’s own shares previously issued and reacquired, held for reissuance or retirement.' },
    ],
    concepts: ['Under the cost method, treasury shares reduce Total Shareholders’ Equity as a contra-equity account.'],
    formulas: [],
    examples: [],
    practiceProblems: [],
    reviewQuestions: ['Does reissuing treasury shares above cost create a gain on the Income Statement?'],
    references: [{ code: 'RA 11232', title: 'Revised Corporation Code', effectiveDate: 'Effective Feb 23, 2019' }],
    estimatedMinutes: 30,
  },
  // ── Curriculum expansion topics (ACC 113–148, SSP 008) ───────────────────
  {
    subjectSlug: 'management-science',
    chapterNumber: 1,
    chapterTitle: 'Quantitative Decision Models',
    slug: 'linear-programming-and-decision-analysis',
    title: 'Linear Programming & Decision Analysis',
    summary: 'Formulating optimization models with constraints and choosing among alternatives under uncertainty using expected values.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Linear Programming (LP)', definition: 'A method to optimize a linear objective function subject to linear constraints on decision variables.' },
      { term: 'Expected Monetary Value (EMV)', definition: 'Probability-weighted average payoff of a decision alternative under uncertainty.' },
    ],
    concepts: [
      'An LP model has decision variables, an objective function, and constraints (resource limits, non-negativity).',
      'Under certainty, choose the alternative with the best payoff; under risk, use EMV; under uncertainty, apply maximax, maximin, or minimax regret.',
    ],
    formulas: [
      { name: 'EMV', expression: 'Σ (Probability × Payoff)', note: 'Compare EMV across alternatives; choose the highest for profit decisions.' },
      { name: 'Objective Function', expression: 'Optimize Z = c₁x₁ + c₂x₂ + …', note: 'c = contribution per unit; x = units of each product.' },
    ],
    examples: [
      {
        title: 'Optimal Product Mix (Graphical)',
        scenario: 'Two products use a limited machine hour resource. Product A yields ₱8/unit using 2 hours; Product B yields ₱6/unit using 1 hour. Available machine hours = 120.',
        steps: [
          'Let x = units of A, y = units of B. Objective: Maximize 8x + 6y.',
          'Constraint: 2x + 1y ≤ 120, x ≥ 0, y ≥ 0.',
          'Because A gives more contribution per limited hour (₱4/hr vs ₱6/hr — compare per constraint), evaluate corner points to find the optimum.',
        ],
        answer: 'The optimum occurs at the feasible corner maximizing 8x + 6y given the binding resource; verify by substituting each corner point.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'A project has a 60% chance of a ₱50,000 profit and a 40% chance of a ₱10,000 loss. Compute the EMV.',
        hint: 'Weight each outcome by its probability.',
        solution: 'EMV = (0.60 × ₱50,000) + (0.40 × −₱10,000) = ₱30,000 − ₱4,000 = ₱26,000.',
      },
    ],
    reviewQuestions: [
      'Why must an LP solution satisfy all constraints simultaneously?',
      'How does EMV differ from the maximin decision rule?',
    ],
    references: [{ code: 'MAS-QM', title: 'Management Science methodology', effectiveDate: 'Academic methodology (verify against syllabus)' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'management-science',
    chapterNumber: 2,
    chapterTitle: 'Network & Inventory Models',
    slug: 'pert-cpm-and-inventory-models',
    title: 'PERT/CPM & Inventory Models',
    summary: 'Project scheduling with critical paths and inventory ordering decisions using the Economic Order Quantity model.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Critical Path', definition: 'The longest-duration sequence of activities through a project network; it determines the earliest project completion.' },
      { term: 'EOQ', definition: 'The order quantity that minimizes total ordering plus holding cost.' },
    ],
    concepts: [
      'Slack time equals the difference between the latest and earliest finish times of an activity; critical activities have zero slack.',
      'Total inventory cost = ordering cost + holding cost (purchasing cost excluded when constant).',
      'Reorder point equals daily usage × lead time (plus safety stock if used).',
    ],
    formulas: [
      { name: 'EOQ', expression: '√(2DS ÷ H)', note: 'D = annual demand, S = cost per order, H = annual holding cost per unit.' },
      { name: 'PERT Expected Time', expression: '(O + 4M + P) ÷ 6', note: 'O, M, P = optimistic, most likely, pessimistic estimates.' },
      { name: 'Reorder Point', expression: 'Daily Usage × Lead Time', note: 'Add safety stock when demand or lead time is uncertain.' },
    ],
    examples: [
      {
        title: 'Inventory Ordering — EOQ Computation',
        scenario: 'Annual demand D = 10,000 units; ordering cost S = ₱200; annual holding cost H = ₱4 per unit.',
        steps: ['EOQ = √(2 × 10,000 × 200 ÷ 4)', 'Value inside the radical = 4,000,000 ÷ 4 = 1,000,000', '√1,000,000 = 1,000 units'],
        answer: 'EOQ = 1,000 units per order.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Daily usage is 50 units and lead time is 6 days. Compute the reorder point (no safety stock).',
        hint: 'Multiply daily usage by lead time.',
        solution: 'Reorder point = 50 × 6 = 300 units.',
      },
    ],
    reviewQuestions: [
      'What happens to total inventory cost if order size increases beyond EOQ?',
      'How is slack computed for an activity in a project network?',
    ],
    references: [{ code: 'MAS-QM', title: 'Management Science methodology', effectiveDate: 'Academic methodology (verify against syllabus)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'auditing-assurance-concepts-applications-1',
    chapterNumber: 1,
    chapterTitle: 'Ethics, Engagement Acceptance & Planning',
    slug: 'professional-ethics-and-audit-planning',
    title: 'Professional Ethics & Audit Planning',
    summary: 'Applying the fundamental ethical principles and planning an audit from the engagement letter through the overall audit strategy.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Independence', definition: 'Freedom from relationships or interests that would compromise objectivity in fact and in appearance.' },
      { term: 'Audit Strategy', definition: 'The overall scope, timing, and direction of the audit that guides the development of the audit plan.' },
    ],
    concepts: [
      'The fundamental principles are integrity, objectivity, professional competence and due care, confidentiality, and professional behaviour.',
      'The auditor must obtain a sufficient understanding of the entity and its environment, including internal control, to identify and assess risks.',
      'Planning is not a discrete phase — it continues throughout the engagement as circumstances change.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Threats & Safeguards',
        scenario: 'The audit partner holds a material direct financial interest in the client.',
        steps: ['A direct material financial interest creates a self-interest threat to independence.', 'Safeguards cannot reduce a material direct interest to an acceptable level.', 'The member must eliminate the interest or decline the engagement.'],
        answer: 'Eliminate the interest or withdraw — material direct financial interests cannot be safeguarded.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'A CPA prepares the client’s accounting records and then audits them. Identify the threat.',
        hint: 'Consider the effect of performing management functions.',
        solution: 'A self-review threat arises; safeguards may be insufficient for public-interest entities, so the auditor should not perform both services.',
      },
    ],
    reviewQuestions: [
      'Why is the engagement letter important before the audit begins?',
      'Distinguish the overall audit strategy from the detailed audit plan.',
    ],
    references: [
      { code: 'PSA 200', title: 'Overall Objectives of the Independent Auditor', effectiveDate: 'Effective for periods beginning on/after Dec 15, 2009' },
      { code: 'PSA 300', title: 'Planning an Audit of Financial Statements', effectiveDate: 'Effective Dec 15, 2009' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'auditing-assurance-concepts-applications-1',
    chapterNumber: 2,
    chapterTitle: 'Risk Assessment & Audit Evidence',
    slug: 'risk-assessment-and-audit-evidence',
    title: 'Risk Assessment & Gathering Audit Evidence',
    summary: 'Assessing inherent and control risk, designing responses, and obtaining sufficient appropriate audit evidence.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Risk of Material Misstatement (RMM)', definition: 'The risk that the financial statements are materially misstated prior to audit; the combination of inherent and control risk.' },
      { term: 'Sufficient Appropriate Audit Evidence', definition: 'Evidence that is sufficient (quantity) and appropriate (relevance and reliability) to support the audit opinion.' },
    ],
    concepts: [
      'Detection risk is managed by the auditor through the nature, timing, and extent of audit procedures.',
      'Evidence reliability: external > internal; documentary > oral; originals > copies; auditor’s direct observation is strong.',
      'Inspection, observation, external confirmation, recalculation, reperformance, analytical procedures, and inquiry are audit procedures.',
    ],
    formulas: [
      { name: 'Audit Risk Model', expression: 'AR = IR × CR × DR', note: 'Given a fixed AR, higher RMM (IR × CR) means lower acceptable DR and more substantive work.' },
    ],
    examples: [
      {
        title: 'Setting Detection Risk',
        scenario: 'Acceptable audit risk = 5%; inherent risk = 80%; control risk = 50%.',
        steps: ['DR = AR ÷ (IR × CR)', 'DR = 0.05 ÷ (0.80 × 0.50) = 0.05 ÷ 0.40', 'DR = 0.125'],
        answer: 'Acceptable detection risk = 12.5%, so the auditor plans more extensive substantive procedures.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'RMM is assessed as high. What happens to the acceptable detection risk and the extent of substantive testing?',
        hint: 'Apply the inverse relationship in the audit risk model.',
        solution: 'Acceptable detection risk decreases, requiring more extensive and reliable substantive procedures.',
      },
    ],
    reviewQuestions: [
      'Rank external confirmation, inquiry, and observation by evidence reliability.',
      'Why does a higher control risk reduce the acceptable level of detection risk?',
    ],
    references: [
      { code: 'PSA 315 (Revised 2019)', title: 'Identifying and Assessing Risks of Material Misstatement', effectiveDate: 'Effective for periods beginning on/after Dec 15, 2021' },
      { code: 'PSA 500', title: 'Audit Evidence', effectiveDate: 'Effective Dec 15, 2009 (as amended)' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'auditing-assurance-concepts-applications-2',
    chapterNumber: 1,
    chapterTitle: 'Audit Completion',
    slug: 'audit-completion-and-going-concern',
    title: 'Audit Completion & Going Concern',
    summary: 'Subsequent events review, going-concern evaluation, written representations, and the engagement quality review.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Subsequent Events', definition: 'Events occurring between the date of the financial statements and the date of the auditor’s report, and facts discovered after the report date.' },
      { term: 'Going Concern', definition: 'The assumption that the entity will continue in operation for the foreseeable future.' },
    ],
    concepts: [
      'The auditor performs procedures to identify subsequent events up to the date of the auditor’s report, and requests written representations from management.',
      'If material uncertainty about going concern exists and is adequately disclosed, an unmodified opinion includes a “Material Uncertainty” section.',
      'The completion stage includes reviewing for unrecorded liabilities, evaluating misstatements, and obtaining the management representation letter.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Going-Concern Outcome',
        scenario: 'The entity has negative working capital and a bank loan due within 12 months without replacement financing, but management’s plans are adequately disclosed.',
        steps: ['Assess whether a material uncertainty exists.', 'If yes and disclosure is adequate, include a “Material Uncertainty Related to Going Concern” section.', 'Do not modify the opinion solely for the material uncertainty if disclosures are adequate.'],
        answer: 'Unmodified opinion with a dedicated Material Uncertainty Related to Going Concern section.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'A customer’s bankruptcy is discovered after the report date but before the financial statements are issued. What is the auditor’s responsibility?',
        hint: 'Facts after the report date.',
        solution: 'The auditor should discuss with management; if the financial statements need amendment, follow PSA 560 procedures, including re-dating or a new report as appropriate.',
      },
    ],
    reviewQuestions: [
      'What is the purpose of the management representation letter?',
      'When is a going-concern emphasis-of-matter section required?',
    ],
    references: [
      { code: 'PSA 560', title: 'Subsequent Events', effectiveDate: 'Effective Dec 15, 2009' },
      { code: 'PSA 570 (Revised)', title: 'Going Concern', effectiveDate: 'Effective for periods ending on/after Dec 15, 2016' },
    ],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'auditing-assurance-concepts-applications-2',
    chapterNumber: 2,
    chapterTitle: 'Audit Reporting',
    slug: 'forming-opinions-and-audit-reports',
    title: 'Forming the Opinion & Audit Reports',
    summary: 'Choosing and drafting unmodified, qualified, adverse, and disclaimer of opinion reports, with key audit matters.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Modified Opinion', definition: 'An opinion that is qualified, adverse, or a disclaimer because of a matter giving rise to a material (and possibly pervasive) misstatement or inability to obtain evidence.' },
      { term: 'Key Audit Matters (KAM)', definition: 'Matters of most significance in the audit of the current period’s financial statements, communicated for listed entities.' },
    ],
    concepts: [
      'Material but not pervasive → qualified opinion; material and pervasive → adverse (misstatement) or disclaimer (insufficient evidence).',
      'An Emphasis of Matter paragraph does not modify the opinion; it draws attention to appropriately presented matters.',
      'The auditor’s report has a defined structure: opinion, basis for opinion, going concern (if applicable), KAM (if required), responsibilities, and the auditor’s signature.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Selecting the Opinion Type',
        scenario: 'The auditor cannot obtain evidence for a single investment account that represents 3% of total assets, and the possible effect is not pervasive.',
        steps: ['The matter is an inability to obtain sufficient evidence.', 'The misstatement could be material but is not pervasive.', 'A qualified opinion is appropriate with a basis-for-qualified-opinion paragraph.'],
        answer: 'Qualified opinion (material but not pervasive scope limitation).',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Inventory is materially misstated and inventory pervades the financial statements. Which opinion applies?',
        hint: 'Material and pervasive misstatement.',
        solution: 'An adverse opinion, with a basis-for-adverse-opinion paragraph.',
      },
    ],
    reviewQuestions: [
      'How does an Emphasis of Matter paragraph differ from a qualified opinion?',
      'When is reporting Key Audit Matters required?',
    ],
    references: [
      { code: 'PSA 700 (Revised)', title: 'Forming an Opinion and Reporting on Financial Statements', effectiveDate: 'Effective for periods ending on/after Dec 15, 2016 (verify adoption)' },
      { code: 'PSA 705 (Revised)', title: 'Modifications to the Opinion in the Independent Auditor’s Report', effectiveDate: 'Effective for periods ending on/after Dec 15, 2016' },
      { code: 'PSA 701', title: 'Communicating Key Audit Matters', effectiveDate: 'Effective for periods ending on/after Dec 15, 2016' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'performance-management-system',
    chapterNumber: 1,
    chapterTitle: 'Responsibility Accounting & Divisional Performance',
    slug: 'responsibility-accounting-and-roi',
    title: 'Responsibility Accounting, ROI & Residual Income',
    summary: 'Measuring the performance of cost, profit, and investment centers using ROI and residual income.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Responsibility Center', definition: 'A segment whose manager is accountable for specified activities; cost, revenue, profit, or investment center.' },
      { term: 'Goal Congruence', definition: 'Aligning the manager’s and the organization’s interests so divisional decisions benefit the whole entity.' },
    ],
    concepts: [
      'ROI can be decomposed into margin (income ÷ sales) × turnover (sales ÷ assets) to diagnose divisional performance.',
      'Residual income can discourage the suboptimal rejection of profitable projects that lower a division’s ROI.',
      'Controllable margin should exclude costs a manager cannot influence.',
    ],
    formulas: [
      { name: 'ROI', expression: 'Operating Income ÷ Operating Assets = Margin × Turnover', note: 'Higher ROI indicates better use of invested assets.' },
      { name: 'Residual Income', expression: 'Operating Income − (Required Rate × Operating Assets)', note: 'Positive RI means the division earns above its required return.' },
    ],
    examples: [
      {
        title: 'ROI vs Residual Income',
        scenario: 'Division income = ₱200,000 on operating assets of ₱1,000,000. Required return = 15%.',
        steps: ['ROI = 200,000 ÷ 1,000,000 = 20%', 'RI = 200,000 − (0.15 × 1,000,000) = 200,000 − 150,000'],
        answer: 'ROI = 20%; Residual Income = ₱50,000.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'A new project yields 16% ROI with a 15% required return. Would a manager evaluated on ROI (currently 20%) accept it?',
        hint: 'Consider the effect on divisional ROI vs residual income.',
        solution: 'No — it would lower the division’s current 20% ROI, though RI would increase. This illustrates ROI’s potential goal-congruence problem.',
      },
    ],
    reviewQuestions: [
      'Why can ROI lead to goal-incongruent decisions?',
      'Distinguish a profit center from an investment center.',
    ],
    references: [{ code: 'MAS-PMS', title: 'Performance management frameworks', effectiveDate: 'Academic framework (verify against syllabus)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'performance-management-system',
    chapterNumber: 2,
    chapterTitle: 'Balanced Scorecard & Transfer Pricing',
    slug: 'balanced-scorecard-and-transfer-pricing',
    title: 'Balanced Scorecard & Transfer Pricing',
    summary: 'Using multi-perspective performance measures and setting internal transfer prices between divisions.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Balanced Scorecard', definition: 'A performance framework using financial, customer, internal process, and learning & growth perspectives.' },
      { term: 'Transfer Price', definition: 'The price charged when one division sells goods or services to another division of the same entity.' },
    ],
    concepts: [
      'The four scorecard perspectives link objectives, measures, targets, and initiatives to strategy.',
      'A general transfer-pricing rule sets the minimum at variable cost plus opportunity cost, and the maximum at the external market price.',
      'Negotiated or market-based prices are often preferred when a competitive external market exists.',
    ],
    formulas: [
      { name: 'Minimum Transfer Price', expression: 'Variable Cost + Opportunity Cost (per unit)', note: 'Opportunity cost is zero when the selling division has idle capacity.' },
    ],
    examples: [
      {
        title: 'Transfer Price with Idle Capacity',
        scenario: 'Selling division has idle capacity; variable cost = ₱40/unit; market price = ₱65/unit.',
        steps: ['Opportunity cost is zero because of idle capacity.', 'Minimum transfer price = ₱40 + ₱0 = ₱40.', 'Division can negotiate between ₱40 and ₱65.'],
        answer: 'Minimum acceptable transfer price = ₱40 per unit.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'The selling division is at full capacity. What is its minimum transfer price if variable cost is ₱40 and it can sell externally at ₱65?',
        hint: 'Include forgone contribution margin.',
        solution: 'Minimum = ₱40 + (₱65 − ₱40) = ₱65, the market price.',
      },
    ],
    reviewQuestions: [
      'Why is a balanced scorecard preferred over relying on financial measures alone?',
      'When does the opportunity cost of an internal transfer equal zero?',
    ],
    references: [{ code: 'MAS-PMS', title: 'Performance management frameworks', effectiveDate: 'Academic framework (verify against syllabus)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'auditing-assurance-specialized-industries',
    chapterNumber: 1,
    chapterTitle: 'Financial Institutions & Insurance',
    slug: 'auditing-banks-and-insurance',
    title: 'Auditing Banks & Insurance Companies',
    summary: 'Special considerations in auditing banks and insurance entities, including loan-loss estimation and reserving.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Expected Credit Loss (ECL)', definition: 'Probability-weighted estimate of credit losses used to measure impairment of financial assets.' },
      { term: 'Technical Reserves', definition: 'Liabilities an insurer recognizes for obligations under insurance contracts.' },
    ],
    concepts: [
      'Banks are heavily regulated; the auditor considers BSP regulations and capital-adequacy requirements as part of understanding the entity.',
      'Loan-loss provisioning and insurance reserving involve significant estimation, requiring enhanced audit procedures on estimates.',
      'Segregating regulatory returns from general-purpose financial statements is important.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Estimation Emphasis',
        scenario: 'A bank’s loan-loss allowance is a large, subjective estimate.',
        steps: ['Identify the estimate as a significant risk.', 'Evaluate the model, assumptions, and data used by management.', 'Test controls and perform substantive procedures including back-testing.'],
        answer: 'Treat loan-loss estimation as a significant risk; test the model and assumptions and consider an auditor’s expert.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Why is management’s estimate of insurance technical reserves challenging to audit?',
        hint: 'Consider uncertainty in future claims.',
        solution: 'Future claims are uncertain and depend on assumptions (frequency, severity, discount rates), so the estimate is subjective and requires specialist knowledge and retrospective review.',
      },
    ],
    reviewQuestions: [
      'How does prudential regulation affect the audit of a bank?',
      'What is the role of an auditor’s expert in insurance audits?',
    ],
    references: [
      { code: 'RA 8791', title: 'General Banking Law of 2000', effectiveDate: 'Effective Jun 20, 2000 (verify BSP circulars)' },
      { code: 'RA 10607', title: 'Insurance Code (as amended)', effectiveDate: 'Effective 2013 (verify IC circulars)' },
    ],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'auditing-assurance-specialized-industries',
    chapterNumber: 2,
    chapterTitle: 'Government, NPO & Cooperative Audits',
    slug: 'auditing-government-npo-cooperatives',
    title: 'Government, NPO & Cooperative Audits',
    summary: 'Assurance for government agencies (COA), not-for-profit organizations, and cooperatives with distinct accountability rules.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Accountability Audit', definition: 'A COA review covering compliance with laws and regulations and the economy, efficiency, and effectiveness of operations.' },
      { term: 'Fund Accounting', definition: 'Segregating resources into funds by purpose or restriction for nonprofit and government entities.' },
    ],
    concepts: [
      'Government agencies are audited by the Commission on Audit under PD 1445; audits may cover compliance and performance.',
      'Nonprofit entities report on restrictions, fund balances, and donor-imposed conditions; governance and related-party dealings are key risks.',
      'Cooperatives follow the Philippine Cooperative Code (RA 9520) and report to the Cooperative Development Authority.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Fund Presentation',
        scenario: 'A nonprofit receives a restricted grant for a specific program.',
        steps: ['Identify the restriction as a donor-imposed condition.', 'Track the grant in a restricted fund.', 'Present revenue as restricted until the condition is met, then reclassify.'],
        answer: 'Recognize and present restricted resources separately until the donor restriction is satisfied.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Who has the primary audit authority over national government agencies in the Philippines?',
        hint: 'Constitutional audit body.',
        solution: 'The Commission on Audit (COA), under PD 1445 and the 1987 Constitution.',
      },
    ],
    reviewQuestions: [
      'Why is fund accounting used by nonprofit organizations?',
      'What additional objectives does a government performance audit pursue?',
    ],
    references: [
      { code: 'PD 1445', title: 'Government Auditing Code of the Philippines', effectiveDate: 'Effective Jun 11, 1978 (as amended)' },
      { code: 'RA 9520', title: 'Philippine Cooperative Code of 2008', effectiveDate: 'Effective 2009' },
    ],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'statistical-analysis-with-software-application',
    chapterNumber: 1,
    chapterTitle: 'Descriptive Statistics & Probability',
    slug: 'descriptive-statistics-and-probability',
    title: 'Descriptive Statistics & Probability',
    summary: 'Summarizing data with central tendency and dispersion, and applying basic probability distributions.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Standard Deviation', definition: 'A measure of the average dispersion of observations around the mean.' },
      { term: 'Normal Distribution', definition: 'A symmetric, bell-shaped distribution described by its mean and standard deviation.' },
    ],
    concepts: [
      'Central tendency: mean (interval), median (ordinal/skewed), mode (nominal).',
      'Dispersion: range, variance, standard deviation, coefficient of variation.',
      'The empirical rule: about 68% of normal data falls within ±1σ, 95% within ±2σ, and 99.7% within ±3σ.',
    ],
    formulas: [
      { name: 'Mean', expression: 'x̄ = Σx ÷ n', note: 'Simple average of the observations.' },
      { name: 'Coefficient of Variation', expression: 'CV = (σ ÷ x̄) × 100%', note: 'Relative risk measure used to compare datasets with different means.' },
    ],
    examples: [
      {
        title: 'Computing Standard Deviation',
        scenario: 'Observations: 4, 6, 8 with a mean of 6.',
        steps: ['Deviations: −2, 0, +2', 'Squared deviations: 4, 0, 4 (sum = 8)', 'Sample variance = 8 ÷ (3 − 1) = 4; standard deviation = √4 = 2'],
        answer: 'Sample standard deviation = 2.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Mean = 50, σ = 10. Using the empirical rule, what interval contains about 95% of a normal dataset?',
        hint: 'Apply ±2σ.',
        solution: 'Approximately 50 ± (2 × 10) → from 30 to 70.',
      },
    ],
    reviewQuestions: [
      'When is the median preferred over the mean?',
      'What does a z-score of +2 indicate?',
    ],
    references: [{ code: 'STAT', title: 'Business statistics methodology', effectiveDate: 'Academic methodology (verify against syllabus)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'statistical-analysis-with-software-application',
    chapterNumber: 2,
    chapterTitle: 'Hypothesis Testing & Regression',
    slug: 'hypothesis-testing-and-regression',
    title: 'Hypothesis Testing & Regression Analysis',
    summary: 'Testing statistical hypotheses and estimating relationships using simple and multiple regression with software.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Null Hypothesis (H₀)', definition: 'The default claim that there is no effect or no difference, tested against an alternative.' },
      { term: 'p-value', definition: 'The probability of observing data at least as extreme as the sample result, assuming H₀ is true.' },
    ],
    concepts: [
      'Reject H₀ when the p-value is less than the chosen significance level (commonly 0.05), or when the test statistic exceeds the critical value.',
      'A Type I error rejects a true H₀; a Type II error fails to reject a false H₀.',
      'In regression, R² measures the proportion of variation explained, while slope coefficients estimate marginal effects.',
    ],
    formulas: [
      { name: 'Test Statistic (z)', expression: 'z = (x̄ − μ) ÷ (σ ÷ √n)', note: 'Used when σ is known and n is reasonably large.' },
      { name: 'Regression Line', expression: 'ŷ = a + bx', note: 'b is the slope (change in y per unit change in x).' },
    ],
    examples: [
      {
        title: 'One-Sample z-Test',
        scenario: 'Claims mean = 100; sample mean = 105, σ = 10, n = 25, α = 0.05 (two-tailed).',
        steps: ['z = (105 − 100) ÷ (10 ÷ 5) = 5 ÷ 2 = 2.5', 'Critical z at α = 0.05 (two-tailed) ≈ ±1.96', 'Since |2.5| > 1.96, reject H₀.'],
        answer: 'Reject the null hypothesis — the sample mean differs significantly from 100.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'A regression reports b = 2.5 with a significant p-value. Interpret the slope for a business context where y is sales and x is ad spend.',
        hint: 'Slope = marginal effect.',
        solution: 'Each additional ₱1 of ad spend is associated with ₱2.50 more in sales, on average.',
      },
    ],
    reviewQuestions: [
      'What is the difference between a Type I and a Type II error?',
      'What does a high R² imply about a regression model?',
    ],
    references: [{ code: 'STAT', title: 'Business statistics methodology', effectiveDate: 'Academic methodology (verify against syllabus)' }],
    estimatedMinutes: 35,
  },
  {
    subjectSlug: 'accounting-for-business-combinations',
    chapterNumber: 1,
    chapterTitle: 'The Acquisition Method',
    slug: 'acquisition-method-and-goodwill',
    title: 'Acquisition Method & Goodwill',
    summary: 'Applying the acquisition method to identify the acquirer, measure consideration, and recognize goodwill or a bargain purchase.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Acquirer', definition: 'The entity that obtains control of another business in a business combination.' },
      { term: 'Goodwill', definition: 'An asset representing future economic benefits from other assets acquired in a business combination that are not individually identified and separately recognized.' },
    ],
    concepts: [
      'Steps: identify the acquirer; determine the acquisition date; recognize and measure identifiable assets, liabilities, and NCI; recognize and measure goodwill or a bargain purchase.',
      'Identifiable net assets are measured at acquisition-date fair value; acquisition-related costs are expensed.',
      'A bargain purchase (negative goodwill) is recognized in profit or loss after reassessing the measurement of the identifiable net assets.',
    ],
    formulas: [
      { name: 'Goodwill', expression: 'Consideration + NCI + Previously Held Interest − Fair Value of Net Identifiable Assets', note: 'Recognize goodwill as an asset; test annually for impairment under PAS 36.' },
    ],
    examples: [
      {
        title: 'Computing Goodwill',
        scenario: 'Consideration transferred ₱5,000,000; fair value of net identifiable assets ₱4,200,000; NCI measured at ₱800,000.',
        steps: ['Goodwill = 5,000,000 + 800,000 − 4,200,000', 'Goodwill = 5,800,000 − 4,200,000'],
        answer: 'Goodwill = ₱1,600,000.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Consideration ₱3,000,000; NCI ₱500,000; fair value of net identifiable assets ₱3,700,000. Compute and classify the difference.',
        hint: 'Compare total vs identifiable net assets.',
        solution: 'Gain on bargain purchase = (3,000,000 + 500,000) − 3,700,000 = −₱200,000, i.e., a ₱200,000 bargain purchase gain recognized in profit or loss after reassessment.',
      },
    ],
    reviewQuestions: [
      'Why are acquisition-related costs expensed rather than included in consideration?',
      'How is non-controlling interest allowed to be measured under PFRS 3?',
    ],
    references: [
      { code: 'PFRS 3', title: 'Business Combinations', effectiveDate: 'Effective Jul 1, 2009 (as amended)' },
      { code: 'PAS 36', title: 'Impairment of Assets', effectiveDate: 'Effective Mar 31, 2004 (as amended)' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'accounting-for-business-combinations',
    chapterNumber: 2,
    chapterTitle: 'Consolidation & Non-Controlling Interests',
    slug: 'consolidation-and-non-controlling-interests',
    title: 'Consolidation Procedures & NCI',
    summary: 'Preparing consolidated financial statements, eliminating intercompany balances, and presenting non-controlling interests.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Control', definition: 'Power over the investee, exposure to variable returns, and the ability to use power to affect those returns (PFRS 10).' },
      { term: 'Non-Controlling Interest (NCI)', definition: 'The equity in a subsidiary not attributable, directly or indirectly, to the parent.' },
    ],
    concepts: [
      'Consolidation combines like items of assets, liabilities, income, and expenses, then eliminates the parent’s investment against its share of subsidiary equity.',
      'Intercompany balances, transactions, and unrealized profits are eliminated in full.',
      'NCI is presented within equity, separately from the equity of the owners of the parent.',
    ],
    formulas: [
      { name: 'Consolidated Equity', expression: 'Parent Equity + NCI + Post-acquisition Subsidiary Profits (parent share)', note: 'After eliminating the investment and adjusting for fair value differences.' },
    ],
    examples: [
      {
        title: 'Eliminating the Investment',
        scenario: 'Parent acquires 80% of Sub for ₱800,000. Sub’s net identifiable assets at acquisition = ₱900,000.',
        steps: ['Parent’s share = 80% × 900,000 = ₱720,000', 'NCI (proportionate) = 20% × 900,000 = ₱180,000', 'Goodwill = 800,000 − 720,000 = ₱80,000'],
        answer: 'Goodwill = ₱80,000; NCI = ₱180,000.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Parent sells inventory to Sub at a ₱20,000 profit; the goods remain unsold by year-end. What elimination is required?',
        hint: 'Unrealized intercompany profit.',
        solution: 'Eliminate the ₱20,000 unrealized profit from inventory and profit, adjusting for the NCI share if the sale was by the subsidiary to the parent.',
      },
    ],
    reviewQuestions: [
      'What are the three elements of control under PFRS 10?',
      'Where is NCI presented in the consolidated statement of financial position?',
    ],
    references: [
      { code: 'PFRS 10', title: 'Consolidated Financial Statements', effectiveDate: 'Effective Jan 1, 2013' },
      { code: 'PAS 28', title: 'Investments in Associates and Joint Ventures', effectiveDate: 'Effective Jan 1, 2013 (as amended)' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'accounting-research-methods',
    chapterNumber: 1,
    chapterTitle: 'Research Foundations',
    slug: 'research-design-and-literature-review',
    title: 'Research Design & Literature Review',
    summary: 'Framing a research problem, conducting a literature review, and choosing a quantitative or qualitative design.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Research Problem', definition: 'A clear, focused statement of the gap the study addresses.' },
      { term: 'Literature Review', definition: 'A critical synthesis of existing knowledge that positions the study and justifies the research gap.' },
    ],
    concepts: [
      'A good research problem is feasible, clear, significant, and ethical.',
      'Quantitative designs test hypotheses with numeric data; qualitative designs explore meaning and context.',
      'The literature review identifies the gap, not just summaries prior work.',
    ],
    formulas: [],
    examples: [
      {
        title: 'From Topic to Problem',
        scenario: 'Topic: “Tax compliance of small businesses.”',
        steps: ['Narrow the population and variables.', 'State a researchable problem: “What factors affect VAT compliance among micro enterprises in a given locality?”', 'Identify the gap the study will fill.'],
        answer: 'A focused, testable research problem with defined population and variables.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Rewrite “The effect of accounting on business” as a focused research problem.',
        hint: 'Specify population, variables, and setting.',
        solution: 'Example: “The effect of computerized accounting systems on the timeliness of financial reporting of small enterprises in [locality].”',
      },
    ],
    reviewQuestions: [
      'What distinguishes a research gap from a topic?',
      'When is a qualitative design more appropriate than a quantitative one?',
    ],
    references: [{ code: 'RES', title: 'Research methodology', effectiveDate: 'Academic methodology (verify institutional format)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'accounting-research-methods',
    chapterNumber: 2,
    chapterTitle: 'Data Collection, Analysis & Ethics',
    slug: 'data-analysis-and-research-ethics',
    title: 'Data Analysis & Research Ethics',
    summary: 'Sampling, collecting, and analyzing data, and applying ethical principles in accounting research.',
    difficulty: 'intermediate',
    definitions: [
      { term: 'Sampling Frame', definition: 'The list of population elements from which a sample is drawn.' },
      { term: 'Informed Consent', definition: 'Participants’ voluntary agreement to take part after being told the purpose and risks of the study.' },
    ],
    concepts: [
      'Probability sampling supports statistical generalization; non-probability sampling is used when a frame is unavailable.',
      'Analysis choices (descriptive, inferential, thematic) must match the research design and questions.',
      'Ethics cover informed consent, confidentiality, avoidance of harm, and honest reporting of results.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Choosing an Analysis',
        scenario: 'A survey tests whether audit committee size relates to firm profitability.',
        steps: ['Variables are numeric and hypothesis-driven.', 'Use inferential statistics (e.g., correlation/regression).', 'Report significance and effect size.'],
        answer: 'Quantitative analysis (correlation/regression) with reported significance.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Why should a researcher obtain informed consent before collecting survey data?',
        hint: 'Consider participant autonomy and harm.',
        solution: 'It respects autonomy, ensures participants understand the study, protects confidentiality, and upholds the ethical principle of avoiding harm.',
      },
    ],
    reviewQuestions: [
      'Distinguish probability from non-probability sampling.',
      'List three ethical requirements in human-subject business research.',
    ],
    references: [{ code: 'RES', title: 'Research methodology', effectiveDate: 'Academic methodology (verify institutional format)' }],
    estimatedMinutes: 30,
  },
  {
    subjectSlug: 'student-success-program-4',
    chapterNumber: 1,
    chapterTitle: 'Licensure & Career Readiness',
    slug: 'cpa-licensure-and-career-readiness',
    title: 'CPA Licensure & Career Readiness',
    summary: 'Understanding the CPA licensure path, the CPALE coverage, and building an accounting career.',
    difficulty: 'beginner',
    definitions: [
      { term: 'CPALE', definition: 'The Certified Public Accountant Licensure Examination administered by the PRC through the Board of Accountancy.' },
      { term: 'CPD', definition: 'Continuing Professional Development required to maintain a professional license.' },
    ],
    concepts: [
      'The CPA title is granted under RA 9298 (Philippine Accountancy Act of 2004), regulated by the PRC–Board of Accountancy.',
      'Career paths include public practice (audit, tax, advisory), commerce and industry, government, and education.',
      'Effective CPA-review habits: spaced retrieval practice, timed drills, and mastery-based review of weak topics.',
    ],
    formulas: [],
    examples: [
      {
        title: 'Spaced Review Strategy',
        scenario: 'You scored 45% on bank reconciliation.',
        steps: ['Schedule targeted review rather than re-reading everything.', 'Use retrieval practice (quizzes, flashcards) on weak topics.', 'Re-test after intervals to confirm retention.'],
        answer: 'Prioritize retrieval practice on weak topics with spaced intervals.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Name the law that regulates the Philippine accountancy profession and the body that issues the CPA license.',
        hint: 'Law and PRC body.',
        solution: 'RA 9298 (Philippine Accountancy Act of 2004); the license is issued by the PRC through the Board of Accountancy.',
      },
    ],
    reviewQuestions: [
      'What are the main pillars of the CPALE?',
      'Why is continuing professional development required for licensed CPAs?',
    ],
    references: [{ code: 'RA 9298', title: 'Philippine Accountancy Act of 2004', effectiveDate: 'Effective May 13, 2004 (verify PRC-BOA syllabus)' }],
    estimatedMinutes: 25,
  },
  {
    subjectSlug: 'student-success-program-4',
    chapterNumber: 2,
    chapterTitle: 'Professional Ethics & Well-being',
    slug: 'professional-ethics-and-well-being',
    title: 'Professional Ethics, Values & Well-being',
    summary: 'Applying professional ethics, communication, teamwork, and well-being as a future accountant.',
    difficulty: 'beginner',
    definitions: [
      { term: 'Integrity', definition: 'Being straightforward and honest in all professional and business relationships.' },
      { term: 'Objectivity', definition: 'Not allowing bias, conflict of interest, or undue influence to override professional judgements.' },
    ],
    concepts: [
      'Ethical principles: integrity, objectivity, professional competence and due care, confidentiality, and professional behaviour.',
      'Written and oral communication skills are essential for presenting financial information and findings.',
      'Managing stress and maintaining balance supports sustained academic and professional performance.',
    ],
    formulas: [],
    examples: [
      {
        title: 'An Ethical Dilemma',
        scenario: 'A supervisor pressures you to overlook an unrecorded liability before reporting.',
        steps: ['Recognize the threat to integrity and objectivity.', 'Follow the entity’s code of conduct and escalate appropriately.', 'Document the matter.'],
        answer: 'Recognize the threat, escalate through proper channels, and maintain integrity — do not misreport.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Name the five fundamental principles of professional ethics.',
        hint: 'Integrity, objectivity, competence, confidentiality, behaviour.',
        solution: 'Integrity; Objectivity; Professional competence and due care; Confidentiality; Professional behaviour.',
      },
    ],
    reviewQuestions: [
      'Why is confidentiality important even after an engagement ends?',
      'How do teamwork and communication support professional success?',
    ],
    references: [{ code: 'RA 9298', title: 'Philippine Accountancy Act of 2004', effectiveDate: 'Effective May 13, 2004' }],
    estimatedMinutes: 25,
  },
  {
    subjectSlug: 'accounting-for-special-transactions-part-2',
    chapterNumber: 1,
    chapterTitle: 'Home Office, Branch & Consignment',
    slug: 'branch-and-consignment-accounting',
    title: 'Branch & Consignment Accounting',
    summary: 'Accounting for home office and branch transactions, and consignment sales with profit to the consignor.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Home Office Account', definition: 'A reciprocal investment account on the branch’s books representing amounts provided by and owed to the home office.' },
      { term: 'Consignment', definition: 'A shipment of goods by a consignor to a consignee who sells on the consignor’s behalf; title remains with the consignor.' },
    ],
    concepts: [
      'Home office and branch accounts are reciprocal and must be reconciled before combining for consolidated statements.',
      'Goods in transit and unreconciled cash transfers are common causes of reciprocal-account differences.',
      'On consignment, the consignor recognizes revenue only when the consignee sells to a third party; unsold goods remain the consignor’s inventory.',
    ],
    formulas: [
      { name: 'Consignment Profit to Consignor', expression: 'Sales − (Cost of Goods Sold + Consignor Expenses)', note: 'Consignee commission and expenses are deducted as selling costs.' },
    ],
    examples: [
      {
        title: 'Branch Remittance in Transit',
        scenario: 'The branch remitted ₱50,000 near year-end that the home office has not yet recorded.',
        steps: ['Identify the remittance as the reconciling item.', 'Either adjust in transit or notify the home office to record it.', 'Reciprocal accounts should then agree.'],
        answer: 'Reconcile by recording the remittance in transit so home-office and branch accounts agree.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'When does a consignor recognize revenue on consigned goods?',
        hint: 'Transfer of control.',
        solution: 'When the consignee sells the goods to a third-party customer, not when the goods are shipped.',
      },
    ],
    reviewQuestions: [
      'Why must home office and branch reciprocal accounts be reconciled before consolidation?',
      'Who holds title to consigned goods?',
    ],
    references: [
      { code: 'PFRS 15', title: 'Revenue from Contracts with Customers', effectiveDate: 'Effective Jan 1, 2018' },
      { code: 'PAS 21', title: 'Effects of Changes in Foreign Exchange Rates', effectiveDate: 'Effective Jan 1, 2005 (as amended)' },
    ],
    estimatedMinutes: 40,
  },
  {
    subjectSlug: 'accounting-for-special-transactions-part-2',
    chapterNumber: 2,
    chapterTitle: 'Installment, Franchise & Construction Contracts',
    slug: 'installment-franchise-construction',
    title: 'Installment Sales, Franchise & Construction Contracts',
    summary: 'Recognizing revenue for installment sales, franchise arrangements, and long-term construction contracts.',
    difficulty: 'advanced',
    definitions: [
      { term: 'Realized Gross Profit', definition: 'In installment sales, the gross profit recognized as collections are received.' },
      { term: 'Over-Time Recognition', definition: 'Revenue recognized over time when a performance obligation is satisfied continuously, as in construction.' },
    ],
    concepts: [
      'Installment sales are recognized using the installment method only when collection is not reasonably assured; otherwise revenue is recognized at the point of sale.',
      'Long-term construction contracts use either over-time (percentage of completion) or, if criteria are not met, the point-in-time approach under PFRS 15.',
      'Franchise revenue is recognized when distinct performance obligations (rights, services, initial franchise) are satisfied.',
    ],
    formulas: [
      { name: 'Percentage of Completion', expression: 'Costs Incurred to Date ÷ Total Estimated Costs', note: 'Multiplied by transaction price to compute revenue to date.' },
      { name: 'Installment Realized Gross Profit', expression: 'Collections × Gross Profit Rate', note: 'Gross profit rate = Gross Profit ÷ Sales.' },
    ],
    examples: [
      {
        title: 'Percentage of Completion',
        scenario: 'Contract price ₱10,000,000; total estimated costs ₱8,000,000; costs incurred to date ₱2,000,000.',
        steps: ['% complete = 2,000,000 ÷ 8,000,000 = 25%', 'Revenue to date = 25% × 10,000,000 = ₱2,500,000', 'Gross profit to date = 25% × (10,000,000 − 8,000,000) = ₱500,000'],
        answer: 'Recognize ₱2,500,000 revenue and ₱500,000 gross profit to date.',
      },
    ],
    practiceProblems: [
      {
        prompt: 'Installment sales = ₱500,000; gross profit rate = 30%; collections = ₱200,000. Compute realized gross profit.',
        hint: 'Apply the gross profit rate to collections.',
        solution: 'Realized gross profit = ₱200,000 × 30% = ₱60,000.',
      },
    ],
    reviewQuestions: [
      'When is the installment method acceptable under current revenue guidance?',
      'What determines whether construction revenue is recognized over time?',
    ],
    references: [
      { code: 'PFRS 15', title: 'Revenue from Contracts with Customers', effectiveDate: 'Effective Jan 1, 2018' },
    ],
    estimatedMinutes: 40,
  },
];
