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
];
