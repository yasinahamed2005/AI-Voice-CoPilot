// Fixed, dummy data for the hackathon Live Call demo.
// No telephony / speech / backend AI calls are required — the entire
// conversation is scripted and simply plays back on a timer so the
// feature can be demoed end-to-end offline.

export const demoCustomer = {
  id: 'demo-call',
  name: 'Rohan Verma',
  company: 'Walk-in / Inbound Lead',
  phone: '+91 98765 43210',
  email: 'rohan.verma@example.com',
  avatar: 'RV',
  industry: 'Retail',
  status: 'Interested',
};

// Each step represents one exchange: the customer speaks, and shortly after
// the AI Co-Pilot surfaces a suggested reply plus any updates to the live
// insight panels (intent, budget, KYC, product info, next best action...).
export const demoCallScript = [
  {
    id: 1,
    customer: 'Good morning. I am interested in buying a laptop.',
    aiSuggestion: 'Good morning! Our Pay-in-3 plan allows you to split your purchase into three payments with zero-cost EMI.',
    intent: 'Buy Laptop',
    interest: 'High',
    sentiment: 'Positive',
    showProductInfo: true,
  },
  {
    id: 2,
    customer: 'Is there any interest?',
    aiSuggestion: 'No interest is charged under the zero-cost Pay-in-3 plan, subject to the applicable product terms.',
    intent: 'Buy Laptop',
    interest: 'High',
    sentiment: 'Positive',
  },
  {
    id: 3,
    customer: 'What documents are required?',
    aiSuggestion: 'KYC requires Aadhaar, PAN and mobile verification.',
    intent: 'Buy Laptop',
    interest: 'High',
    sentiment: 'Positive',
    showKyc: true,
  },
  {
    id: 4,
    customer: 'My budget is around ₹60,000.',
    aiSuggestion: 'Customer budget detected: ₹60,000. Recommend showing suitable laptop options and Pay-in-3 eligibility.',
    intent: 'Buy Laptop',
    interest: 'High',
    sentiment: 'Positive',
    budget: '₹60,000',
  },
  {
    id: 5,
    customer: 'How can I complete the process?',
    aiSuggestion: 'Next Best Action: Send application link and collect required KYC documents.',
    intent: 'Buy Laptop',
    interest: 'High',
    sentiment: 'Positive',
    nextBestAction: 'Send application link and collect required KYC documents.',
  },
];

export const demoProductInfo = [
  { name: 'Dell Inspiron 15', price: '₹54,990', spec: 'i5, 8GB RAM, 512GB SSD', emi: '₹18,330 x 3 (zero-cost)' },
  { name: 'HP Pavilion 14', price: '₹57,499', spec: 'i5, 16GB RAM, 512GB SSD', emi: '₹19,166 x 3 (zero-cost)' },
  { name: 'Lenovo IdeaPad Slim 5', price: '₹59,990', spec: 'Ryzen 7, 16GB RAM, 512GB SSD', emi: '₹19,997 x 3 (zero-cost)' },
];

export const demoKycChecklist = [
  { label: 'Aadhaar', status: 'Required' },
  { label: 'PAN', status: 'Required' },
  { label: 'Mobile Verification', status: 'Required' },
];

export const demoCrmUpdate = {
  status: 'Interested → Application Started',
  fieldsUpdated: [
    { field: 'Intent', value: 'Buy Laptop' },
    { field: 'Budget', value: '₹60,000' },
    { field: 'Interest Level', value: 'High' },
    { field: 'Sentiment', value: 'Positive' },
    { field: 'KYC Status', value: 'Pending — Aadhaar, PAN, Mobile' },
  ],
  tags: ['Pay-in-3 Eligible', 'Laptop', 'Hot Lead'],
};

export const demoCallSummary = {
  duration: '04:15',
  keyPoints: [
    'Customer is interested in buying a laptop and asked about the Pay-in-3 zero-cost EMI plan.',
    'Confirmed no interest is charged under the Pay-in-3 plan.',
    'Customer budget confirmed at ₹60,000.',
    'Customer is ready to proceed and asked how to complete the process.',
  ],
  nextSteps: [
    'Send application link to the customer',
    'Collect Aadhaar, PAN and mobile verification for KYC',
    'Share shortlisted laptop options within ₹60,000 budget',
  ],
  actionItems: [
    { task: 'Send Pay-in-3 application link', assignee: 'Agent', due: 'Today' },
    { task: 'Collect KYC documents (Aadhaar, PAN, Mobile)', assignee: 'Agent', due: 'Today' },
    { task: 'Follow up on laptop selection', assignee: 'Agent', due: 'Tomorrow' },
  ],
};

export const demoFollowUpEmail = {
  subject: 'Your Laptop Purchase — Pay-in-3 Zero-Cost EMI Application',
  body: [
    'Subject: Your Laptop Purchase — Pay-in-3 Zero-Cost EMI Application',
    '',
    'Hi Rohan,',
    '',
    'Thank you for your time today! Here is a quick recap of what we discussed:',
    '',
    '- You are looking to buy a laptop within a budget of ₹60,000.',
    '- You are eligible for our Pay-in-3 plan — split your purchase into 3 monthly',
    '  payments with zero additional interest.',
    '- To proceed, we just need your Aadhaar, PAN and mobile verification for KYC.',
    '',
    "I've attached the application link below — once your KYC is complete, we can",
    'get your new laptop on its way.',
    '',
    'Looking forward to helping you get set up!',
    '',
    'Best regards,',
    'AI Voice Co-Pilot — Inside Sales Team',
  ].join('\n'),
};
