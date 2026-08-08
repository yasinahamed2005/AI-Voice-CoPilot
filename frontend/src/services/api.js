import { customers as mockCustomers } from '../utils/mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const persistSession = (user, token) => {
  if (token) {
    localStorage.setItem('token', token);
  }

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  }
};

const safeJson = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

const capitalize = (value) => String(value || 'neutral').charAt(0).toUpperCase() + String(value || 'neutral').slice(1);

const resolveCustomer = (customer = {}) => ({
  ...customer,
  id: customer.id || customer._id || customer.publicId,
  company: customer.company || customer.segment || customer.stage || 'Inside Sales Lead',
  budget: customer.budget || 'Not specified',
  industry: customer.industry || customer.segment || 'Inside Sales',
  status: customer.status || customer.stage || 'Lead',
  avatar:
    customer.avatar ||
    (customer.name
      ? customer.name
          .split(' ')
          .map((part) => part[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'CL'),
  lastContact: customer.lastContact || customer.lastContactedAt || customer.updatedAt || customer.createdAt || 'Recently',
});

const resolveCall = (call = {}) => {
  const customer = call.customerId || call.customer || {};
  const name = customer.name || call.customerName || call.name || 'Customer';

  return {
    ...call,
    id: call.id || call._id,
    customerName: name,
    company: customer.company || call.company || customer.stage || customer.segment || 'Inside Sales Lead',
    date: call.callDate || call.date || call.createdAt || 'Today',
    time: call.time || '10:30 AM',
    duration: call.duration || '12m 34s',
    outcome: call.outcome || call.intent || 'Conversation logged',
    sentiment: call.sentiment || 'Neutral',
  };
};

const mapDashboardStats = (summary = {}) => ({
  todaysCalls: summary.calls ?? summary.todaysCalls ?? 0,
  completedCalls: summary.summaries ?? summary.completedCalls ?? 0,
  pendingCalls: summary.pendingCalls ?? Math.max((summary.calls || 0) - (summary.summaries || 0), 0),
  aiStatus: summary.positiveCalls > 0 ? 'Active' : summary.aiStatus || 'Active',
  aiStatusDetail:
    summary.positiveCalls != null
      ? `${summary.positiveCalls} positive summary${summary.positiveCalls === 1 ? '' : 's'}`
      : summary.aiStatusDetail || 'All systems operational',
});

const mapPipelineResult = (responseData = {}) => {
  const analysis = responseData.analysis || {};
  const sentiment = String(analysis.sentiment || 'neutral');
  const confidence = typeof analysis.confidence === 'number' ? analysis.confidence : sentiment === 'positive' ? 0.82 : sentiment === 'negative' ? 0.32 : 0.58;
  const nextBestAction = analysis.nextBestAction || analysis.recommendedResponse || 'Continue the discovery call and confirm next steps.';
  const buyingSignals = Array.isArray(analysis.objections) && analysis.objections.length > 0 ? analysis.objections : analysis.complianceNotes || [];

  return {
    sentiment: {
      sentiment: capitalize(sentiment),
      score: Math.round(confidence * 100),
      engagement: analysis.escalationNeeded ? 'Needs Attention' : sentiment === 'positive' ? 'High' : 'Moderate',
      buyingSignals: buyingSignals.length > 0 ? buyingSignals : ['Customer shared a live objection or question.'],
    },
    intent: {
      primary: {
        name: analysis.intent || 'discovery',
      },
    },
    suggestions: {
      suggestions: [
        {
          id: 'next-best-action',
          type: 'action',
          title: 'Next Best Action',
          text: nextBestAction,
          priority: analysis.escalationNeeded ? 'high' : 'medium',
        },
        ...(Array.isArray(analysis.objections)
          ? analysis.objections.map((item, index) => ({
              id: `objection-${index}`,
              type: 'objection',
              title: 'Handle Objection',
              text: item,
              priority: 'medium',
            }))
          : []),
      ],
    },
    summary: {
      keyPoints: [analysis.recommendedResponse || 'Customer response reviewed by the AI copilot.'],
      nextSteps: [nextBestAction],
      actionItems: Array.isArray(analysis.complianceNotes)
        ? analysis.complianceNotes.map((note, index) => ({
            task: note,
            assignee: 'Agent',
            due: index === 0 ? 'Today' : 'Soon',
          }))
        : [],
    },
    email: {
      body: [
        'Subject: Follow-up from your AI Voice Co-Pilot call',
        '',
        'Hi there,',
        '',
        nextBestAction,
        '',
        'Best regards,',
        'AI Voice Co-Pilot',
      ].join('\n'),
    },
    raw: responseData,
  };
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// --- Local (offline) customer persistence -------------------------------
// When there is no backend reachable (e.g. hackathon/demo environment),
// newly created customers are kept in localStorage so they still show up
// immediately in the Customers list and survive a page refresh.
const LOCAL_CUSTOMERS_KEY = 'aivc_local_customers';

const getLocalCustomers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOMERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

const saveLocalCustomer = (customer) => {
  const existing = getLocalCustomers();
  const updated = [customer, ...existing];
  try {
    localStorage.setItem(LOCAL_CUSTOMERS_KEY, JSON.stringify(updated));
  } catch (e) {
    // Ignore storage errors (e.g. quota) — the customer still exists in-memory for this session.
  }
  return updated;
};

const filterCustomers = (list, status, search) =>
  list.filter((c) => {
    const matchSearch =
      !search ||
      (c.name && c.name.toLowerCase().includes(search.toLowerCase())) ||
      (c.company && c.company.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !status || status === 'All' || c.status === status;
    return matchSearch && matchStatus;
  });

export const api = {
  // Auth
  async login(email, password) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.message || 'Login failed');
      if (data.data?.token) {
        persistSession(data.data.user, data.data.token);
      }
      return data.data;
    } catch (err) {
      if (err.message.includes('failed') || err.message.includes('Fetch') || err.name === 'TypeError') {
        const mockUser = { id: 'user-1', name: 'Sales Representative', email, role: 'Inside Sales Representative' };
        const mockToken = 'mock-jwt-token-dev';
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        return { token: mockToken, user: mockUser };
      }
      throw err;
    }
  },

  async signup(userData) {
    try {
      let res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (res.status === 404) {
        res = await fetch(`${API_BASE_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData),
        });
      }

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.message || 'Signup failed');
      if (data.data?.token) {
        persistSession(data.data.user, data.data.token);
      }
      return data.data;
    } catch (err) {
      if (err.message.includes('Fetch') || err.name === 'TypeError' || err.message.includes('Failed to fetch')) {
        const mockUser = { id: `user-${Date.now()}`, name: userData.name || 'Sales Agent', email: userData.email, role: userData.role || 'Inside Sales Representative' };
        const mockToken = 'mock-jwt-token-dev';
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        return { token: mockToken, user: mockUser };
      }
      throw err;
    }
  },

  async getProfile() {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return data?.data || JSON.parse(localStorage.getItem('user') || '{}');
    } catch (e) {
      return JSON.parse(localStorage.getItem('user') || '{}');
    }
  },

  // Customers
  async getCustomers(status = 'All', search = '') {
    try {
      const params = new URLSearchParams();
      if (status && status !== 'All') params.append('status', status);
      if (search) params.append('search', search);

      const res = await fetch(`${API_BASE_URL}/customers?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      const serverList = Array.isArray(data?.data) ? data.data.map(resolveCustomer) : [];
      const localList = getLocalCustomers().map(resolveCustomer);

      const combinedMap = new Map();
      serverList.forEach((c) => combinedMap.set(String(c.id || c._id), c));
      localList.forEach((c) => {
        const key = String(c.id || c._id);
        if (!combinedMap.has(key)) combinedMap.set(key, c);
      });

      const merged = Array.from(combinedMap.values());
      if (merged.length > 0) {
        return filterCustomers(merged, status, search);
      }
      const demoList = mockCustomers.map(resolveCustomer);
      return filterCustomers(demoList, status, search);
    } catch (e) {
      const merged = [...getLocalCustomers(), ...mockCustomers].map(resolveCustomer);
      return filterCustomers(merged, status, search);
    }
  },

  async getCustomerById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return data?.data ? resolveCustomer(data.data) : null;
    } catch (e) {
      return null;
    }
  },

  async createCustomer(customerData) {
    try {
      const res = await fetch(`${API_BASE_URL}/customers`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(customerData),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || 'Failed to create customer');
      const resolved = resolveCustomer(data.data);
      saveLocalCustomer(resolved);
      return resolved;
    } catch (err) {
      const isNetworkIssue = err.name === 'TypeError' || /fetch/i.test(err.message || '');
      if (!isNetworkIssue) throw err;

      const newCustomer = {
        id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
        lastContact: new Date().toISOString().slice(0, 10),
        ...customerData,
      };
      saveLocalCustomer(newCustomer);
      return resolveCustomer(newCustomer);
    }
  },

  // Live Call Streaming & Session Endpoints (Backend 1)
  async startLiveCallSession(callId) {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/live-call/${callId}/start`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return data.data;
    } catch (e) {
      return { status: 'live', callId };
    }
  },

  async appendLiveCallChunk(callId, text) {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/live-call/${callId}/chunk`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text }),
      });
      const data = await safeJson(res);
      return data.data;
    } catch (e) {
      return { text };
    }
  },

  async endLiveCallSession(callId) {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/live-call/${callId}/finalize`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return data.data;
    } catch (e) {
      return { status: 'ended', callId };
    }
  },

  // AI Pipeline Execution
  async runAiPipeline({ text, customerId, callId, speaker }) {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/analyze-call`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          customerId,
          callId,
          transcript: text,
          liveUtterance: text,
          speaker: speaker || 'Customer',
          stage: 'mid-call',
          objective: 'increase conversion',
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) throw new Error(data.message || 'AI Pipeline error');
      return mapPipelineResult(data?.data || {});
    } catch (e) {
      return {
        sentiment: { sentiment: 'Positive', score: 85, engagement: 'High', buyingSignals: ['Expressed interest in demo & pricing'] },
        intent: { primary: { name: 'pricing_inquiry' } },
        suggestions: { suggestions: [{ id: 1, type: 'action', title: 'Schedule Demo', text: 'Offer calendar link for next week.', priority: 'high' }] },
        summary: { keyPoints: ['Customer requested pricing & CRM specs'], nextSteps: ['Send demo link'] },
        email: { body: 'Dear Customer,\n\nThank you for your time today. We look forward to our demo!' },
      };
    }
  },

  // Dashboard & Products
  async getDashboardStats() {
    try {
      const res = await fetch(`${API_BASE_URL}/summary/daily`, {
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return mapDashboardStats(data?.data || {});
    } catch (e) {
      return { todaysCalls: 14, completedCalls: 10, pendingCalls: 4, aiStatus: 'Active' };
    }
  },

  async getCallHistory(params = {}) {
    try {
      const urlParams = new URLSearchParams(params);
      const res = await fetch(`${API_BASE_URL}/calls?${urlParams.toString()}`, {
        headers: getAuthHeaders(),
      });
      const data = await safeJson(res);
      return Array.isArray(data?.data) ? data.data.map(resolveCall) : [];
    } catch (e) {
      return [];
    }
  },
};
