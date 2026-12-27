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
    accentColor: '#EAB308',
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
    accentColor: '#CA8A04',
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
    accentColor: '#CA8A04',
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
    accentColor: '#1F2937',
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
    accentColor: '#A16207',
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
    accentColor: '#A16207',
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
    accentColor: '#EAB308',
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
  // ─────────────────────────────────────────────────────────────────────────
  // Curriculum expansion — additional BSA subjects (ACC 113–148, SSP 008).
  // References cite only widely-recognized standards/laws. Items that require
  // course-syllabus verification are explicitly flagged in the reference note.
  // ─────────────────────────────────────────────────────────────────────────
  {
    code: 'ACC 115',
    slug: 'management-science',
    title: 'Management Science',
    shortTitle: 'Mgmt Science',
    category: 'MAS',
    description:
      'Quantitative decision-making tools applied to business and accounting problems: linear programming, decision analysis, network models (PERT/CPM), inventory and queuing models, forecasting, and simulation. This is a methodology subject grounded in operations-research practice rather than a single accounting standard.',
    icon: 'Network',
    accentColor: '#EAB308',
    order: 13,
    cpaleWeight: 'MAS Elective / Quantitative Analysis',
    standards: [],
    references: [
      {
        title: 'Management Science / Operations Research methods',
        standardCode: 'MAS-QM (methodology)',
        effectiveDate: 'Academic methodology — not governed by PFRS/PAS',
        jurisdiction: 'IFRS',
        note: 'VERIFY formulas and terminology against your official course syllabus and prescribed textbook.',
      },
    ],
    formulas: [
      {
        name: 'Economic Order Quantity (EOQ)',
        formula: '√(2DS ÷ H)',
        explanation: 'D = annual demand, S = ordering cost per order, H = holding cost per unit per year.',
      },
      {
        name: 'PERT Expected Time',
        formula: '(Optimistic + 4 × Most Likely + Pessimistic) ÷ 6',
        explanation: 'Beta-weighted expected duration of a network activity.',
      },
      {
        name: 'Linear Programming Objective',
        formula: 'Optimize Z = c₁x₁ + c₂x₂ + … subject to constraints',
        explanation: 'Standard optimization form solved by graphical or simplex methods.',
      },
    ],
  },
  {
    code: 'ACC 140',
    slug: 'auditing-assurance-concepts-applications-1',
    title: 'Auditing & Assurance: Concepts and Applications 1',
    shortTitle: 'Auditing 1',
    category: 'AUD',
    description:
      'Fundamentals of independent audit and assurance engagements: professional ethics, audit planning and materiality, risk assessment, understanding internal control, evidence-gathering, and audit documentation under Philippine Standards on Auditing (PSAs).',
    icon: 'ShieldCheck',
    accentColor: '#A16207',
    order: 14,
    cpaleWeight: 'Auditing Core (Part 1)',
    standards: ['PSA 200', 'PSA 220', 'PSA 230', 'PSA 240', 'PSA 300', 'PSA 315 (Revised 2019)', 'PSA 320', 'PSA 500'],
    references: [
      {
        title: 'Overall Objectives of the Independent Auditor and the Conduct of an Audit',
        standardCode: 'PSA 200',
        effectiveDate: 'Effective for audits of periods beginning on/after Dec 15, 2009',
        jurisdiction: 'PH',
      },
      {
        title: 'Identifying and Assessing Risks of Material Misstatement',
        standardCode: 'PSA 315 (Revised 2019)',
        effectiveDate: 'Effective for periods beginning on/after Dec 15, 2021',
        jurisdiction: 'PH',
        note: 'Verify the FRSC/BOA adoption date of the latest ISA revision applicable to your exam year.',
      },
      {
        title: 'Materiality in Planning and Performing an Audit',
        standardCode: 'PSA 320',
        effectiveDate: 'Effective Dec 15, 2009 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Audit Risk Model',
        formula: 'AR = IR × CR × DR',
        explanation: 'Inherent Risk × Control Risk (Risk of Material Misstatement) is inversely related to acceptable Detection Risk.',
      },
    ],
  },
  {
    code: 'ACC 141',
    slug: 'auditing-assurance-concepts-applications-2',
    title: 'Auditing & Assurance: Concepts and Applications 2',
    shortTitle: 'Auditing 2',
    category: 'AUD',
    description:
      'Completion and reporting phase of the audit: auditing accounting estimates, related parties, fraud and going concern, subsequent events and written representations, using the work of others and group audits, forming the opinion, and the types of audit reports including key audit matters.',
    icon: 'FileCheck2',
    accentColor: '#854D0E',
    order: 15,
    cpaleWeight: 'Auditing Core (Part 2)',
    standards: ['PSA 540 (Revised)', 'PSA 550', 'PSA 560', 'PSA 570 (Revised)', 'PSA 580', 'PSA 600', 'PSA 700 (Revised)', 'PSA 701', 'PSA 705', 'PSA 706'],
    references: [
      {
        title: 'Forming an Opinion and Reporting on Financial Statements',
        standardCode: 'PSA 700 (Revised)',
        effectiveDate: 'Effective for audits of financial statements for periods ending on/after Dec 15, 2016',
        jurisdiction: 'PH',
        note: 'Verify the current PSA 700 (Revised) effective date adopted by the FRSC.',
      },
      {
        title: 'Communicating Key Audit Matters in the Independent Auditor’s Report',
        standardCode: 'PSA 701',
        effectiveDate: 'Effective for audits of financial statements for periods ending on/after Dec 15, 2016',
        jurisdiction: 'PH',
      },
      {
        title: 'Going Concern',
        standardCode: 'PSA 570 (Revised)',
        effectiveDate: 'Effective for audits of financial statements for periods ending on/after Dec 15, 2016',
        jurisdiction: 'PH',
      },
    ],
    formulas: [],
  },
  {
    code: 'ACC 148',
    slug: 'performance-management-system',
    title: 'Performance Management System',
    shortTitle: 'Perf Mgmt',
    category: 'MAS',
    description:
      'Design and use of performance measurement and management-control systems: responsibility accounting, return on investment and residual income, the balanced scorecard, key performance indicators, transfer pricing, and variance analysis. A framework-driven management accounting subject, not governed by a single PFRS/PAS standard.',
    icon: 'Gauge',
    accentColor: '#CA8A04',
    order: 16,
    cpaleWeight: 'MAS Core / Management Control',
    standards: [],
    references: [
      {
        title: 'Performance management & management-control frameworks',
        standardCode: 'MAS-PMS (framework)',
        effectiveDate: 'Academic/professional framework',
        jurisdiction: 'IFRS',
        note: 'VERIFY the specific frameworks expected in your syllabus (e.g., Balanced Scorecard, responsibility accounting, transfer pricing).',
      },
    ],
    formulas: [
      {
        name: 'Return on Investment (ROI)',
        formula: 'Operating Income ÷ Operating (Invested) Assets',
        explanation: 'Also expressed as Margin × Turnover.',
      },
      {
        name: 'Residual Income (RI)',
        formula: 'Operating Income − (Required Rate of Return × Operating Assets)',
        explanation: 'Peso profit above the minimum required return; encourages goal-congruent decisions.',
      },
      {
        name: 'Transfer Price (General Rule)',
        formula: 'Min = Variable Cost + Opportunity Cost; Max = Market Price',
        explanation: 'Range within which an internal transfer is economically acceptable to both divisions.',
      },
    ],
  },
  {
    code: 'ACC 114',
    slug: 'auditing-assurance-specialized-industries',
    title: 'Auditing & Assurance: Specialized Industries',
    shortTitle: 'Auditing Spec',
    category: 'AUD',
    description:
      'Applying assurance concepts to specialized industries and regulated entities: banks and other financial institutions, insurance companies, government/COA-audited agencies, not-for-profit organizations, and cooperatives — including each sector’s distinctive regulatory framework and audit considerations.',
    icon: 'Building2',
    accentColor: '#713F12',
    order: 17,
    cpaleWeight: 'Auditing Elective / Specialized',
    standards: ['PSA (ISAs)', 'RA 8791 (General Banking Law of 2000)', 'RA 10607 (Insurance Code, as amended)', 'PD 1445 (Government Auditing Code)', 'RA 9520 (Philippine Cooperative Code of 2008)'],
    references: [
      {
        title: 'General Banking Law of 2000',
        standardCode: 'RA 8791',
        effectiveDate: 'Effective Jun 20, 2000',
        jurisdiction: 'PH',
        note: 'Bank operations are further governed by Bangko Sentral ng Pilipinas (BSP) circulars — VERIFY the latest BSP issuances.',
      },
      {
        title: 'Insurance Code (as amended)',
        standardCode: 'RA 10607',
        effectiveDate: 'Effective 2013 (amending PD 612)',
        jurisdiction: 'PH',
        note: 'Verify current Insurance Commission circulars applicable to insurance-entity audits.',
      },
      {
        title: 'State Audit Code of the Philippines',
        standardCode: 'PD 1445',
        effectiveDate: 'Effective Jun 11, 1978 (as amended)',
        jurisdiction: 'PH',
        note: 'Governs Commission on Audit (COA) audit of government agencies; verify current COA rules.',
      },
    ],
    formulas: [],
  },
  {
    code: 'ACC 117',
    slug: 'statistical-analysis-with-software-application',
    title: 'Statistical Analysis with Software Application',
    shortTitle: 'Stat Analysis',
    category: 'AIS',
    description:
      'Business statistics supported by spreadsheet and statistical software: descriptive statistics, probability distributions, sampling and estimation, hypothesis testing, correlation and simple/multiple regression, and interpreting outputs for business decisions. A methodology subject rather than a standards-governed accounting topic.',
    icon: 'Sigma',
    accentColor: '#A16207',
    order: 18,
    cpaleWeight: 'Quantitative Methods / Software Tools',
    standards: [],
    references: [
      {
        title: 'Business statistics & data-analysis methods',
        standardCode: 'STAT (methodology)',
        effectiveDate: 'Academic methodology — not governed by PFRS/PAS',
        jurisdiction: 'IFRS',
        note: 'VERIFY the specific software and formulas required by your course (e.g., Excel Analysis ToolPak, SPSS, or R).',
      },
    ],
    formulas: [
      {
        name: 'Arithmetic Mean',
        formula: 'x̄ = Σx ÷ n',
        explanation: 'Sum of observations divided by the number of observations.',
      },
      {
        name: 'Z-score',
        formula: 'z = (x − μ) ÷ σ',
        explanation: 'Number of standard deviations an observation lies from the population mean.',
      },
      {
        name: 'Simple Linear Regression',
        formula: 'ŷ = a + bx',
        explanation: 'Least-squares line relating a dependent to an independent variable.',
      },
    ],
  },
  {
    code: 'ACC 113',
    slug: 'accounting-for-business-combinations',
    title: 'Accounting for Business Combinations',
    shortTitle: 'Business Comb',
    category: 'AFAR',
    description:
      'The acquisition method under PFRS 3 (recognizing goodwill or a bargain purchase gain, measuring non-controlling interests), consolidated financial statements under PFRS 10, investments in associates under PAS 28, joint arrangements under PFRS 11, and consolidation eliminations of intercompany transactions.',
    icon: 'GitMerge',
    accentColor: '#854D0E',
    order: 19,
    cpaleWeight: 'AFAR Core',
    standards: ['PFRS 3', 'PFRS 10', 'PAS 28', 'PFRS 11', 'PFRS 12', 'PAS 36'],
    references: [
      {
        title: 'Business Combinations',
        standardCode: 'PFRS 3',
        effectiveDate: 'Effective Jul 1, 2009 (as amended)',
        jurisdiction: 'PH',
        note: 'Requires the acquisition method; NCI may be measured at fair value or proportionate share of net identifiable assets.',
      },
      {
        title: 'Consolidated Financial Statements',
        standardCode: 'PFRS 10',
        effectiveDate: 'Effective Jan 1, 2013',
        jurisdiction: 'PH',
      },
      {
        title: 'Investments in Associates and Joint Ventures',
        standardCode: 'PAS 28',
        effectiveDate: 'Effective Jan 1, 2013 (as amended)',
        jurisdiction: 'PH',
      },
    ],
    formulas: [
      {
        name: 'Goodwill (Acquisition Method)',
        formula: 'Consideration Transferred + NCI + Previously Held Interest − Fair Value of Net Identifiable Assets',
        explanation: 'Positive excess is goodwill; negative excess is recognized immediately as a bargain purchase gain in profit or loss.',
      },
      {
        name: 'Consolidated Net Assets',
        formula: 'Parent Net Assets + Subsidiary Net Assets − Investment in Subsidiary + Adjustments for Fair Value & Goodwill',
        explanation: 'Eliminates the parent’s investment against its share of subsidiary equity.',
      },
    ],
  },
  {
    code: 'ACC 116',
    slug: 'accounting-research-methods',
    title: 'Accounting Research Methods',
    shortTitle: 'Research Methods',
    category: 'CORE',
    description:
      'Research design and method for accounting and business: formulating the research problem, reviewing literature, developing hypotheses, quantitative and qualitative designs, sampling, data collection and analysis, and research ethics and reporting. A methodology subject rather than a standards-governed topic.',
    icon: 'Microscope',
    accentColor: '#A16207',
    order: 20,
    cpaleWeight: 'Research / Capstone Foundation',
    standards: [],
    references: [
      {
        title: 'Accounting & business research methodology',
        standardCode: 'RES (methodology)',
        effectiveDate: 'Academic methodology — not governed by PFRS/PAS',
        jurisdiction: 'IFRS',
        note: 'VERIFY your institution’s required research format and citation style (e.g., APA) and any thesis handbook rules.',
      },
    ],
    formulas: [],
  },
  {
    code: 'SSP 008',
    slug: 'student-success-program-4',
    title: 'Student Success Program 4',
    shortTitle: 'SSP 4',
    category: 'CORE',
    description:
      'Capstone student-success course for BSA students: advanced academic and CPA-review study strategies, professional ethics and values, licensure and career readiness, communication and teamwork, and personal well-being as future accountants.',
    icon: 'GraduationCap',
    accentColor: '#EAB308',
    order: 21,
    cpaleWeight: 'Non-CPALE / Student Development',
    standards: ['RA 9298 (Philippine Accountancy Act of 2004)'],
    references: [
      {
        title: 'Philippine Accountancy Act of 2004',
        standardCode: 'RA 9298',
        effectiveDate: 'Effective May 13, 2004',
        jurisdiction: 'PH',
        note: 'Governs the CPA profession and licensure; VERIFY current PRC–Board of Accountancy (BOA) CPALE syllabus and requirements.',
      },
    ],
    formulas: [],
  },
  {
    code: 'ACC 142',
    slug: 'accounting-for-special-transactions-part-2',
    title: 'Accounting for Special Transactions Part 2',
    shortTitle: 'Special Trans 2',
    category: 'AFAR',
    description:
      'Advanced special transactions: home-office and branch accounting, consignment sales, installment sales and related profit recognition, franchise accounting, and accounting for long-term construction contracts under the five-step revenue model.',
    icon: 'Repeat2',
    accentColor: '#CA8A04',
    order: 22,
    cpaleWeight: 'AFAR Elective / Special Transactions',
    standards: ['PFRS 15', 'PAS 21', 'PFRS 11'],
    references: [
      {
        title: 'Revenue from Contracts with Customers',
        standardCode: 'PFRS 15',
        effectiveDate: 'Effective Jan 1, 2018',
        jurisdiction: 'PH',
        note: 'Five-step model governs long-term construction and franchise revenue recognition (over-time vs point-in-time).',
      },
      {
        title: 'Effects of Changes in Foreign Exchange Rates',
        standardCode: 'PAS 21',
        effectiveDate: 'Effective Jan 1, 2005 (as amended)',
        jurisdiction: 'PH',
        note: 'Relevant to home-office/branch accounting across currencies.',
      },
    ],
    formulas: [
      {
        name: 'Percentage of Completion',
        formula: 'Costs Incurred to Date ÷ Total Estimated Costs',
        explanation: 'Over-time revenue recognition measure when performance obligations are satisfied over time.',
      },
      {
        name: 'Installment Gross Profit',
        formula: 'Collections × Gross Profit Rate',
        explanation: 'Realized gross profit recognized as collections are received.',
      },
    ],
  },
];
