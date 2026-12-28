export const STAT_CARDS = [
  {
    id: 'services',
    value: '18',
    label: 'Services',
    icon: 'services',
    yCenter: 37.3,
  },
  {
    id: 'entities',
    value: '3',
    label: 'Entities',
    icon: 'entities',
    yCenter: 44.7,
  },
  {
    id: 'related-laws-primary',
    value: '24',
    label: 'Related Federal Laws',
    icon: 'gavel',
    yCenter: 52.0,
  },
  {
    id: 'kpis',
    value: '32',
    label: 'KPIs',
    icon: 'kpis',
    yCenter: 59.5,
  },
  {
    id: 'related-laws-secondary',
    value: '12',
    label: 'Related Federal Laws',
    icon: 'related',
    yCenter: 67.0,
  },
]

// Exact arc slot positions matching the reference screenshot top-to-bottom.
export const ARC_SLOTS = [
  { x: 58.2, y: 15.6, opacity: 0.22 },
  { x: 64.5, y: 19.6, opacity: 0.46 },
  { x: 69.2, y: 23.4, opacity: 0.78 },
  { x: 72.7, y: 27.2, opacity: 0.94 },
  { x: 75.5, y: 31.1, opacity: 0.96 },
  { x: 77.5, y: 34.9, opacity: 0.98 },
  { x: 79.1, y: 38.7, opacity: 1.0 },
  { x: 80.2, y: 42.6, opacity: 1.0 },
  { x: 80.9, y: 46.5, opacity: 1.0 },
  { x: 81.2, y: 50.4, opacity: 1.0 },
  { x: 80.8, y: 54.3, opacity: 1.0 },
  { x: 79.8, y: 58.2, opacity: 1.0 },
  { x: 78.4, y: 62.1, opacity: 0.98 },
  { x: 76.6, y: 66.0, opacity: 0.96 },
  { x: 74.2, y: 69.9, opacity: 0.92 },
  { x: 71.1, y: 73.7, opacity: 0.85 },
  { x: 67.3, y: 77.5, opacity: 0.72 },
  { x: 62.8, y: 81.2, opacity: 0.42 },
  { x: 58.2, y: 84.8, opacity: 0.16 },
]

