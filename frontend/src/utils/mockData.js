export const dashboardStats = {
  todaysCalls: 12,
  completedCalls: 8,
  pendingCalls: 4,
  aiStatus: 'Active',
  aiStatusDetail: 'All systems operational',
};

export const quickActions = [
  { id: 1, label: 'Start New Call', icon: 'phone', path: '/live-call/demo-call' },
  { id: 2, label: 'View Customers', icon: 'users', path: '/customers' },
  { id: 3, label: 'Call History', icon: 'history', path: '/calls' },
  { id: 4, label: 'Analytics', icon: 'chart', path: '/analytics' },
];

export const customers = [
  {
    id: 1,
    name: 'Sarah Mitchell',
    company: 'TechVentures Inc.',
    email: 'sarah.mitchell@techventures.com',
    phone: '+1 (555) 234-5678',
    budget: '$45,000',
    status: 'Interested',
    lastContact: '2026-08-05',
    avatar: 'SM',
    industry: 'Technology',
    pastCalls: [
      { id: 101, date: '2026-08-05', duration: '18 min', outcome: 'Follow-up scheduled' },
      { id: 102, date: '2026-07-28', duration: '12 min', outcome: 'Demo requested' },
    ],
  },
  {
    id: 2,
    name: 'James Rodriguez',
    company: 'Global Finance Corp',
    email: 'j.rodriguez@globalfinance.com',
    phone: '+1 (555) 876-5432',
    budget: '$120,000',
    status: 'Negotiating',
    lastContact: '2026-08-06',
    avatar: 'JR',
    industry: 'Finance',
    pastCalls: [
      { id: 103, date: '2026-08-06', duration: '25 min', outcome: 'Proposal sent' },
      { id: 104, date: '2026-07-30', duration: '15 min', outcome: 'Budget confirmed' },
    ],
  },
  {
    id: 3,
    name: 'Emily Chen',
    company: 'HealthPlus Solutions',
    email: 'emily.chen@healthplus.io',
    phone: '+1 (555) 345-6789',
    budget: '$28,000',
    status: 'Interested',
    lastContact: '2026-08-04',
    avatar: 'EC',
    industry: 'Healthcare',
    pastCalls: [
      { id: 105, date: '2026-08-04', duration: '22 min', outcome: 'Trial started' },
    ],
  },
  {
    id: 4,
    name: 'Michael Thompson',
    company: 'RetailMax Group',
    email: 'm.thompson@retailmax.com',
    phone: '+1 (555) 456-7890',
    budget: '$65,000',
    status: 'Rejected',
    lastContact: '2026-08-01',
    avatar: 'MT',
    industry: 'Retail',
    pastCalls: [
      { id: 106, date: '2026-08-01', duration: '8 min', outcome: 'Not interested' },
    ],
  },
  {
    id: 5,
    name: 'Lisa Anderson',
    company: 'EduLearn Platform',
    email: 'lisa@edulearn.com',
    phone: '+1 (555) 567-8901',
    budget: '$35,000',
    status: 'Interested',
    lastContact: '2026-08-06',
    avatar: 'LA',
    industry: 'Education',
    pastCalls: [
      { id: 107, date: '2026-08-06', duration: '30 min', outcome: 'Contract review' },
      { id: 108, date: '2026-07-25', duration: '20 min', outcome: 'Initial discovery' },
    ],
  },
  {
    id: 6,
    name: 'David Park',
    company: 'CloudSync Systems',
    email: 'david.park@cloudsync.io',
    phone: '+1 (555) 678-9012',
    budget: '$90,000',
    status: 'Negotiating',
    lastContact: '2026-08-03',
    avatar: 'DP',
    industry: 'Technology',
    pastCalls: [
      { id: 109, date: '2026-08-03', duration: '35 min', outcome: 'Technical review' },
    ],
  },
];

export const callHistory = [
  {
    id: 1,
    customerName: 'Sarah Mitchell',
    company: 'TechVentures Inc.',
    date: '2026-08-06',
    time: '10:30 AM',
    duration: '18 min',
    outcome: 'Follow-up scheduled',
    sentiment: 'Positive',
  },
  {
    id: 2,
    customerName: 'James Rodriguez',
    company: 'Global Finance Corp',
    date: '2026-08-06',
    time: '2:15 PM',
    duration: '25 min',
    outcome: 'Proposal sent',
    sentiment: 'Positive',
  },
  {
    id: 3,
    customerName: 'Emily Chen',
    company: 'HealthPlus Solutions',
    date: '2026-08-05',
    time: '11:00 AM',
    duration: '22 min',
    outcome: 'Trial started',
    sentiment: 'Positive',
  },
  {
    id: 4,
    customerName: 'Michael Thompson',
    company: 'RetailMax Group',
    date: '2026-08-04',
    time: '3:45 PM',
    duration: '8 min',
    outcome: 'Not interested',
    sentiment: 'Negative',
  },
  {
    id: 5,
    customerName: 'Lisa Anderson',
    company: 'EduLearn Platform',
    date: '2026-08-05',
    time: '9:00 AM',
    duration: '30 min',
    outcome: 'Contract review',
    sentiment: 'Positive',
  },
  {
    id: 6,
    customerName: 'David Park',
    company: 'CloudSync Systems',
    date: '2026-08-03',
    time: '4:30 PM',
    duration: '35 min',
    outcome: 'Technical review',
    sentiment: 'Neutral',
  },
];

