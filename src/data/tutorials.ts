export interface SeedTutorial {
  subjectSlug: string;
  slug: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes: number;
  objectives: string[];
  introduction: string;
  explanation: string[];
  keyTerminology: Array<{ term: string; meaning: string }>;
  formulas: Array<{ name: string; formula: string; variables: string }>;
  workedExamples: Array<{
    title: string;
    problem: string;
    steps: string[];
    journalEntries?: Array<{ account: string; debit?: number; credit?: number }>;
    finalAnswer: string;
  }>;
  commonMistakes: string[];
  practiceExercises: Array<{ question: string; hint: string; answer: string }>;
  knowledgeCheck: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  summary: string[];
  references: Array<{ code: string; title: string; effectiveDate: string }>;
}

export const SEED_TUTORIALS: SeedTutorial[] = [
  {
    subjectSlug: 'financial-accounting-reporting',
    slug: 'bank-reconciliation-mastery',
    title: 'Bank Reconciliation: Step-by-Step Mastery',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    objectives: [
      'Differentiate bank reconciling items from book reconciling items.',
      'Compute the adjusted cash balance using the bank-to-adjusted and book-to-adjusted format.',
      'Prepare accurate adjusting journal entries for book reconciling items only.',
    ],
    introduction:
      'A bank reconciliation explains the difference between the Cash balance shown in the bank statement and the Cash account balance in the company’s general ledger (book). In the Philippines, this is a core PAS 1 / cash control procedure tested heavily in FAR quizzes and exams.',
    explanation: [
      'Timing differences occur when transactions are recorded in the company’s books before the bank processes them (e.g., deposits in transit, outstanding checks). These adjust the BANK balance side.',
      'Unrecorded bank transactions appear on the bank statement before the company records them (e.g., bank service charges, NSF/DAIF checks, credit memos for bank collections, interest earned). These adjust the BOOK balance side and REQUIRE adjusting journal entries.',
      'Always apply errors to whichever party made the mistake. Note that a check correctly issued by the company for ₱5,400 but erroneously recorded by the bank as ₱4,500 is a bank error (−₱900 on the bank side).',
    ],
    keyTerminology: [
      { term: 'Deposit in Transit (DIT)', meaning: 'Cash receipts already recorded in the books but not yet credited by the bank.' },
      { term: 'Outstanding Check (OC)', meaning: 'Checks issued and recorded by the entity but not yet presented to or cleared by the bank.' },
      { term: 'NSF / DAIF Check', meaning: 'Customer check deposited but returned by the bank due to Drawn Against Insufficient Funds.' },
      { term: 'Credit Memo (CM)', meaning: 'Additions made by the bank (e.g., note collected by bank, interest income) not yet recorded in the books.' },
      { term: 'Debit Memo (DM)', meaning: 'Deductions made by the bank (e.g., service charges, checkbook printing fees) not yet recorded in the books.' },
    ],
    formulas: [
      {
        name: 'Adjusted Bank Balance',
        formula: 'Unadjusted Bank Balance + Deposits in Transit − Outstanding Checks ± Bank Errors',
        variables: 'Add deposits already recorded by book; deduct unpaid issued checks.',
      },
      {
        name: 'Adjusted Book Balance',
        formula: 'Unadjusted Book Balance + Credit Memos − Debit Memos − NSF Checks ± Book Errors',
        variables: 'Equals the true Cash balance reported in the Statement of Financial Position.',
      },
    ],
    workedExamples: [
      {
        title: 'Monthly Bank Reconciliation — Mabuhay Trading',
        problem:
          'On June 30, Mabuhay Trading’s bank statement shows ₱185,000 while its ledger Cash balance shows ₱168,500. Additional facts: Deposits in transit ₱24,000; Outstanding checks ₱38,000; Bank collected a note receivable with interest ₱7,500 (Credit Memo); Bank service charge ₱500; NSF customer check ₱4,500. Determine the adjusted cash balance and prepare adjusting entries.',
        steps: [
          'Bank side: ₱185,000 + ₱24,000 (DIT) − ₱38,000 (OC) = ₱171,000.',
          'Book side: ₱168,500 + ₱7,500 (CM) − ₱500 (SC) − ₱4,500 (NSF) = ₱171,000.',
          'Both sides equal ₱171,000 — reconciliation is balanced!',
          'Prepare adjusting journal entries ONLY for the book reconciling items (CM, service charge, and NSF check).',
        ],
        journalEntries: [
          { account: 'Cash in Bank', debit: 7500 },
          { account: 'Notes Receivable / Interest Income', credit: 7500 },
          { account: 'Bank Service Charge Expense', debit: 500 },
          { account: 'Accounts Receivable (NSF Check)', debit: 4500 },
          { account: 'Cash in Bank', credit: 5000 },
        ],
        finalAnswer: 'Adjusted Cash Balance = ₱171,000.00',
      },
    ],
    commonMistakes: [
      'Preparing journal entries for Deposits in Transit or Outstanding Checks (NEVER journalize bank-side timing items!).',
      'Deducting NSF checks from the bank side instead of the book side (the bank already deducted it).',
      'Reversing book error adjustments (ask: did Cash get overstated or understated by the error?).',
    ],
    practiceExercises: [
      {
        question: 'Bank balance is ₱92,000. DIT is ₱12,000 and OC is ₱19,000. What is the adjusted bank balance?',
        hint: 'Add DIT and subtract OC.',
        answer: '₱85,000.00 (₱92,000 + ₱12,000 − ₱19,000).',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which reconciling item requires an adjusting journal entry in the company’s books?',
        options: ['Outstanding checks', 'Deposits in transit', 'Bank service charge', 'Bank transposition error'],
        correctIndex: 2,
        explanation: 'Only book-side items (like bank service charges, NSF checks, and credit memos) require adjusting entries.',
      },
      {
        question: 'A deposit in transit is treated in the bank reconciliation as a(n):',
        options: ['Addition to bank balance', 'Deduction from bank balance', 'Addition to book balance', 'Deduction from book balance'],
        correctIndex: 0,
        explanation: 'Deposits in transit are already in the books, so they are added to the unadjusted bank balance.',
      },
    ],
    summary: [
      'Adjusted Bank Balance MUST equal Adjusted Book Balance.',
      'Bank side = DIT (+), OC (−), Bank Errors (±).',
      'Book side = Credit Memos (+), Debit Memos (−), NSF Checks (−), Book Errors (±).',
      'Only book reconciling items produce adjusting journal entries.',
    ],
    references: [
      { code: 'PAS 1', title: 'Presentation of Financial Statements (Cash)', effectiveDate: 'Effective Jan 1, 2009 (as amended)' },
      { code: 'PAS 7', title: 'Statement of Cash Flows', effectiveDate: 'Effective Jan 1, 1994 (as amended)' },
    ],
  },
  {
    subjectSlug: 'intermediate-accounting',
    slug: 'depreciation-methods-pas16',
    title: 'Depreciation Methods Under PAS 16',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    objectives: [
      'Calculate depreciable amount using historical cost and residual value.',
      'Compare Straight-Line and Double-Declining Balance depreciation schedules.',
      'Record periodic depreciation adjusting entries accurately.',
    ],
    introduction:
      'Depreciation is the systematic allocation of the depreciable amount of an item of Property, Plant and Equipment (PPE) over its useful life under PAS 16. It reflects pattern of economic benefit consumption—not market valuation.',
    explanation: [
      'Depreciable Amount = Cost − Residual (Salvage) Value. Under Straight-Line, this depreciable amount is divided evenly across the asset’s useful life.',
      'Under Double-Declining Balance (DDB), the annual rate is 2 ÷ Useful Life applied to the BEGINNING Carrying Amount (cost minus accumulated depreciation), initially ignoring residual value until carrying amount approaches residual value.',
      'Depreciation starts when the asset is available for use in the location and condition necessary for operation, and ceases at the earlier of derecognition or classification as held for sale (PFRS 5).',
    ],
    keyTerminology: [
      { term: 'Depreciable Amount', meaning: 'Cost of an asset minus its estimated residual value.' },
      { term: 'Carrying Amount (Book Value)', meaning: 'Cost minus accumulated depreciation and accumulated impairment losses.' },
      { term: 'Residual Value', meaning: 'Estimated net amount obtainable from disposal at the end of useful life.' },
    ],
    formulas: [
      { name: 'Straight-Line', formula: '(Cost − Residual Value) ÷ Useful Life', variables: 'Equal annual expense.' },
      { name: 'Double-Declining Balance', formula: 'Beginning Carrying Amount × (2 ÷ Useful Life)', variables: 'Floor carrying amount at residual value.' },
    ],
    workedExamples: [
      {
        title: 'Delivery Van — Year 1 Depreciation Comparison',
        problem: 'A delivery van costs ₱500,000, has a residual value of ₱50,000, and a 5-year useful life. Compute Year 1 depreciation under Straight-Line and DDB.',
        steps: [
          'Straight-Line: (₱500,000 − ₱50,000) ÷ 5 = ₱90,000.',
          'DDB Rate: 2 ÷ 5 = 40%.',
          'DDB Year 1: ₱500,000 × 40% = ₱200,000.',
        ],
        journalEntries: [
          { account: 'Depreciation Expense — Delivery Van', debit: 90000 },
          { account: 'Accumulated Depreciation — Delivery Van', credit: 90000 },
        ],
        finalAnswer: 'Straight-Line = ₱90,000/yr | DDB Year 1 = ₱200,000',
      },
    ],
    commonMistakes: [
      'Deducting residual value before multiplying by the DDB rate in Year 1.',
      'Allowing ending carrying amount to fall below residual value in the final year.',
      'Crediting the PPE asset account directly instead of Accumulated Depreciation.',
    ],
    practiceExercises: [
      {
        question: 'An asset costs ₱240,000 with ₱40,000 salvage value and 4-year life. What is annual Straight-Line depreciation?',
        hint: 'Subtract salvage value before dividing by 4.',
        answer: '₱50,000 per year.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Under PAS 16, depreciation of an asset begins when:',
        options: ['It is paid for in full', 'It is available for use', 'It generates first revenue', 'At the start of next fiscal year'],
        correctIndex: 1,
        explanation: 'PAS 16 para. 55 specifies depreciation starts when the asset is available for use.',
      },
    ],
    summary: [
      'Straight-Line uses (Cost − Residual) ÷ Life.',
      'DDB multiplies beginning carrying amount by (2 ÷ Life) and stops at residual value.',
    ],
    references: [
      { code: 'PAS 16', title: 'Property, Plant and Equipment', effectiveDate: 'Effective Jan 1, 2005 (as amended)' },
    ],
  },
  {
    subjectSlug: 'management-accounting',
    slug: 'cvp-breakeven-analysis',
    title: 'Cost-Volume-Profit & Break-Even Analysis',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    objectives: [
      'Compute unit contribution margin and contribution margin ratio.',
      'Determine break-even point in units and in Philippine pesos.',
      'Compute required sales volume to hit a target operating profit.',
    ],
    introduction:
      'CVP analysis helps managers answer critical planning questions: how many units must we sell to avoid a loss, and how do changes in pricing or fixed costs impact profit?',
    explanation: [
      'Every unit sold contributes (Selling Price − Variable Cost) toward covering Fixed Costs. Once fixed costs are fully covered, every additional unit’s contribution margin flows straight to operating profit.',
      'Break-even in sales pesos equals Fixed Costs ÷ Contribution Margin Ratio. To target a specific operating income before tax, simply add Target Profit to Fixed Costs in the numerator.',
    ],
    keyTerminology: [
      { term: 'Contribution Margin (CM)', meaning: 'Sales minus variable costs.' },
      { term: 'Margin of Safety', meaning: 'Excess of actual or budgeted sales over break-even sales.' },
    ],
    formulas: [
      { name: 'BEP (Units)', formula: 'Fixed Costs ÷ Unit CM', variables: 'Unit CM = Selling Price − Variable Cost' },
      { name: 'BEP (Sales)', formula: 'Fixed Costs ÷ CM Ratio', variables: 'CM Ratio = Unit CM ÷ Selling Price' },
    ],
    workedExamples: [
      {
        title: 'Coffee Shop Break-Even Point',
        problem: 'Fixed costs = ₱180,000/month. Iced latte sells for ₱150 with variable cost of ₱60. Find BEP in units and pesos.',
        steps: [
          'Unit CM = ₱150 − ₱60 = ₱90.',
          'CM Ratio = ₱90 ÷ ₱150 = 60%.',
          'BEP (Units) = ₱180,000 ÷ ₱90 = 2,000 cups.',
          'BEP (Sales) = ₱180,000 ÷ 0.60 = ₱300,000.',
        ],
        finalAnswer: '2,000 cups or ₱300,000 monthly sales',
      },
    ],
    commonMistakes: [
      'Mixing per-unit numbers with total fixed costs incorrectly.',
      'Dividing fixed costs by variable cost ratio instead of contribution margin ratio.',
    ],
    practiceExercises: [
      {
        question: 'If Target Profit is ₱90,000 with the coffee shop data above, how many cups must be sold?',
        hint: 'Add Target Profit to Fixed Costs, then divide by Unit CM (₱90).',
        answer: '3,000 cups ((₱180,000 + ₱90,000) ÷ ₱90).',
      },
    ],
    knowledgeCheck: [
      {
        question: 'At break-even point, total contribution margin equals:',
        options: ['Total sales', 'Total variable costs', 'Total fixed costs', 'Zero'],
        correctIndex: 2,
        explanation: 'Operating income = Total CM − Fixed Costs = 0, so Total CM = Fixed Costs.',
      },
    ],
    summary: [
      'Unit CM = Price − Variable Cost.',
      'BEP Units = Fixed Costs ÷ Unit CM.',
      'Required Units = (Fixed Costs + Target Profit) ÷ Unit CM.',
    ],
    references: [
      { code: 'MAS-Core', title: 'Cost-Volume-Profit Managerial Framework', effectiveDate: 'Academic Standard' },
    ],
  },
  {
    subjectSlug: 'taxation',
    slug: 'philippine-vat-eopt-overview',
    title: 'Philippine VAT Basics & EOPT Act (RA 11976)',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    objectives: [
      'Understand the 12% VAT registration threshold and standard rate in the Philippines.',
      'Distinguish Output VAT from Input VAT and compute VAT payable.',
      'Recognize key EOPT Act (RA 11976) updates effective January 2024.',
    ],
    introduction:
      'Value-Added Tax (VAT) is an indirect consumption tax levied at 12% on the sale, barter, exchange, or lease of goods or properties and services in the Philippines. Effective January 2024, RA 11976 (Ease of Paying Taxes Act) modernized VAT invoicing and recognition rules.',
    explanation: [
      'VAT-registered taxpayers compute Output VAT (12% on VATable sales) and deduct creditable Input VAT (12% on VATable purchases supported by valid VAT invoices) to determine Net VAT Payable.',
      'Under the EOPT Act (RA 11976), the tax base for VAT on both goods AND services shifted to gross sales (accrual basis), and a single principal document—the VAT Invoice—is now used for both sales of goods and services.',
      'Always verify current BIR Revenue Regulations and threshold adjustments (e.g., ₱3,000,000 VAT registration threshold adjusted periodically) for the applicable filing year.',
    ],
    keyTerminology: [
      { term: 'Output VAT', meaning: '12% VAT passed on by the seller to customers on VATable sales.' },
      { term: 'Input VAT', meaning: '12% VAT paid by a VAT-registered buyer on eligible business purchases.' },
      { term: 'VAT Invoice', meaning: 'Primary document supporting Output/Input VAT under EOPT Act (RA 11976).' },
    ],
    formulas: [
      { name: 'Net VAT Payable', formula: 'Output VAT − Creditable Input VAT', variables: 'If Input > Output, carry over excess input tax.' },
      { name: 'VAT-Exclusive from Gross', formula: 'VAT-Inclusive Price ÷ 1.12', variables: 'Extracts the net sales base.' },
    ],
    workedExamples: [
      {
        title: 'Extracting 12% VAT from Inclusive Sales',
        problem: 'A VAT-registered bookstore sells ₱112,000 (VAT-inclusive) of textbooks and incurs ₱56,000 (VAT-inclusive) of vatable supplies. Compute Net VAT Payable.',
        steps: [
          'VAT-Exclusive Sales = ₱112,000 ÷ 1.12 = ₱100,000 → Output VAT = ₱12,000.',
          'VAT-Exclusive Purchases = ₱56,000 ÷ 1.12 = ₱50,000 → Input VAT = ₱6,000.',
          'Net VAT Payable = ₱12,000 − ₱6,000 = ₱6,000.',
        ],
        finalAnswer: 'Net VAT Payable = ₱6,000.00',
      },
    ],
    commonMistakes: [
      'Multiplying a VAT-inclusive price by 12% directly instead of dividing by 1.12 first.',
      'Claiming Input VAT on non-VAT suppliers or missing VAT Invoice documentation.',
    ],
    practiceExercises: [
      {
        question: 'Compute the Output VAT included in a ₱224,000 VAT-inclusive service invoice.',
        hint: 'Multiply by 12/112 (or divide by 1.12 then multiply by 0.12).',
        answer: '₱24,000.00 (₱224,000 × 12 ÷ 112).',
      },
    ],
    knowledgeCheck: [
      {
        question: 'To extract the 12% VAT component from a VAT-inclusive amount, multiply by:',
        options: ['12%', '12 / 112', '12 / 100', '1.12'],
        correctIndex: 1,
        explanation: 'VAT-inclusive price = Net × 1.12, so VAT = Inclusive × (12 / 112).',
      },
    ],
    summary: [
      'Standard PH VAT rate is 12%.',
      'VAT Payable = Output VAT − Creditable Input VAT.',
      'RA 11976 (EOPT Act, effective Jan 2024) unified invoicing to VAT Invoice and accrual gross sales basis.',
    ],
    references: [
      { code: 'RA 10963', title: 'TRAIN Law (NIRC Amendments)', effectiveDate: 'Effective Jan 1, 2018' },
      { code: 'RA 11976', title: 'Ease of Paying Taxes (EOPT) Act', effectiveDate: 'Effective Jan 22, 2024' },
    ],
  },
];
