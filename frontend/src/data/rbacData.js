export const RISK_LEVELS = ['Low', 'Medium', 'High'];

const RISK_RANK = {
  Low: 1,
  Medium: 2,
  High: 3,
};

export const ROLE_POLICIES = {
  Intern: {
    id: 'intern',
    name: 'Intern',
    maxRisk: 'Low',
    summary: 'Least privilege: can only enable Low-risk tools.',
  },
  Developer: {
    id: 'developer',
    name: 'Developer',
    maxRisk: 'Medium',
    summary: 'Standard engineering access: can enable Low and Medium-risk tools.',
  },
  'Security Admin': {
    id: 'security_admin',
    name: 'Security Admin',
    maxRisk: 'High',
    summary: 'Elevated governance: can enable Low, Medium, and High-risk tools.',
  },
};

export const INITIAL_APPS = [
  {
    id: 'app-aws-iam',
    name: 'AWS IAM Console',
    status: 'Blocked',
    lastRun: 'Today 1:23pm',
    risk: 'High',
    reason: 'Controls cloud identities, roles, and policies across environments.',
  },
  {
    id: 'app-github-prod',
    name: 'GitHub Prod',
    status: 'Pending',
    lastRun: 'Yesterday 11:20am',
    risk: 'High',
    reason: 'Deploys live production code and manages protected branches.',
  },
  {
    id: 'app-payroll',
    name: 'Payroll Portal',
    status: 'Blocked',
    lastRun: 'Today 5:25pm',
    risk: 'High',
    reason: 'Contains sensitive employee compensation and PII records.',
  },
  {
    id: 'app-jira',
    name: 'Jira',
    status: 'Allowed',
    lastRun: 'Yesterday 12:26pm',
    risk: 'Low',
    reason: 'Used for sprint tracking, tickets, and day-to-day task updates.',
  },
  {
    id: 'app-figma',
    name: 'Figma',
    status: 'Allowed',
    lastRun: 'Today 6:58pm',
    risk: 'Low',
    reason: 'Shared UI/UX design files and component libraries.',
  },
  {
    id: 'app-staging-db',
    name: 'Staging DB Console',
    status: 'Pending',
    lastRun: 'Yesterday 4:10pm',
    risk: 'Medium',
    reason: 'Non-production database access for testing and QA debugging.',
  },
];

export const INITIAL_ACCESS_REQUESTS = [
  {
    id: 'req-101',
    requester: 'Alex Rivera (Intern)',
    role: 'Intern',
    appId: 'app-github-prod',
    appName: 'GitHub Prod',
    risk: 'High',
    requestedAt: '9:12 AM',
    note: 'Need hotfix access for release branch.',
  },
  {
    id: 'req-102',
    requester: 'Jordan Lee (Developer)',
    role: 'Developer',
    appId: 'app-staging-db',
    appName: 'Staging DB Console',
    risk: 'Medium',
    requestedAt: '9:28 AM',
    note: 'Investigating slow query on staging environment.',
  },
  {
    id: 'req-103',
    requester: 'Sam Patel (Intern)',
    role: 'Intern',
    appId: 'app-figma',
    appName: 'Figma',
    risk: 'Low',
    requestedAt: '9:41 AM',
    note: 'Reviewing component specs for dashboard UI.',
  },
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    time: '8:50 AM',
    event: 'POLICY_INIT',
    description: 'Loaded RBAC policy matrix for Intern, Developer, and Security Admin.',
  },
  {
    id: 'evt-2',
    time: '9:05 AM',
    event: 'ACCESS_BLOCKED',
    description: 'Default-deny applied to AWS IAM Console (High risk).',
  },
  {
    id: 'evt-3',
    time: '9:15 AM',
    event: 'ACCESS_ALLOWED',
    description: 'Verified active session on Jira (Low risk).',
  },
  {
    id: 'evt-4',
    time: '9:30 AM',
    event: 'REQUEST_QUEUED',
    description: 'New access request submitted for Staging DB Console (Medium risk).',
  },
];

export function canRoleEnableApp(roleName, appRisk) {
  const policy = ROLE_POLICIES[roleName];
  if (!policy) {
    return { allowed: false, reason: `Unknown role: ${roleName}` };
  }

  const appRank = RISK_RANK[appRisk] ?? RISK_RANK.High;
  const maxAllowedRank = RISK_RANK[policy.maxRisk] ?? RISK_RANK.Low;

  if (appRank > maxAllowedRank) {
    return {
      allowed: false,
      reason: `${roleName} (maxRisk: ${policy.maxRisk}) cannot enable ${appRisk}-risk apps.`,
    };
  }

  return { allowed: true, reason: 'Permitted by role policy.' };
}
