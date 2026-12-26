export interface SeedSubject {
  code: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: 'FAR' | 'AFAR' | 'MAS' | 'AUD' | 'TAX' | 'RFBT' | 'AIS' | 'CORE';
  description: string;
  icon: string;
  accentColor: string;
  order: number;
  cpaleWeight: string;
  standards: string[];
  references: Array<{
    title: string;
    standardCode: string;
    effectiveDate: string;
    jurisdiction: 'PH' | 'IFRS' | 'PH-BIR';
    note?: string;
  }>;
  formulas: Array<{ name: string; formula: string; explanation: string }>;
}

export const SEED_SUBJECTS: SeedSubject[] = [
  {
    code: 'FAR',
    slug: 'financial-accounting-reporting',
    title: 'Financial Accounting and Reporting',
    shortTitle: 'FAR',
    category: 'FAR',
    description:
      'Foundations of double-entry bookkeeping, accounting cycle, adjusting entries, bank reconciliation, receivables, inventories, and financial statement preparation under PFRS/PAS.',
    icon: 'BookOpen',
    accentColor: '#2556eb',
    order: 1,
    cpaleWeight: '14.3% (CPALE FAR)',
    standards: ['PAS 1', 'PAS 2', 'PAS 7', 'PAS 16'],
    references: [
      {
        title: 'Presentation of Financial Statements',
        standardCode: 'PAS 1',
        effectiveDate: 'Effective Jan 1, 2009 (as amended)',
        jurisdiction: 'PH',
        note: 'Governs complete set of financial statements and current/noncurrent classification.',
      },
      {
        title: 'Inventories',
        standardCode: 'PAS 2',
        effectiveDate: 'Effective Jan 1, 2005 (as amended)',
        jurisdiction: 'PH',
        note: 'Permits FIFO and Weighted Average cost formulas; prohibits LIFO.',
      },
      {
        title: 'Statement of Cash Flows',
        standardCode: 'PAS 7',
        effectiveDate: 'Effective Jan 1, 1994 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Accounting Equation',
        formula: 'Assets = Liabilities + Equity',
        explanation: 'Core structural identity underlying double-entry bookkeeping.',
      },
      {
        name: 'Cost of Goods Sold',
        formula: 'Beginning Inventory + Net Purchases − Ending Inventory',
        explanation: 'Periodic inventory system computation of merchandise sold.',
      },
    ],
  },
  {
    code: 'CFAS',
    slug: 'conceptual-framework-standards',
    title: 'Conceptual Framework and Accounting Standards',
    shortTitle: 'CFAS',
    category: 'CORE',
    description:
      'Objective of general-purpose financial reporting, qualitative characteristics, elements of financial statements, recognition criteria, and measurement bases.',
    icon: 'Compass',
    accentColor: '#4f46e5',
    order: 2,
    cpaleWeight: 'Core Foundation',
    standards: ['Revised Conceptual Framework (2018)', 'PAS 8', 'PAS 10'],
    references: [
      {
        title: 'Revised Conceptual Framework for Financial Reporting',
        standardCode: 'CF 2018 (PH 2020)',
        effectiveDate: 'Effective Jan 1, 2020 (FRSC PH adoption)',
        jurisdiction: 'PH',
        note: 'Defines fundamental qualities (Relevance, Faithful Representation) and enhancing qualities.',
      },
      {
        title: 'Accounting Policies, Changes in Accounting Estimates and Errors',
        standardCode: 'PAS 8',
        effectiveDate: 'Effective Jan 1, 2005 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Comprehensive Income',
        formula: 'Net Income + Other Comprehensive Income (OCI)',
        explanation: 'Total change in equity from non-owner sources during the period.',
      },
    ],
  },
  {
    code: 'INTACC',
    slug: 'intermediate-accounting',
    title: 'Intermediate Accounting',
    shortTitle: 'Intermediate',
    category: 'FAR',
    description:
      'In-depth accounting for cash & cash equivalents, receivables, investments, property plant & equipment, intangibles, liabilities, leases, and shareholders’ equity.',
    icon: 'Layers',
    accentColor: '#1d44d8',
    order: 3,
    cpaleWeight: 'Core of FAR',
    standards: ['PAS 16', 'PAS 36', 'PAS 38', 'PFRS 9', 'PFRS 15', 'PFRS 16'],
    references: [
      {
        title: 'Property, Plant and Equipment',
        standardCode: 'PAS 16',
        effectiveDate: 'Effective Jan 1, 2005 (as amended)',
        jurisdiction: 'PH',
      },
      {
        title: 'Revenue from Contracts with Customers',
        standardCode: 'PFRS 15',
        effectiveDate: 'Effective Jan 1, 2018',
        jurisdiction: 'PH',
        note: 'Five-step revenue recognition model.',
      },
      {
        title: 'Leases',
        standardCode: 'PFRS 16',
        effectiveDate: 'Effective Jan 1, 2019',
        jurisdiction: 'PH',
        note: 'Right-of-use asset and lease liability model for lessees.',
      },
    ],
    formulas: [
      {
        name: 'Straight-Line Depreciation',
        formula: '(Cost − Residual Value) ÷ Useful Life',
        explanation: 'Systematic allocation of depreciable amount over useful life.',
      },
      {
        name: 'Net Realizable Value (AR)',
        formula: 'Accounts Receivable − Allowance for Doubtful Accounts',
        explanation: 'Carrying amount of trade receivables on the balance sheet.',
      },
    ],
  },
  {
    code: 'AFAR',
    slug: 'advanced-financial-accounting',
    title: 'Advanced Financial Accounting',
    shortTitle: 'AFAR',
    category: 'AFAR',
    description:
      'Business combinations, consolidated financial statements, foreign currency transactions, home office and branch accounting, and installment/construction contracts.',
    icon: 'GitMerge',
    accentColor: '#6d28d9',
    order: 4,
    cpaleWeight: '14.3% (CPALE AFAR)',
    standards: ['PFRS 3', 'PFRS 10', 'PAS 21', 'PFRS 11'],
    references: [
      {
        title: 'Business Combinations',
        standardCode: 'PFRS 3',
        effectiveDate: 'Effective Jul 1, 2009 (as amended)',
        jurisdiction: 'PH',
        note: 'Requires acquisition method for recognizing goodwill or bargain purchase gain.',
      },
      {
        title: 'Consolidated Financial Statements',
        standardCode: 'PFRS 10',
        effectiveDate: 'Effective Jan 1, 2013',
        jurisdiction: 'PH',
      },
      {
        title: 'Effects of Changes in Foreign Exchange Rates',
        standardCode: 'PAS 21',
        effectiveDate: 'Effective Jan 1, 2005 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Goodwill (Acquisition Method)',
        formula: 'Consideration Transferred + NCI − Fair Value of Net Identifiable Assets',
        explanation: 'Positive excess recognized as an asset; negative excess is bargain purchase gain.',
      },
    ],
  },
  {
    code: 'COST',
    slug: 'cost-accounting',
    title: 'Cost Accounting',
    shortTitle: 'Cost Acct',
    category: 'AFAR',
    description:
      'Manufacturing cost flows, job-order costing, process costing, equivalent units (FIFO & Weighted Average), joint and by-products, standard costing, and ABC.',
    icon: 'Factory',
    accentColor: '#7c3aed',
    order: 5,
    cpaleWeight: 'CPALE AFAR / MAS',
    standards: ['PAS 2 (Conversion Costs)', 'Cost Management Framework'],
    references: [
      {
        title: 'Cost of Inventories (Conversion Costs)',
        standardCode: 'PAS 2.12–14',
        effectiveDate: 'Effective Jan 1, 2005',
        jurisdiction: 'PH',
        note: 'Fixed production overhead is allocated based on normal capacity.',
      },
    ],
    formulas: [
      {
        name: 'Cost of Goods Manufactured',
        formula: 'Beg. WIP + Total Manufacturing Costs − End. WIP',
        explanation: 'Total cost of units completed and transferred to Finished Goods.',
      },
      {
        name: 'Predetermined Overhead Rate',
        formula: 'Estimated Annual FOH ÷ Estimated Allocation Base',
        explanation: 'Applied overhead rate used under normal costing.',
      },
    ],
  },
  {
    code: 'MAS',
    slug: 'management-accounting',
    title: 'Management Accounting',
    shortTitle: 'MAS',
    category: 'MAS',
    description:
      'Cost-Volume-Profit analysis, absorption vs. variable costing, budgeting, variance analysis, responsibility accounting, and short-term relevant costing decisions.',
    icon: 'TrendingUp',
    accentColor: '#2563eb',
    order: 6,
    cpaleWeight: '14.3% (CPALE MAS)',
    standards: ['IMA / Managerial Accounting Framework'],
    references: [
      {
        title: 'Managerial Decision & CVP Analytical Standards',
        standardCode: 'MAS-Core',
        effectiveDate: 'Ongoing Academic Standard',
        jurisdiction: 'IFRS',
      },
    ],
    formulas: [
      {
        name: 'Break-Even Point (Units)',
        formula: 'Fixed Costs ÷ (Selling Price − Variable Cost per Unit)',
        explanation: 'Volume required to earn zero operating income.',
      },
      {
        name: 'Contribution Margin Ratio',
        formula: '(Sales − Variable Costs) ÷ Sales',
        explanation: 'Fraction of each sales peso contributing to fixed cost coverage and profit.',
      },
    ],
  },
  {
    code: 'AUD',
    slug: 'auditing-assurance',
    title: 'Auditing and Assurance',
    shortTitle: 'Auditing',
    category: 'AUD',
    description:
      'Audit planning, materiality, risk assessment, internal control evaluation, substantive procedures, audit sampling, audit reports, and professional ethics under PSAs.',
    icon: 'ShieldCheck',
    accentColor: '#0f1c38',
    order: 7,
    cpaleWeight: '14.3% (CPALE AUD)',
    standards: ['PSA 200', 'PSA 315 (Revised 2019)', 'PSA 330', 'PSA 500', 'PSA 700'],
    references: [
      {
        title: 'Overall Objectives of the Independent Auditor',
        standardCode: 'PSA 200',
        effectiveDate: 'Effective for audits of periods beginning on/after Dec 15, 2009',
        jurisdiction: 'PH',
      },
      {
        title: 'Identifying and Assessing Risks of Material Misstatement',
        standardCode: 'PSA 315 (Revised 2019)',
        effectiveDate: 'Effective for periods beginning on/after Dec 15, 2021',
        jurisdiction: 'PH',
      },
      {
        title: 'Audit Evidence',
        standardCode: 'PSA 500',
        effectiveDate: 'Effective Dec 15, 2009 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Audit Risk Model',
        formula: 'AR = IR × CR × DR',
        explanation: 'Audit Risk equals Inherent Risk × Control Risk × Detection Risk.',
      },
    ],
  },
  {
    code: 'TAX',
    slug: 'taxation',
    title: 'Taxation',
    shortTitle: 'Taxation',
    category: 'TAX',
    description:
      'Philippine National Internal Revenue Code covering income taxation (individuals & corporations), VAT, percentage taxes, excise, estate & donor’s tax, and remedies.',
    icon: 'Landmark',
    accentColor: '#1e39af',
    order: 8,
    cpaleWeight: '14.3% (CPALE TAX)',
    standards: ['NIRC (as amended)', 'TRAIN (RA 10963)', 'CREATE (RA 11534)', 'EOPT (RA 11976)'],
    references: [
      {
        title: 'Tax Reform for Acceleration and Inclusion Act',
        standardCode: 'RA 10963 (TRAIN)',
        effectiveDate: 'Effective Jan 1, 2018 (2023+ PIT schedule)',
        jurisdiction: 'PH-BIR',
        note: 'Verify latest BIR Revenue Regulations for current filing year rates and thresholds.',
      },
      {
        title: 'Corporate Recovery and Tax Incentives for Enterprises Act',
        standardCode: 'RA 11534 (CREATE)',
        effectiveDate: 'Effective Jul 1, 2020 (RCIT 25% / 20% MSME)',
        jurisdiction: 'PH-BIR',
      },
      {
        title: 'Ease of Paying Taxes Act',
        standardCode: 'RA 11976 (EOPT)',
        effectiveDate: 'Effective Jan 22, 2024',
        jurisdiction: 'PH-BIR',
        note: 'Standardized invoicing and VAT accrual basis on gross sales of services and goods.',
      },
    ],
    formulas: [
      {
        name: 'VAT Payable',
        formula: 'Output VAT (12%) − Input VAT',
        explanation: 'Standard 12% Philippine VAT on vatable sales net of creditable input tax.',
      },
    ],
  },
  {
    code: 'RFBT',
    slug: 'business-law-regulations',
    title: 'Business Law and Regulations',
    shortTitle: 'RFBT',
    category: 'RFBT',
    description:
      'Law on obligations and contracts, sales, negotiable instruments, agency, credit transactions, Revised Corporation Code, and special business laws in the Philippines.',
    icon: 'Scale',
    accentColor: '#355ba2',
    order: 9,
    cpaleWeight: '14.3% (CPALE RFBT)',
    standards: ['Civil Code Book IV', 'RA 11232 (RCC)', 'RA 9520 (Cooperatives)'],
    references: [
      {
        title: 'Revised Corporation Code of the Philippines',
        standardCode: 'RA 11232',
        effectiveDate: 'Effective Feb 23, 2019',
        jurisdiction: 'PH',
        note: 'Allows One Person Corporations (OPC) and perpetual corporate term by default.',
      },
      {
        title: 'Civil Code of the Philippines (Obligations & Contracts)',
        standardCode: 'RA 386, Book IV',
        effectiveDate: 'Effective Aug 30, 1950',
        jurisdiction: 'PH',
      },
    ],
    formulas: [],
  },
  {
    code: 'FINMAN',
    slug: 'financial-management',
    title: 'Financial Management',
    shortTitle: 'FinMan',
    category: 'MAS',
    description:
      'Time value of money, capital budgeting (NPV, IRR, Payback), cost of capital (WACC), working capital policy, financial ratios, and risk-return valuation.',
    icon: 'Calculator',
    accentColor: '#2556eb',
    order: 10,
    cpaleWeight: 'Core of MAS',
    standards: ['Corporate Finance Valuation Principles'],
    references: [
      {
        title: 'Time Value of Money & Discounted Cash Flow',
        standardCode: 'DCF-Core',
        effectiveDate: 'Foundational Finance Principle',
        jurisdiction: 'IFRS',
      },
    ],
    formulas: [
      {
        name: 'Current Ratio',
        formula: 'Current Assets ÷ Current Liabilities',
        explanation: 'Short-term liquidity indicator.',
      },
      {
        name: 'Net Present Value (NPV)',
        formula: 'Σ [CFₜ ÷ (1 + r)ᵗ] − Initial Investment',
        explanation: 'Accept independent project if NPV > 0.',
      },
    ],
  },
  {
    code: 'AIS',
    slug: 'accounting-information-systems',
    title: 'Accounting Information Systems',
    shortTitle: 'AIS',
    category: 'AIS',
    description:
      'Transaction cycles (revenue, expenditure, production, payroll), ERP architecture, internal controls, flowcharting, database normalization, and IT audit controls.',
    icon: 'Database',
    accentColor: '#4338ca',
    order: 11,
    cpaleWeight: 'Core BSA / IT Controls',
    standards: ['COSO Internal Control Framework (2013)', 'COBIT'],
    references: [
      {
        title: 'COSO Internal Control — Integrated Framework',
        standardCode: 'COSO 2013',
        effectiveDate: 'Issued May 2013',
        jurisdiction: 'IFRS',
        note: 'Five components: Control Environment, Risk Assessment, Control Activities, Info & Comm, Monitoring.',
      },
    ],
    formulas: [],
  },
  {
    code: 'PARTCORP',
    slug: 'partnership-corporation-accounting',
    title: 'Partnership and Corporation Accounting',
    shortTitle: 'Part & Corp',
    category: 'FAR',
    description:
      'Partnership formation, operations, profit/loss sharing, dissolution, liquidation, corporate share issuance, treasury stock, dividends, and retained earnings.',
    icon: 'Users',
    accentColor: '#5b21b6',
    order: 12,
    cpaleWeight: 'Core BSA / FAR & AFAR',
    standards: ['Civil Code Arts. 1767–1867', 'RA 11232 (RCC)', 'PAS 32'],
    references: [
      {
        title: 'Law on Partnership',
        standardCode: 'Civil Code Arts. 1767–1867',
        effectiveDate: 'Effective Aug 30, 1950',
        jurisdiction: 'PH',
      },
      {
        title: 'Revised Corporation Code — Capital Stock & Dividends',
        standardCode: 'RA 11232',
        effectiveDate: 'Effective Feb 23, 2019',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Share Capital (Par Value Issuance)',
        formula: 'Shares Issued × Par Value (Excess → Share Premium)',
        explanation: 'Separates legal capital from Additional Paid-In Capital (APIC).',
      },
    ],
  },
];