// Default 19 entities matching the reference image exactly for "24 Related Federal Laws"
export const ENTITY_NODES = [
  { id: 'e01', name: 'Federal Decree...', fullTitle: 'Federal Decree-Law No. (12) of 2020 on Financial Compliance', category: 'Finance', gaps: 10, tone: 'red', lit: 1, sentiment: 41, delta: '-6%', ...ARC_SLOTS[0] },
  { id: 'e02', name: 'Bank of New Yo...', fullTitle: 'Bank of New York Mellon — Regulatory Compliance Framework', category: 'Banking', gaps: 12, tone: 'amber', lit: 2, sentiment: 56, delta: '+2%', ...ARC_SLOTS[1] },
  { id: 'e03', name: 'Federal Law No...', fullTitle: 'Federal Law No. (18) of 2022 Governing Commercial Transactions', category: 'Commerce', gaps: 12, tone: 'red', lit: 1, sentiment: 39, delta: '-5%', ...ARC_SLOTS[2] },
  { id: 'e04', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Cross-Border Data Protection Annex', category: 'Data Privacy', gaps: 25, tone: 'green', lit: 3, sentiment: 76, delta: '+8%', ...ARC_SLOTS[3] },
  { id: 'e05', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Institutional Reporting Protocol', category: 'Banking', gaps: 12, tone: 'green', lit: 3, sentiment: 72, delta: '+5%', ...ARC_SLOTS[4] },
  { id: 'e06', name: 'Emirates Citigro...', fullTitle: 'Emirates Citigroup Holdings — Privacy Alignment Standard', category: 'Privacy', gaps: 8, tone: 'red', lit: 1, sentiment: 42, delta: '-3%', ...ARC_SLOTS[5] },
  { id: 'e07', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Audit Trail Directive 2023', category: 'Compliance', gaps: 19, tone: 'red', lit: 1, sentiment: 38, delta: '-7%', ...ARC_SLOTS[6] },
  { id: 'e08', name: 'Capital One Emi...', fullTitle: 'Capital One Emirates — Consumer Consent Guideline', category: 'Consumer', gaps: 8, tone: 'amber', lit: 2, sentiment: 58, delta: '+1%', ...ARC_SLOTS[7] },
  { id: 'e09', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Digital Custody Compliance Order', category: 'Banking', gaps: 16, tone: 'amber', lit: 2, sentiment: 54, delta: '-2%', ...ARC_SLOTS[8] },
  { id: 'e10', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Third-Party Processor Addendum', category: 'Data Ops', gaps: 7, tone: 'red', lit: 1, sentiment: 44, delta: '-4%', ...ARC_SLOTS[9] },
  { id: 'e11', name: 'East West Emir...', fullTitle: 'East West Emirates Bank — Risk Disclosure Policy', category: 'Risk', gaps: 11, tone: 'amber', lit: 2, sentiment: 53, delta: '+0%', ...ARC_SLOTS[10] },
  { id: 'e12', name: 'Emirates Citigro...', fullTitle: 'Emirates Citigroup — Identity Verification Framework', category: 'Identity', gaps: 12, tone: 'green', lit: 3, sentiment: 74, delta: '+6%', ...ARC_SLOTS[11] },
  { id: 'e13', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Data Residency Requirement', category: 'Data Privacy', gaps: 14, tone: 'green', lit: 3, sentiment: 69, delta: '+4%', ...ARC_SLOTS[12] },
  { id: 'e14', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Encryption Key Mandate', category: 'Security', gaps: 12, tone: 'red', lit: 1, sentiment: 43, delta: '-3%', ...ARC_SLOTS[13] },
  { id: 'e15', name: 'Capital One Emi...', fullTitle: 'Capital One Emirates — Retention Schedule Review', category: 'Governance', gaps: 12, tone: 'green', lit: 3, sentiment: 71, delta: '+5%', ...ARC_SLOTS[14] },
  { id: 'e16', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Incident Notification Policy', category: 'Cyber', gaps: 14, tone: 'red', lit: 1, sentiment: 40, delta: '-6%', ...ARC_SLOTS[15] },
  { id: 'e17', name: 'East West Emir...', fullTitle: 'East West Emirates — Cross-Border Transfer Annex', category: 'Finance', gaps: 12, tone: 'amber', lit: 2, sentiment: 55, delta: '+1%', ...ARC_SLOTS[16] },
  { id: 'e18', name: 'Federal Decree...', fullTitle: 'Federal Decree-Law No. (42) of 2022 Promulgating the Civil Procedure Code', category: 'Healthcare', gaps: 12, tone: 'red', lit: 1, sentiment: 45, delta: '-4%', ...ARC_SLOTS[17] },
  { id: 'e19', name: 'Bank of New Yo...', fullTitle: 'Bank of New York — Legacy Regulatory Filing', category: 'Archive', gaps: 12, tone: 'red', lit: 1, sentiment: 36, delta: '-8%', ...ARC_SLOTS[18] },
]

// Distinct datasets when clicking the other 4 StatCards
export const CATEGORY_DATASETS = {
  services: [
    { id: 's01', name: 'Health License...', fullTitle: 'Digital Healthcare Facility Licensing Service', category: 'Healthcare', gaps: 4, tone: 'green', lit: 3, sentiment: 78, delta: '+6%' },
    { id: 's02', name: 'Data Breach...', fullTitle: '72-Hour Data Breach Reporting Portal', category: 'Compliance', gaps: 9, tone: 'amber', lit: 2, sentiment: 59, delta: '+2%' },
    { id: 's03', name: 'Cross-Border...', fullTitle: 'Cross-Border Transfer Permit Issuance', category: 'Privacy', gaps: 14, tone: 'red', lit: 1, sentiment: 42, delta: '-5%' },
    { id: 's04', name: 'Consent Vault...', fullTitle: 'Unified Citizen Consent Registry Service', category: 'Identity', gaps: 6, tone: 'green', lit: 3, sentiment: 81, delta: '+9%' },
    { id: 's05', name: 'E-Filing Court...', fullTitle: 'Civil Procedure Electronic Court Filing', category: 'Justice', gaps: 11, tone: 'amber', lit: 2, sentiment: 54, delta: '-1%' },
    { id: 's06', name: 'Audit Request...', fullTitle: 'Automated Statutory Audit Request Hub', category: 'Governance', gaps: 7, tone: 'green', lit: 3, sentiment: 73, delta: '+4%' },
    { id: 's07', name: 'Entity Onboard...', fullTitle: 'Regulated Entity Onboarding Gateway', category: 'Operations', gaps: 13, tone: 'red', lit: 1, sentiment: 44, delta: '-3%' },
    { id: 's08', name: 'Policy API...', fullTitle: 'Federal Decree Machine-Readable API', category: 'Digital', gaps: 5, tone: 'green', lit: 3, sentiment: 76, delta: '+7%' },
    { id: 's09', name: 'DPO Appoint...', fullTitle: 'Data Protection Officer Registration', category: 'Compliance', gaps: 8, tone: 'amber', lit: 2, sentiment: 61, delta: '+2%' },
    { id: 's10', name: 'Complaint Hub...', fullTitle: 'Public Policy Complaints Intake Service', category: 'Public', gaps: 15, tone: 'red', lit: 1, sentiment: 39, delta: '-6%' },
    { id: 's11', name: 'Records Export...', fullTitle: 'Certified Statutory Archive Export', category: 'Archive', gaps: 6, tone: 'green', lit: 3, sentiment: 70, delta: '+3%' },
  ],
  entities: [
    { id: 'ent1', name: 'UAE Data Office', fullTitle: 'UAE Data Office — Federal Data Regulatory Authority', category: 'Regulator', gaps: 3, tone: 'green', lit: 3, sentiment: 79, delta: '+5%' },
    { id: 'ent2', name: 'Ministry of...', fullTitle: 'Ministry of Health & Prevention — Compliance Division', category: 'Healthcare', gaps: 9, tone: 'amber', lit: 2, sentiment: 55, delta: '-1%' },
    { id: 'ent3', name: 'Central Bank...', fullTitle: 'Central Bank of the UAE — FinTech Supervision', category: 'Finance', gaps: 12, tone: 'red', lit: 1, sentiment: 44, delta: '-4%' },
  ],
  kpis: [
    { id: 'k01', name: 'Breach SLA...', fullTitle: '72-Hour Breach Notification Compliance Rate', category: 'Security', gaps: 4, tone: 'green', lit: 3, sentiment: 82, delta: '+7%' },
    { id: 'k02', name: 'Consent Opt...', fullTitle: 'Verified Explicit Consent Capture Ratio', category: 'Privacy', gaps: 6, tone: 'green', lit: 3, sentiment: 77, delta: '+4%' },
    { id: 'k03', name: 'Audit Turn...', fullTitle: 'Average Statutory Audit Resolution Time', category: 'Compliance', gaps: 16, tone: 'red', lit: 1, sentiment: 41, delta: '-6%' },
    { id: 'k04', name: 'Complaint SLA', fullTitle: 'Public Complaint First-Response SLA', category: 'Public', gaps: 12, tone: 'amber', lit: 2, sentiment: 53, delta: '-2%' },
    { id: 'k05', name: 'Cross-Border...', fullTitle: 'Adequacy Approval Cycle Duration', category: 'Privacy', gaps: 14, tone: 'red', lit: 1, sentiment: 38, delta: '-5%' },
    { id: 'k06', name: 'DPO Coverage', fullTitle: 'Registered Data Protection Officer Coverage', category: 'Governance', gaps: 5, tone: 'green', lit: 3, sentiment: 79, delta: '+6%' },
    { id: 'k07', name: 'Filing Error...', fullTitle: 'Electronic Civil Filing Defect Rate', category: 'Justice', gaps: 9, tone: 'amber', lit: 2, sentiment: 57, delta: '+1%' },
    { id: 'k08', name: 'Policy Sync...', fullTitle: 'Cross-Entity Regulation Alignment Score', category: 'Governance', gaps: 11, tone: 'amber', lit: 2, sentiment: 52, delta: '+0%' },
    { id: 'k09', name: 'Data Minim...', fullTitle: 'Data Minimization Adherence Index', category: 'Privacy', gaps: 7, tone: 'green', lit: 3, sentiment: 74, delta: '+3%' },
    { id: 'k10', name: 'Legacy Sunset', fullTitle: 'Deprecated Rule Retirement Progress', category: 'De-Reg', gaps: 18, tone: 'red', lit: 1, sentiment: 36, delta: '-7%' },
    { id: 'k11', name: 'API Uptime...', fullTitle: 'Regulatory Portal Service Availability', category: 'Digital', gaps: 2, tone: 'green', lit: 3, sentiment: 88, delta: '+2%' },
    { id: 'k12', name: 'Appeal Win...', fullTitle: 'Citizen Appeal Resolution Satisfaction', category: 'Public', gaps: 10, tone: 'amber', lit: 2, sentiment: 58, delta: '+2%' },
  ],
  'related-laws-secondary': [
    { id: 'rl01', name: 'Decree No. 34', fullTitle: 'Federal Decree-Law No. (34) of 2021 on Cybercrimes', category: 'Cyber', gaps: 8, tone: 'amber', lit: 2, sentiment: 57, delta: '+1%' },
    { id: 'rl02', name: 'Law No. 2...', fullTitle: 'Federal Law No. (2) of 2019 on Health ICT', category: 'Healthcare', gaps: 14, tone: 'red', lit: 1, sentiment: 42, delta: '-5%' },
    { id: 'rl03', name: 'Decree No. 46', fullTitle: 'Federal Decree-Law No. (46) of 2021 Electronic Transactions', category: 'Digital', gaps: 5, tone: 'green', lit: 3, sentiment: 76, delta: '+6%' },
    { id: 'rl04', name: 'Law No. 15...', fullTitle: 'Federal Law No. (15) of 2020 Consumer Protection', category: 'Consumer', gaps: 11, tone: 'amber', lit: 2, sentiment: 54, delta: '-1%' },
    { id: 'rl05', name: 'Decree No. 20', fullTitle: 'Federal Decree-Law No. (20) of 2018 Anti-Money Laundering', category: 'Finance', gaps: 6, tone: 'green', lit: 3, sentiment: 73, delta: '+4%' },
    { id: 'rl06', name: 'Law No. 35...', fullTitle: 'Federal Law No. (35) of 2022 Evidence in Civil Matters', category: 'Justice', gaps: 9, tone: 'amber', lit: 2, sentiment: 60, delta: '+2%' },
    { id: 'rl07', name: 'Decree No. 50', fullTitle: 'Federal Decree-Law No. (50) of 2022 Commercial Code', category: 'Commerce', gaps: 13, tone: 'red', lit: 1, sentiment: 40, delta: '-4%' },
    { id: 'rl08', name: 'Cab. Res. 12', fullTitle: 'Cabinet Resolution No. (12) of 2023 Executive Regs', category: 'Governance', gaps: 7, tone: 'green', lit: 3, sentiment: 71, delta: '+3%' },
    { id: 'rl09', name: 'Law No. 14...', fullTitle: 'Federal Law No. (14) of 2018 Central Bank Org', category: 'Finance', gaps: 12, tone: 'red', lit: 1, sentiment: 43, delta: '-3%' },
  ],
}

// Helper to map any category array onto evenly spaced vertical arc slots
export function getNodesForStat(statId) {
  if (statId === 'related-laws-primary') return ENTITY_NODES
  const raw = CATEGORY_DATASETS[statId] || ENTITY_NODES
  const count = raw.length
  if (count === 3) {
    const pick = [ARC_SLOTS[5], ARC_SLOTS[9], ARC_SLOTS[13]]
    return raw.map((item, idx) => ({ ...item, ...pick[idx], opacity: 1 }))
  }
  const startIdx = Math.max(1, Math.floor((ARC_SLOTS.length - count) / 2))
  return raw.map((item, idx) => {
    const slot = ARC_SLOTS[Math.min(ARC_SLOTS.length - 1, startIdx + idx)]
    return { ...item, x: slot.x, y: slot.y, opacity: Math.max(0.76, slot.opacity) }
  })
}

export const EXTRA_BRANCH_TARGETS = [
  { x: 52.0, y: 11.4, opacity: 0.24 },
  { x: 60.8, y: 17.4, opacity: 0.36 },
  { x: 70.6, y: 25.3, opacity: 0.38 },
  { x: 64.6, y: 79.4, opacity: 0.38 },
  { x: 52.5, y: 88.6, opacity: 0.28 },
]

export const SENTIMENT_DOT_COLUMNS = [
  1, 1, 2, 2, 3, 2, 4, 3, 4, 5, 5, 6, 8, 7, 5, 4, 5, 4, 3, 4, 3, 2, 2, 1,
]

export function makeSentimentColumns(rate = 45) {
  const shift = Math.round(((rate - 45) / 55) * 6)
  return SENTIMENT_DOT_COLUMNS.map((val, idx) => {
    const source = Math.max(0, Math.min(SENTIMENT_DOT_COLUMNS.length - 1, idx - shift))
    const base = SENTIMENT_DOT_COLUMNS[source]
    return Math.max(1, Math.min(8, Math.round(base * (0.85 + (rate / 100) * 0.25))))
  })
}

export const DEFAULT_DETAIL = {
  breadcrumb: 'KPI overview UAE law 42/2022 public complaints and AI analysis',
  category: 'Healthcare',
  titleLine1: 'Federal Decree-Law No. (42) of 2022',
  titleLine2: 'Promulgating the Civil Procedure Code',
  status: 'Active',
  updatedPrefix: 'The last update on this law was listed on listed on ',
  updatedDate: '01 Oct 2024',
  sentimentRate: '45%',
  sentimentNum: 45,
  sentimentBadge: 'Moderate',
  sentimentDelta: '-4%',
  sentimentPeriod: 'Last month',
  metrics: [
    { id: 'complaints', value: '12', labelLine1: 'Public Complains', labelLine2: '& Recommendations', icon: 'checkCircle' },
    { id: 'regulations', value: '2', labelLine1: 'Related', labelLine2: 'Regulations', icon: 'document' },
    { id: 'services', value: '18', labelLine1: 'Services', labelLine2: '', icon: 'servicesCloud' },
    { id: 'entities', value: '12', labelLine1: 'Entities Involved', labelLine2: '', icon: 'checkCircle' },
  ],
  riHeading: 'Propose De-Regulation',
  riBody: 'Multiple regulations were found to be out of date in the following domains.',
}

export const INITIAL_COMPLAINTS = [
  { id: 'c1', title: 'Redundant paper affidavit required for electronic filings', dept: 'Civil Courts', severity: 'High', status: 'Open', date: '28 Sep 2024' },
  { id: 'c2', title: 'Extended 45-day review cycle for cross-border health data', dept: 'Healthcare Ops', severity: 'High', status: 'In Review', date: '21 Sep 2024' },
  { id: 'c3', title: 'Ambiguous consent renewal interval across partner banks', dept: 'Financial Policy', severity: 'Medium', status: 'Open', date: '15 Sep 2024' },
  { id: 'c4', title: 'Duplicate audit disclosure forms across Article 14 & 22', dept: 'Compliance Unit', severity: 'Medium', status: 'Open', date: '09 Sep 2024' },
  { id: 'c5', title: 'Delayed notification webhook for regulatory updates', dept: 'Digital Portal', severity: 'Low', status: 'Resolved', date: '02 Sep 2024' },
]

export const INITIAL_REGULATIONS = [
  { id: 'r1', code: 'Cabinet Resolution No. 14/2023', title: 'Executive Standards for Electronic Civil Procedure', status: 'Outdated', overlap: 'Article 18 & 22' },
  { id: 'r2', code: 'Ministerial Decree No. 89/2021', title: 'Health Record Retention & Cross-Border Annex', status: 'Review Needed', overlap: 'Clause 7(b)' },
  { id: 'r3', code: 'Circular No. 05/2024', title: 'Digital Identity Authentication Harmonization', status: 'Aligned', overlap: 'None' },
]

export const INITIAL_RI_PROPOSALS = [
  {
    id: 'ri1',
    title: 'Consolidate Duplicate Filing Clauses (Articles 14 & 22)',
    domain: 'Civil Procedure',
    impact: '-34% Filing Time',
    confidence: 92,
    status: 'Proposed',
    rationale: 'Two overlapping disclosure rules generate 41% of public complaints and slow approvals across 18 connected services.',
  },
  {
    id: 'ri2',
    title: 'Sunset Legacy Paper Affidavit Requirement',
    domain: 'Healthcare Licensing',
    impact: '-18 Days Cycle',
    confidence: 88,
    status: 'Proposed',
    rationale: 'Digital identity verification (UAE Pass / Decree 46) supersedes physical notarization in 97% of audited submissions.',
  },
  {
    id: 'ri3',
    title: 'Harmonize Cross-Border Adequacy Window to 14 Days',
    domain: 'Data Privacy',
    impact: '+19% Sentiment',
    confidence: 84,
    status: 'Reviewing',
    rationale: 'Aligning Decree-Law 45 timelines with partner banking compliance frameworks reduces processor delays.',
  },
]

export const AI_AGENTS = [
  { id: 'my-agent', name: 'My agent', role: 'Policy Analyst', tone: 'Balanced synthesis across federal laws & KPIs' },
  { id: 'legal-counsel', name: 'Legal Counsel', role: 'Statute Auditor', tone: 'Precise clause conflicts & regulatory citations' },
  { id: 'risk-monitor', name: 'Risk Monitor', role: 'Gap Predictor', tone: 'Highlights high-gap entities & SLA risk' },
  { id: 'dereg-advisor', name: 'De-Reg Advisor', role: 'Efficiency AI', tone: 'Proposes outdated rule consolidations' },
]

export const DATA_SOURCES = [
  { id: 'gazette', name: 'UAE Federal Gazette', records: '142 laws', enabled: true },
  { id: 'complaints', name: 'Public Complaints Hub', records: '1,284 entries', enabled: true },
  { id: 'engine', name: 'AI Compliance Engine', records: 'Live sync', enabled: true },
]

export function generateAIResponse(query, context) {
  const q = query.toLowerCase()
  const title = `${context.detail.titleLine1} ${context.detail.titleLine2}`.trim()
  const agentPrefix = context.agent.id === 'legal-counsel'
    ? '[Clause Audit]'
    : context.agent.id === 'risk-monitor'
      ? '[Risk Alert]'
      : context.agent.id === 'dereg-advisor'
        ? '[De-Reg Plan]'
        : '[Synthesis]'

  if (q.includes('gap') || q.includes('risk') || q.includes('worst') || q.includes('high')) {
    return `${agentPrefix} Across the active graph, the highest gap count is on "Bank of New York — Cross-Border Data Protection Annex" (25 gaps) followed by "Audit Trail Directive 2023" (19 gaps). Focusing remediation on the top 3 red-status nodes eliminates 38% of open compliance exposure.`
  }
  if (q.includes('sentiment') || q.includes('45') || q.includes('complaint') || q.includes('drop')) {
    return `${agentPrefix} Current Sentiment Rate for "${title}" is ${context.detail.sentimentRate} (${context.detail.sentimentDelta} last month). The primary driver is redundant paper affidavit filings and 45-day cross-border review cycles across 12 open complaints.`
  }
  if (q.includes('de-reg') || q.includes('dereg') || q.includes('propose') || q.includes('out of date')) {
    return `${agentPrefix} Found 2 outdated instruments linked to ${title}: Cabinet Resolution No. 14/2023 (overlapping Articles 18 & 22) and Ministerial Decree No. 89/2021. Approving the RI Analysis de-regulation package is projected to cut filing time by 34% and lift sentiment by +19%.`
  }
  if (q.includes('simulat') || q.includes('impact') || q.includes('predict')) {
    return `${agentPrefix} Running a baseline projection on ${title}: streamlining consent renewal and sunsetting legacy affidavits raises projected sentiment from ${context.detail.sentimentRate} to ${Math.min(92, (context.detail.sentimentNum || 45) + 18)}% within 90 days. Click "+ New Simulation" in the top bar to test custom thresholds.`
  }
  return `${agentPrefix} Analyzed "${query}" in context of ${title} (${context.detail.category}, ${context.detail.sentimentRate} sentiment). ${context.activeSourceCount} active data sources confirm 24 linked federal laws, 18 connected services, and 3 actionable RI de-regulation proposals ready for review.`
}