export const liveTranscript = [
  { id: 1, speaker: 'Agent', text: 'Good morning Sarah, thank you for taking the time to speak with me today.', time: '10:00:05' },
  { id: 2, speaker: 'Customer', text: "Good morning! Yes, I've been looking forward to learning more about your platform.", time: '10:00:12' },
  { id: 3, speaker: 'Agent', text: 'Great! I understand you currently use a legacy CRM system. Can you tell me about your main pain points?', time: '10:00:28' },
  { id: 4, speaker: 'Customer', text: "Our biggest issue is the lack of real-time insights during sales calls. We often miss key buying signals.", time: '10:00:45' },
  { id: 5, speaker: 'Agent', text: "That's exactly what our AI Voice Co-Pilot addresses. It provides live transcription and intelligent suggestions during calls.", time: '10:01:02' },
  { id: 6, speaker: 'Customer', text: 'That sounds promising. What kind of ROI have other companies in our sector seen?', time: '10:01:18' },
];

export const aiAnalysis = {
  sentiment: 'Positive',
  sentimentScore: 78,
  engagement: 'High',
  buyingSignals: ['Asked about ROI', 'Mentioned pain points', 'Expressed interest in demo'],
  objections: ['Budget timeline concern'],
  talkRatio: { agent: 45, customer: 55 },
};

export const aiSuggestions = [
  {
    id: 1,
    type: 'objection',
    title: 'Address ROI Concern',
    text: 'Share the TechVentures case study showing 35% increase in conversion rates within 90 days.',
    priority: 'high',
  },
  {
    id: 2,
    type: 'upsell',
    title: 'Mention Enterprise Plan',
    text: 'Customer budget aligns with Enterprise tier. Highlight advanced analytics features.',
    priority: 'medium',
  },
  {
    id: 3,
    type: 'action',
    title: 'Schedule Demo',
    text: 'Customer is ready for a product demo. Offer calendar link for next week.',
    priority: 'high',
  },
];

export const meetingSummary = {
  duration: '12 min',
  keyPoints: [
    'Customer uses legacy CRM with no real-time call insights',
    'Primary need: live transcription and AI suggestions during sales calls',
    'Budget range confirmed at $45,000 annually',
    'Decision timeline: Q3 2026',
  ],
  nextSteps: [
    'Send TechVentures case study',
    'Schedule product demo for next week',
    'Prepare custom ROI analysis',
  ],
  actionItems: [
    { task: 'Send case study email', assignee: 'Agent', due: 'Today' },
    { task: 'Book demo slot', assignee: 'Agent', due: 'Tomorrow' },
  ],
};

export const analyticsData = {
  conversionRate: 68,
  interestedCustomers: 42,
  rejectedCustomers: 8,
  totalCalls: 156,
  avgCallDuration: '19 min',
  monthlyCalls: [
    { month: 'Mar', calls: 98, conversions: 62 },
    { month: 'Apr', calls: 112, conversions: 71 },
    { month: 'May', calls: 105, conversions: 68 },
    { month: 'Jun', calls: 128, conversions: 82 },
    { month: 'Jul', calls: 142, conversions: 91 },
    { month: 'Aug', calls: 156, conversions: 106 },
  ],
  sentimentBreakdown: [
    { name: 'Positive', value: 62 },
    { name: 'Neutral', value: 28 },
    { name: 'Negative', value: 10 },
  ],
  topPerformers: [
    { name: 'Sarah Mitchell', conversions: 12 },
    { name: 'James Rodriguez', conversions: 10 },
    { name: 'Emily Chen', conversions: 9 },
  ],
};

export const userProfile = {
  name: 'Alex Johnson',
  email: 'alex.johnson@company.com',
  role: 'Inside Sales Representative',
  avatar: 'AJ',
  phone: '+1 (555) 123-4567',
  department: 'Enterprise Sales',
};

export const notificationSettings = {
  emailAlerts: true,
  callReminders: true,
  aiSuggestions: true,
  weeklyReports: false,
  soundEnabled: true,
};
