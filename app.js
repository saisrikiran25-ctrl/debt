// ================= STATE MANAGEMENT =================
const DEFAULT_THEME = 'light';
const LOCAL_STORAGE_KEY = 'decision_debt_tracker_state';

// Pre-loaded realistic sample data
const DEFAULT_DECISIONS = [
  {
    id: 'dec-1',
    title: 'Should I accept the freelance backend gig?',
    category: 'Money',
    context: 'A local agency offered me a Node/Postgres database build. The pay is excellent ($45/hr), but it will demand 15 hours a week for 6 weeks, which might conflict directly with my final exam prep.',
    deadline: '2026-06-20',
    urgency: 'High',
    reversibility: 'High', // High = Highly Reversible
    costOfDelay: 'Medium',
    weight: 8, // Emotional Weight (1-10)
    confidence: 3, // Confidence (1-5)
    missingInfo: 'Exact milestone schedule and dates for the final deliverables.',
    nextMove: 'Email the agency coordinator to request the proposed milestone dates.',
    notes: 'Great portfolio project, but grade preservation is my #1 priority. If milestone dates align with my study week, I will have to decline.',
    status: 'Researching',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    logs: [
      { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), text: 'Captured decision dilemma.' },
      { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), text: 'Calculated exam study timeline.' }
    ]
  },
  {
    id: 'dec-2',
    title: 'Should I apply for the Summer Product Management internship?',
    category: 'Career',
    context: 'Applications close in a few days. I need to polish my portfolio and write a cover letter. It feels exhausting, and I have a fear of rejection that has kept me from opening the portal.',
    deadline: '2026-06-16',
    urgency: 'High',
    reversibility: 'High', // Applying is highly reversible, you can always decline an offer
    costOfDelay: 'High', // Deadline is firm
    weight: 9,
    confidence: 4,
    missingInfo: '',
    nextMove: 'Open Google Doc copy of resume and update the summary bullet points.',
    notes: 'This is a dream internship opportunity. Overthinking the application details is just a form of self-sabotage.',
    status: 'Open',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days ago
    logs: [
      { date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), text: 'Captured decision.' },
      { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), text: 'Read through job spec again.' }
    ]
  },
  {
    id: 'dec-3',
    title: 'Should I switch electives from Python Scripting to Advanced Algorithms?',
    category: 'Academics',
    context: 'Python Scripting is a guaranteed A grade and low stress. Advanced Algorithms is notoriously difficult but will prepare me for technical interviews. The elective swap window closes tomorrow.',
    deadline: '2026-06-13',
    urgency: 'High',
    reversibility: 'Medium',
    costOfDelay: 'High',
    weight: 7,
    confidence: 2,
    missingInfo: 'Syllabus details and professor ratings for Advanced Algorithms.',
    nextMove: 'Message the class rep on Discord to ask about the typical homework workload.',
    notes: 'Algorithms has a reputation for being hard, but it is critical for FAANG tier recruiters. Python is something I can teach myself.',
    status: 'Waiting',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    logs: [
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), text: 'Captured elective conflict.' }
    ]
  },
  {
    id: 'dec-4',
    title: 'Should I continue working on my micro-habit tracker side project?',
    category: 'Projects',
    context: 'I have spent 30+ hours building the backend, but interest feels low. I am feeling builder burn-out and am tempted to pivot to a decision app idea, but hate leaving things unfinished.',
    deadline: '',
    urgency: 'Low',
    reversibility: 'High', // You can resume building at any time
    costOfDelay: 'Low',
    weight: 8,
    confidence: 2,
    missingInfo: '',
    nextMove: 'Write a landing page mock to test if anyone signs up before writing more code.',
    notes: 'Classic builder trap of overthinking a project that has low actual impact. I am holding onto it purely out of sunk cost fallacy.',
    status: 'Researching',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days ago
    logs: [
      { date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), text: 'Captured project block.' },
      { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), text: 'Looked at user signups (0 new signups).' }
    ]
  },
  {
    id: 'dec-5',
    title: 'Should I register for the university hackathon with Sarah?',
    category: 'Social',
    context: 'Sarah invited me to form a team. I want to build things, but I feel underprepared compared to senior students.',
    deadline: '2026-06-25',
    urgency: 'Medium',
    reversibility: 'High',
    costOfDelay: 'Low',
    weight: 3,
    confidence: 4,
    missingInfo: 'Who else is joining the team.',
    nextMove: 'Text Sarah to ask who else she is planning to invite to the team.',
    notes: 'Highly reversible, very low stakes. An obvious quick win.',
    status: 'Decided',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    logs: [
      { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), text: 'Captured decision.' },
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), text: 'Marked decided. Decided to participate for learning purposes.' }
    ]
  }
];

const DEFAULT_REFLECTIONS = [
  {
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    text: 'Feeling high anxiety this week from my elective swap window and internship application. Realizing that the internship application is a two-way door: applying costs nothing, while overthinking it closes the door automatically. Taking the pressure off by telling myself my resume doesn\'t need to be perfect to press submit.'
  }
];

// ================= CRYPTO HELPERS =================
async function hashStringSHA256(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

let state = {
  currentUser: null,
  decisions: [],
  reflections: [],
  activeTab: 'landing',
  theme: DEFAULT_THEME,
  selectedDecisionId: null,
  filters: {
    searchQuery: '',
    status: 'All',
    category: 'All'
  },
  sortOption: 'date-added'
};

// Load state from localStorage or use default mock data
function loadState() {
  // Theme is global
  const storedTheme = localStorage.getItem('decision_debt_tracker_theme');
  if (storedTheme) {
    state.theme = storedTheme;
  }

  // Session
  const currentUser = localStorage.getItem('decision_debt_tracker_current_user');
  if (currentUser) {
    state.currentUser = currentUser;
    
    // Load specific workspace
    const workspaceKey = `decision_debt_workspace_${currentUser}`;
    const workspaceData = localStorage.getItem(workspaceKey);
    if (workspaceData) {
      try {
        const workspace = JSON.parse(workspaceData);
        state.decisions = workspace.decisions || [];
        state.reflections = workspace.reflections || [];
      } catch (e) {
        console.error('Failed to parse user workspace, initializing empty.', e);
        state.decisions = [];
        state.reflections = [];
      }
    } else {
      state.decisions = [];
      state.reflections = [];
    }
  } else {
    state.currentUser = null;
    state.decisions = [];
    state.reflections = [];
  }

  // UI state from session (non-critical)
  state.activeTab = localStorage.getItem('decision_debt_tracker_active_tab') || 'landing';
  state.selectedDecisionId = null;
  state.filters = { searchQuery: '', status: 'All', category: 'All' };
  state.sortOption = 'date-added';
}

function saveStateToLocalStorage() {
  localStorage.setItem('decision_debt_tracker_theme', state.theme);
  localStorage.setItem('decision_debt_tracker_active_tab', state.activeTab);
  
  if (state.currentUser) {
    localStorage.setItem('decision_debt_tracker_current_user', state.currentUser);
    const workspaceKey = `decision_debt_workspace_${state.currentUser}`;
    const workspaceData = {
      decisions: state.decisions,
      reflections: state.reflections
    };
    localStorage.setItem(workspaceKey, JSON.stringify(workspaceData));
  } else {
    localStorage.removeItem('decision_debt_tracker_current_user');
  }
}

function resetStateToDefaults() {
  if (state.currentUser) {
    state.decisions = [...DEFAULT_DECISIONS];
    state.reflections = [...DEFAULT_REFLECTIONS];
    state.selectedDecisionId = null;
    state.filters = { searchQuery: '', status: 'All', category: 'All' };
    state.sortOption = 'date-added';
    saveStateToLocalStorage();
  }
}

// Load Demo Data and open Dashboard immediately
window.loadDemoDataAndOpen = function() {
  if (!state.currentUser) {
    const users = JSON.parse(localStorage.getItem('decision_debt_tracker_users') || '{}');
    if (!users['guest']) {
      users['guest'] = 'guest-hash-placeholder';
      localStorage.setItem('decision_debt_tracker_users', JSON.stringify(users));
    }
    state.currentUser = 'guest';
  }
  
  state.decisions = [...DEFAULT_DECISIONS];
  state.reflections = [...DEFAULT_REFLECTIONS];
  state.activeTab = 'dashboard';
  state.selectedDecisionId = null;
  state.filters = { searchQuery: '', status: 'All', category: 'All' };
  state.sortOption = 'date-added';
  saveStateToLocalStorage();
  navigateTo('dashboard');
};

// ================= THEME MANAGER =================
function initTheme() {
  const html = document.documentElement;
  html.setAttribute('data-theme', state.theme);
  
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', state.theme);
      saveStateToLocalStorage();
    });
  }
}

// ================= NAVIGATION MANAGER =================
window.navigateTo = function(tabName) {
  // Access control check
  if ((tabName === 'dashboard' || tabName === 'insights') && !state.currentUser) {
    tabName = 'auth';
  }
  
  state.activeTab = tabName;
  localStorage.setItem('decision_debt_tracker_active_tab', tabName);

  // Update header navigation active states
  const navItems = ['landing', 'dashboard', 'insights'];
  navItems.forEach(item => {
    const el = document.getElementById(`nav-${item}`);
    if (el) {
      if (item === tabName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  });

  // Toggle visible sections
  const sections = {
    landing: document.getElementById('view-landing'),
    dashboard: document.getElementById('view-app'),
    insights: document.getElementById('view-insights'),
    auth: document.getElementById('view-auth')
  };
  
  Object.keys(sections).forEach(key => {
    if (sections[key]) {
      if (key === tabName) {
        sections[key].classList.add('active');
      } else {
        sections[key].classList.remove('active');
      }
    }
  });

  // Nav Actions display toggle
  const userBadge = document.getElementById('user-badge');
  const logoutBtn = document.getElementById('btn-logout');
  const startBtn = document.getElementById('btn-header-start');
  const addBtn = document.getElementById('btn-header-add');
  
  if (state.currentUser) {
    if (userBadge) {
      userBadge.textContent = `@${state.currentUser}`;
      userBadge.style.display = 'inline-flex';
    }
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    if (startBtn) startBtn.style.display = 'none';
    if (addBtn) {
      addBtn.style.display = tabName === 'dashboard' ? 'inline-flex' : 'none';
    }
  } else {
    if (userBadge) userBadge.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (startBtn) startBtn.style.display = 'inline-flex';
    if (addBtn) addBtn.style.display = 'none';
  }

  // Scroll page to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  saveStateToLocalStorage();
  renderAll();
};

// ================= SMART ALERTS ENGINE =================
function getDecisionAlerts(decision) {
  const alerts = [];
  const daysOpen = Math.floor((Date.now() - new Date(decision.createdAt).getTime()) / (1000 * 60 * 60 * 24));
  
  // Status check (only active decisions receive structural advice)
  const isClosed = ['Decided', 'Dropped'].includes(decision.status);
  if (isClosed) return alerts;

  // 1. Overthinking Alert
  // HIGH Reversibility, low urgency, open for 3+ days, high emotional weight
  if (decision.reversibility === 'High' && decision.urgency !== 'High' && daysOpen >= 3 && decision.weight >= 7) {
    alerts.push({
      type: 'reversible',
      message: 'You may be overthinking a highly reversible choice.',
      advice: 'This choice is a two-way door. The downside of delay exceeds the value of perfection. Flip a coin or pull the trigger today.'
    });
  }

  // 2. High Cost of Delay Alert
  // Cost of Delay is High
  if (decision.costOfDelay === 'High') {
    alerts.push({
      type: 'delay',
      message: 'This has a high cost of delay.',
      advice: 'Waiting will increase background drag and close alternatives. Set a hard deadline and decide now.'
    });
  }

  // 3. Heavy but Low Impact Alert
  // High emotional weight, but low actual urgency & cost of delay
  if (decision.weight >= 8 && decision.urgency === 'Low' && decision.costOfDelay === 'Low') {
    alerts.push({
      type: 'heavy',
      message: 'High emotional weight but low structural impact.',
      advice: 'This is sitting heavily in your thoughts but has low actual consequences. Give yourself permission to make a sub-optimal choice to free up mental bandwidth.'
    });
  }

  // 4. Missing Information Gap
  // Status is Waiting, and missing info is specified
  if (decision.status === 'Waiting' && decision.missingInfo && decision.missingInfo.trim().length > 0) {
    alerts.push({
      type: 'missing-info',
      message: 'Blocked by missing input.',
      advice: `Do not solve the entire problem today. Your next action is simply to retrieve: "${decision.missingInfo}".`
    });
  }

  // 5. Quick Win
  // High confidence, highly reversible, low urgency
  if (decision.confidence >= 4 && decision.reversibility === 'High' && decision.urgency !== 'High') {
    alerts.push({
      type: 'win',
      message: 'Possible Quick Win.',
      advice: 'You have high confidence and low risks here. Take 5 minutes to resolve this loop right now.'
    });
  }

  return alerts;
}

// ================= FORM AND RANGE SLIDERS =================
window.updateRangeVal = function(val, displayId) {
  const el = document.getElementById(displayId);
  if (el) el.textContent = val;
};

// ================= MODAL MANAGERS =================
window.openAddModal = function(prefillTitle = '') {
  const modal = document.getElementById('decision-modal');
  if (!modal) return;
  
  // Clear modal inputs
  document.getElementById('decision-form').reset();
  document.getElementById('form-decision-id').value = '';
  document.getElementById('modal-title-text').textContent = 'Triage Unresolved Decision';
  document.getElementById('btn-submit-form').textContent = 'Triage Choice';
  
  // Apply prefill title if capture input was used
  if (prefillTitle) {
    document.getElementById('form-title').value = prefillTitle;
  }
  
  // Reset sliders displays
  updateRangeVal(5, 'weight-val');
  updateRangeVal(3, 'confidence-val');
  
  modal.classList.add('active');
};

window.closeAddModal = function() {
  const modal = document.getElementById('decision-modal');
  if (modal) modal.classList.remove('active');
};

window.openEditModal = function(id) {
  const dec = state.decisions.find(d => d.id === id);
  if (!dec) return;
  
  openAddModal();
  
  // Fill inputs
  document.getElementById('form-decision-id').value = dec.id;
  document.getElementById('modal-title-text').textContent = 'Modify Decision Parameters';
  document.getElementById('btn-submit-form').textContent = 'Update Parameters';
  
  document.getElementById('form-title').value = dec.title;
  document.getElementById('form-context').value = dec.context || '';
  document.getElementById('form-category').value = dec.category;
  document.getElementById('form-deadline').value = dec.deadline || '';
  document.getElementById('form-urgency').value = dec.urgency;
  document.getElementById('form-reversibility').value = dec.reversibility;
  document.getElementById('form-delay').value = dec.costOfDelay;
  
  document.getElementById('form-weight').value = dec.weight;
  updateRangeVal(dec.weight, 'weight-val');
  
  document.getElementById('form-confidence').value = dec.confidence;
  updateRangeVal(dec.confidence, 'confidence-val');
  
  document.getElementById('form-missing-info').value = dec.missingInfo || '';
  document.getElementById('form-next-move').value = dec.nextMove || '';
  document.getElementById('form-notes').value = dec.notes || '';
  
  const modal = document.getElementById('decision-modal');
  if (modal) modal.classList.add('active');
};

window.handleFormSubmit = function(e) {
  e.preventDefault();
  
  const id = document.getElementById('form-decision-id').value;
  const isEditing = id !== '';
  
  const title = document.getElementById('form-title').value;
  const context = document.getElementById('form-context').value;
  const category = document.getElementById('form-category').value;
  const deadline = document.getElementById('form-deadline').value;
  const urgency = document.getElementById('form-urgency').value;
  const reversibility = document.getElementById('form-reversibility').value;
  const costOfDelay = document.getElementById('form-delay').value;
  const weight = parseInt(document.getElementById('form-weight').value, 10);
  const confidence = parseInt(document.getElementById('form-confidence').value, 10);
  const missingInfo = document.getElementById('form-missing-info').value;
  const nextMove = document.getElementById('form-next-move').value;
  const notes = document.getElementById('form-notes').value;
  
  if (isEditing) {
    const dec = state.decisions.find(d => d.id === id);
    if (dec) {
      dec.title = title;
      dec.context = context;
      dec.category = category;
      dec.deadline = deadline;
      dec.urgency = urgency;
      dec.reversibility = reversibility;
      dec.costOfDelay = costOfDelay;
      dec.weight = weight;
      dec.confidence = confidence;
      dec.missingInfo = missingInfo;
      dec.nextMove = nextMove;
      dec.notes = notes;
      dec.logs.push({ date: new Date().toISOString(), text: 'Parameters updated.' });
    }
  } else {
    const newDec = {
      id: 'dec-' + Date.now(),
      title,
      context,
      category,
      deadline,
      urgency,
      reversibility,
      costOfDelay,
      weight,
      confidence,
      missingInfo,
      nextMove,
      notes,
      status: 'Open',
      createdAt: new Date().toISOString(),
      logs: [{ date: new Date().toISOString(), text: 'Decision loop captured.' }]
    };
    state.decisions.unshift(newDec);
    state.selectedDecisionId = newDec.id; // Auto-select new item
  }
  
  saveStateToLocalStorage();
  closeAddModal();
  renderAll();
};

window.handleQuickCapture = function(e) {
  e.preventDefault();
  const input = document.getElementById('quick-capture-input');
  if (!input) return;
  
  const val = input.value.trim();
  if (val.length === 0) return;
  
  input.value = '';
  openAddModal(val);
};

// ================= DETAIL PANEL HANDLERS =================
window.selectDecision = function(id) {
  state.selectedDecisionId = id;
  saveStateToLocalStorage();
  
  // Highlight active card instantly in CSS
  const cards = document.querySelectorAll('.decision-card');
  cards.forEach(card => {
    if (card.dataset.id === id) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });

  // On mobile/tablet, open detail drawer
  if (window.innerWidth <= 1024) {
    const detailPanel = document.getElementById('detail-panel-content');
    const overlay = document.getElementById('drawer-overlay');
    if (detailPanel && overlay) {
      detailPanel.classList.add('active');
      detailPanel.style.display = 'flex';
      overlay.classList.add('active');
    }
  }

  renderDetailPanel();
};

window.closeMobileDrawer = function() {
  const detailPanel = document.getElementById('detail-panel-content');
  const overlay = document.getElementById('drawer-overlay');
  if (detailPanel && overlay) {
    detailPanel.classList.remove('active');
    overlay.classList.remove('active');
  }
};

window.updateDecisionStatus = function(status) {
  const dec = state.decisions.find(d => d.id === state.selectedDecisionId);
  if (!dec) return;
  
  const oldStatus = dec.status;
  if (oldStatus === status) return;
  
  dec.status = status;
  dec.logs.push({ 
    date: new Date().toISOString(), 
    text: `Status updated from "${oldStatus}" to "${status}".` 
  });
  
  saveStateToLocalStorage();
  renderAll();
};

window.addHistoryLog = function(e) {
  e.preventDefault();
  const input = document.getElementById('new-log-input');
  if (!input) return;
  
  const text = input.value.trim();
  if (text.length === 0) return;
  
  const dec = state.decisions.find(d => d.id === state.selectedDecisionId);
  if (!dec) return;
  
  dec.logs.push({
    date: new Date().toISOString(),
    text: text
  });
  
  input.value = '';
  saveStateToLocalStorage();
  renderAll();
};

window.deleteDecision = function(id) {
  if (confirm('Are you sure you want to drop/delete this decision permanently?')) {
    state.decisions = state.decisions.filter(d => d.id !== id);
    if (state.selectedDecisionId === id) {
      state.selectedDecisionId = null;
    }
    saveStateToLocalStorage();
    closeMobileDrawer();
    renderAll();
  }
};

// ================= FILTER & SORT HANDLERS =================
window.setStatusFilter = function(status) {
  state.filters.status = status;
  saveStateToLocalStorage();
  renderAll();
};

window.setCategoryFilter = function(cat) {
  state.filters.category = cat;
  saveStateToLocalStorage();
  renderAll();
};

window.resetAllFilters = function() {
  state.filters.searchQuery = '';
  state.filters.status = 'All';
  state.filters.category = 'All';
  
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';
  
  saveStateToLocalStorage();
  renderAll();
};

window.handleSearch = function(val) {
  state.filters.searchQuery = val.trim();
  renderAll(); // Renders dynamically without saving on every keystroke to save IO
};

window.handleSort = function(val) {
  state.sortOption = val;
  saveStateToLocalStorage();
  renderAll();
};

// ================= STATS & CALCULATOR SERVICE =================
function calculateMetrics() {
  const openDecisions = state.decisions.filter(d => !['Decided', 'Dropped'].includes(d.status));
  const closedDecisions = state.decisions.filter(d => ['Decided', 'Dropped'].includes(d.status));
  
  // 1. Mental Load Score
  let rawLoad = 0;
  openDecisions.forEach(d => {
    let multiplier = 1.0;
    if (d.status === 'Researching') multiplier = 0.9;
    if (d.status === 'Waiting') multiplier = 0.8;
    if (d.status === 'Deferred') multiplier = 0.4;
    
    const baseVal = d.weight * 1.5;
    const urgencyWeight = d.urgency === 'High' ? 6 : (d.urgency === 'Medium' ? 3 : 0);
    const delayWeight = d.costOfDelay === 'High' ? 8 : (d.costOfDelay === 'Medium' ? 4 : 0);
    
    rawLoad += (baseVal + urgencyWeight + delayWeight) * multiplier;
  });
  
  const scoreVal = Math.min(100, Math.round(rawLoad));
  
  let label = 'Calm';
  let desc = 'Your mental inbox is clear. Bandwidth is high.';
  if (scoreVal >= 15 && scoreVal < 35) {
    label = 'Weighted';
    desc = 'Some open loops, but overall manageable.';
  } else if (scoreVal >= 35 && scoreVal < 65) {
    label = 'Fatigued';
    desc = 'Decision debt is building. High procrastination risk.';
  } else if (scoreVal >= 65) {
    label = 'Stormy';
    desc = 'Severe choice fatigue. Focus on closing low-impact loops.';
  }

  // 2. High cost of delay items count
  const highDelayCount = openDecisions.filter(d => d.costOfDelay === 'High').length;
  
  // 3. Closure rate
  const total = state.decisions.length;
  const closureRate = total === 0 ? 0 : Math.round((closedDecisions.length / total) * 100);
  
  // 4. Overthinking count
  const overthinkCount = state.decisions.filter(d => {
    const daysOpen = Math.floor((Date.now() - new Date(d.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    return !['Decided', 'Dropped'].includes(d.status) && 
           d.reversibility === 'High' && 
           d.urgency !== 'High' && 
           daysOpen >= 3 && 
           d.weight >= 7;
  }).length;

  return {
    mentalLoadScore: scoreVal,
    mentalLoadLabel: label,
    mentalLoadDesc: desc,
    openLoopsCount: openDecisions.length,
    highDelayCount,
    closureRate,
    overthinkCount
  };
}

// ================= REFLECTIONS ACTIONS =================
window.saveReflection = function() {
  const input = document.getElementById('reflection-input');
  if (!input) return;
  
  const text = input.value.trim();
  if (text.length === 0) return;
  
  state.reflections.unshift({
    date: new Date().toISOString(),
    text: text
  });
  
  input.value = '';
  saveStateToLocalStorage();
  renderAll();
  alert('Reflection saved to historical journal log.');
};

// ================= RENDER ENGINES =================

// Base Router
function renderAll() {
  renderTheme();
  
  if (state.activeTab === 'dashboard') {
    renderDashboardFilters();
    renderDashboardMetrics();
    renderDecisionFeed();
    renderDetailPanel();
  } else if (state.activeTab === 'insights') {
    renderInsightsTab();
  }
}

function renderTheme() {
  const html = document.documentElement;
  html.setAttribute('data-theme', state.theme);
}

// Filter List generator
function renderDashboardFilters() {
  const statusUl = document.getElementById('status-filters');
  const catUl = document.getElementById('category-filters');
  if (!statusUl || !catUl) return;
  
  // Statuses with counts
  const statuses = ['All', 'Open', 'Researching', 'Waiting', 'Deferred', 'Decided', 'Dropped'];
  statusUl.innerHTML = statuses.map(status => {
    let count = 0;
    if (status === 'All') {
      count = state.decisions.length;
    } else {
      count = state.decisions.filter(d => d.status === status).length;
    }
    const isActive = state.filters.status === status ? 'active' : '';
    
    // Status Icon mapping
    let iconSvg = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
    if (status === 'Open') iconSvg = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
    if (status === 'Researching') iconSvg = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>';
    if (status === 'Waiting') iconSvg = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
    if (status === 'Deferred') iconSvg = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
    
    return `
      <li class="filter-item ${isActive}" onclick="setStatusFilter('${status}')">
        <span class="filter-item-label">
          ${iconSvg}
          ${status}
        </span>
        <span class="filter-count">${count}</span>
      </li>
    `;
  }).join('');

  // Categories with counts
  const categories = ['All', 'Career', 'Academics', 'Applications', 'Money', 'Relationships', 'Health', 'Projects', 'Social', 'Life Admin', 'Other'];
  catUl.innerHTML = categories.map(cat => {
    let count = 0;
    if (cat === 'All') {
      count = state.decisions.length;
    } else {
      count = state.decisions.filter(d => d.category === cat).length;
    }
    const isActive = state.filters.category === cat ? 'active' : '';
    
    return `
      <li class="filter-item ${isActive}" onclick="setCategoryFilter('${cat}')">
        <span class="filter-item-label">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          ${cat}
        </span>
        <span class="filter-count">${count}</span>
      </li>
    `;
  }).join('');
}

// Metrics Panel values update
function renderDashboardMetrics() {
  const wrapper = document.getElementById('metrics-panel');
  if (!wrapper) return;
  
  const stats = calculateMetrics();
  
  wrapper.innerHTML = `
    <div class="metric-card mental-load">
      <div class="metric-header">
        <span class="metric-title">Mental Load Index</span>
        <svg class="metric-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
      </div>
      <div class="metric-value-wrapper">
        <span class="metric-value">${stats.mentalLoadScore}</span>
        <span class="metric-unit">/ 100</span>
      </div>
      <div class="metric-desc" style="font-weight:600; color: var(--accent);">${stats.mentalLoadLabel} — ${stats.mentalLoadDesc}</div>
    </div>
    
    <div class="metric-card">
      <div class="metric-header">
        <span class="metric-title">Open loops</span>
        <svg class="metric-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.5"></path></svg>
      </div>
      <div class="metric-value-wrapper">
        <span class="metric-value">${stats.openLoopsCount}</span>
        <span class="metric-unit">choices</span>
      </div>
      <div class="metric-desc">Choices actively draining focus</div>
    </div>
    
    <div class="metric-card">
      <div class="metric-header">
        <span class="metric-title">High delay cost</span>
        <svg class="metric-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      </div>
      <div class="metric-value-wrapper">
        <span class="metric-value">${stats.highDelayCount}</span>
        <span class="metric-unit">critical</span>
      </div>
      <div class="metric-desc">High risk of compounding lag</div>
    </div>
    
    <div class="metric-card">
      <div class="metric-header">
        <span class="metric-title">Closure rate</span>
        <svg class="metric-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      </div>
      <div class="metric-value-wrapper">
        <span class="metric-value">${stats.closureRate}</span>
        <span class="metric-unit">%</span>
      </div>
      <div class="metric-desc">Decided or dropped total rate</div>
    </div>
  `;
}

// Decision List dynamic renderer
function renderDecisionFeed() {
  const feed = document.getElementById('decision-feed');
  const attentionContainer = document.getElementById('attention-row-container');
  const attentionRow = document.getElementById('attention-row');
  const countDisplay = document.getElementById('filtered-count-display');
  if (!feed) return;

  // Filter logic
  let filtered = state.decisions.filter(dec => {
    // 1. Search Query
    if (state.filters.searchQuery) {
      const q = state.filters.searchQuery.toLowerCase();
      const matchTitle = dec.title.toLowerCase().includes(q);
      const matchContext = (dec.context || '').toLowerCase().includes(q);
      const matchNextMove = (dec.nextMove || '').toLowerCase().includes(q);
      if (!matchTitle && !matchContext && !matchNextMove) return false;
    }
    
    // 2. Status Filter
    if (state.filters.status !== 'All') {
      if (dec.status !== state.filters.status) return false;
    }
    
    // 3. Category Filter
    if (state.filters.category !== 'All') {
      if (dec.category !== state.filters.category) return false;
    }
    
    return true;
  });

  // Sort logic
  filtered.sort((a, b) => {
    if (state.sortOption === 'date-added') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (state.sortOption === 'urgency-high') {
      const uMap = { High: 3, Medium: 2, Low: 1 };
      return uMap[b.urgency] - uMap[a.urgency];
    }
    if (state.sortOption === 'weight-high') {
      return b.weight - a.weight;
    }
    if (state.sortOption === 'delay-high') {
      const dMap = { High: 3, Medium: 2, Low: 1 };
      return dMap[b.costOfDelay] - dMap[a.costOfDelay];
    }
    if (state.sortOption === 'reversibility-high') {
      const rMap = { High: 3, Medium: 2, Low: 1 };
      return rMap[b.reversibility] - rMap[a.reversibility];
    }
    if (state.sortOption === 'deadline-soon') {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    return 0;
  });

  // Display filtered count
  countDisplay.textContent = `Showing ${filtered.length} of ${state.decisions.length}`;

  // 1. Render "Needs Attention Now" row (High urgency or weight, status must be open/researching/waiting)
  const attentionItems = state.decisions.filter(d => {
    const isClosed = ['Decided', 'Dropped'].includes(d.status);
    return !isClosed && (d.urgency === 'High' || d.weight >= 8);
  }).slice(0, 3);

  if (attentionItems.length > 0 && state.filters.status === 'All' && state.filters.category === 'All' && !state.filters.searchQuery) {
    attentionContainer.style.display = 'block';
    attentionRow.innerHTML = attentionItems.map(item => {
      const daysOpen = Math.floor((Date.now() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      const textDay = daysOpen === 0 ? 'today' : (daysOpen === 1 ? 'yesterday' : `${daysOpen} days ago`);
      
      return `
        <div class="attention-card" onclick="selectDecision('${item.id}')">
          <div class="attention-header">
            <span class="attention-title">${item.title}</span>
            <span class="attention-badge">${item.urgency} Urgency</span>
          </div>
          <div class="attention-meta">
            <span>${item.category}</span>
            <span class="attention-meta-dot"></span>
            <span>Weight: ${item.weight}/10</span>
            <span class="attention-meta-dot"></span>
            <span>Captured ${textDay}</span>
          </div>
        </div>
      `;
    }).join('');
  } else {
    attentionContainer.style.display = 'none';
  }

  // 2. Render main list
  if (filtered.length === 0) {
    feed.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
        </svg>
        <span class="empty-state-title">No choices found</span>
        <p class="empty-state-desc">Try resetting your filters or write down a new choice above to start clearing your bandwidth.</p>
        <button class="btn btn-primary" onclick="resetAllFilters()">Clear Active Filters</button>
      </div>
    `;
    return;
  }

  feed.innerHTML = filtered.map(dec => {
    const daysOpen = Math.floor((Date.now() - new Date(dec.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    const openText = daysOpen === 0 ? 'Captured today' : (daysOpen === 1 ? 'Captured 1 day ago' : `Captured ${daysOpen} days ago`);
    
    const isSelected = state.selectedDecisionId === dec.id ? 'active' : '';
    
    // Check if there are smart alerts
    const alerts = getDecisionAlerts(dec);
    const alertBadge = alerts.length > 0 
      ? `<span class="card-alert-badge">
           <svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
           Insight Available
         </span>` 
      : '';

    // Deadline formatting
    let deadlineHtml = '';
    if (dec.deadline) {
      const isPast = new Date(dec.deadline) < new Date().setHours(0,0,0,0);
      const classText = isPast ? 'style="color: var(--urgency-high); font-weight:600;"' : '';
      deadlineHtml = `
        <div class="param-item" ${classText}>
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          <span>Deadline: <span class="param-value">${dec.deadline}</span></span>
        </div>
      `;
    }

    return `
      <div class="decision-card ${isSelected}" data-id="${dec.id}" onclick="selectDecision('${dec.id}')">
        <div class="card-top">
          <h3 class="card-title">${dec.title}</h3>
          <span class="status-badge status-${dec.status.toLowerCase()}">${dec.status}</span>
        </div>
        
        <p class="card-desc">${dec.context || 'No context specified.'}</p>
        
        <div class="card-parameters">
          <div class="param-item">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            <span>Weight: <span class="param-value">${dec.weight}/10</span></span>
          </div>
          <div class="param-item">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.5"></path></svg>
            <span>Reversible: <span class="param-value">${dec.reversibility}</span></span>
          </div>
          ${deadlineHtml}
        </div>
        
        <div class="card-footer">
          <div class="card-focus-info">
            <span>${openText}</span>
            <span style="color:var(--text-tertiary);">•</span>
            <div class="card-tags">
              <span class="card-tag">${dec.category}</span>
            </div>
          </div>
          ${alertBadge}
        </div>
      </div>
    `;
  }).join('');
}

// Right Panel / Slide Panel Drawer detail view
function renderDetailPanel() {
  const placeholder = document.getElementById('detail-panel-placeholder');
  const panel = document.getElementById('detail-panel-content');
  if (!panel) return;
  
  if (!state.selectedDecisionId) {
    placeholder.style.display = 'flex';
    panel.style.display = 'none';
    return;
  }
  
  const dec = state.decisions.find(d => d.id === state.selectedDecisionId);
  if (!dec) {
    state.selectedDecisionId = null;
    placeholder.style.display = 'flex';
    panel.style.display = 'none';
    return;
  }
  
  placeholder.style.display = 'none';
  panel.style.display = 'flex';
  
  // Alerts calculations
  const alerts = getDecisionAlerts(dec);
  const alertsHtml = alerts.map(alert => {
    let classVal = '';
    if (alert.type === 'reversible') classVal = 'alert-reversible';
    if (alert.type === 'delay') classVal = 'alert-delay';
    
    return `
      <div class="smart-alert-card ${classVal}">
        <svg class="smart-alert-icon" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div>
          <span style="font-weight: 600;">${alert.message}</span>
          <p style="font-size: 11px; margin-top:2px; color:inherit; opacity:0.9;">${alert.advice}</p>
        </div>
      </div>
    `;
  }).join('');

  // Triage button classes mapping
  const statuses = ['Open', 'Researching', 'Waiting', 'Deferred'];
  const triageGridHtml = statuses.map(status => {
    const isActive = dec.status === status ? 'active' : '';
    return `<button class="btn-triage ${isActive}" onclick="updateDecisionStatus('${status}')">${status}</button>`;
  }).join('');
  
  // Close / decided check triggers
  const isDecidedActive = dec.status === 'Decided' ? 'active' : '';
  const isDroppedActive = dec.status === 'Dropped' ? 'active' : '';

  // Render logs history lines
  const sortedLogs = [...dec.logs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const logsHtml = sortedLogs.map(log => {
    const dateText = new Date(log.date).toLocaleDateString(undefined, {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'});
    return `
      <div class="history-item">
        <span class="history-date">${dateText}</span>
        <p class="history-text">${log.text}</p>
      </div>
    `;
  }).join('');

  // Deadline display
  const deadlineText = dec.deadline ? dec.deadline : 'None set';
  
  panel.innerHTML = `
    <!-- Top Action controls -->
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--border-color); padding-bottom:12px;">
      <span class="detail-category-badge">${dec.category}</span>
      <div style="display:flex; gap: 8px;">
        <button class="btn btn-secondary" onclick="openEditModal('${dec.id}')" style="padding: 6px 12px; font-size:12px;">Edit</button>
        <button class="btn btn-danger-ghost" onclick="deleteDecision('${dec.id}')" style="padding: 6px 12px; font-size:12px;">Drop</button>
        <button class="modal-close" onclick="closeMobileDrawer()" style="width:28px; height:28px; display:var(--display-close, none);">✕</button>
      </div>
    </div>
    
    <!-- Title -->
    <div>
      <h2 class="detail-title">${dec.title}</h2>
    </div>
    
    <!-- Smart Alerts block -->
    ${alertsHtml ? `<div style="display:flex; flex-direction:column; gap:8px;">${alertsHtml}</div>` : ''}
    
    <!-- Context -->
    <div>
      <h4 class="detail-section-title">Context & Background</h4>
      <div class="detail-context">${dec.context || 'No context specified.'}</div>
    </div>
    
    <!-- Params Grid -->
    <div class="detail-grid-metrics">
      <div class="detail-metric-box">
        <span class="detail-metric-label">Urgency</span>
        <div class="detail-metric-val" style="color: var(--urgency-${dec.urgency.toLowerCase()}); font-weight:600;">${dec.urgency}</div>
      </div>
      <div class="detail-metric-box">
        <span class="detail-metric-label">Reversibility</span>
        <div class="detail-metric-val">${dec.reversibility === 'High' ? 'Highly Reversible' : (dec.reversibility === 'Medium' ? 'Semi-Reversible' : 'Irreversible')}</div>
      </div>
      <div class="detail-metric-box">
        <span class="detail-metric-label">Cost of Delay</span>
        <div class="detail-metric-val">${dec.costOfDelay}</div>
      </div>
      <div class="detail-metric-box">
        <span class="detail-metric-label">Deadline</span>
        <div class="detail-metric-val">${deadlineText}</div>
      </div>
    </div>

    <!-- The Gap & Next Move Checklist -->
    <div>
      <h4 class="detail-section-title">The Clarity Action</h4>
      <div class="detail-checklist">
        ${dec.missingInfo ? `
          <div class="checklist-item">
            <input type="checkbox" class="checklist-chk" id="chk-info-${dec.id}" ${dec.status === 'Researching' ? '' : ''}>
            <div>
              <span style="font-size:10px; text-transform:uppercase; font-weight:600; color:var(--text-tertiary); display:block;">Missing Information Gap</span>
              <span class="checklist-text">${dec.missingInfo}</span>
            </div>
          </div>
        ` : ''}
        
        <div class="checklist-item">
          <input type="checkbox" class="checklist-chk" id="chk-move-${dec.id}" onchange="handleNextMoveToggle(this, '${dec.id}')">
          <div>
            <span style="font-size:10px; text-transform:uppercase; font-weight:600; color:var(--text-tertiary); display:block;">Next Smallest Move</span>
            <span class="checklist-text" id="text-move-${dec.id}">${dec.nextMove}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Triage Outcomes -->
    <div class="triage-section">
      <h4 class="detail-section-title">Update Decision Loop Status</h4>
      <div class="triage-grid">
        ${triageGridHtml}
      </div>
      
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 8px; border-top:1px dashed var(--border-color); padding-top:10px; margin-top:4px;">
        <button class="btn btn-secondary ${isDecidedActive}" onclick="updateDecisionStatus('Decided')" style="background-color: var(--color-decided-bg); color: var(--color-decided); font-weight:600; border-color: transparent;">
          ✓ Mark Decided
        </button>
        <button class="btn btn-secondary ${isDroppedActive}" onclick="updateDecisionStatus('Dropped')" style="background-color: var(--color-dropped-bg); color: var(--color-dropped); font-weight:600; border-color: transparent;">
          ✕ Drop Loop
        </button>
      </div>
    </div>

    <!-- Notes & History Log -->
    <div style="border-top:1px solid var(--border-color); padding-top:16px;">
      <h4 class="detail-section-title">Research & Action Logs</h4>
      
      <form onsubmit="addHistoryLog(event)">
        <div class="notes-input-area">
          <input type="text" class="notes-input" id="new-log-input" placeholder="Add a research note or insight log..." required>
          <button type="submit" class="btn btn-secondary" style="padding:0 12px; height:34px; font-size:12px;">Log</button>
        </div>
      </form>
      
      <div class="history-timeline" style="margin-top:16px;">
        ${logsHtml}
      </div>
    </div>
  `;
  
  // Custom display for drawer close trigger in styling
  const closeBtn = panel.querySelector('.modal-close');
  if (closeBtn) {
    if (window.innerWidth <= 1024) {
      closeBtn.style.setProperty('--display-close', 'block');
    }
  }
}

// Next Move Toggle checkbox effect
window.handleNextMoveToggle = function(chk, id) {
  const dec = state.decisions.find(d => d.id === id);
  if (!dec) return;
  
  if (chk.checked) {
    // Log action completed
    dec.logs.push({
      date: new Date().toISOString(),
      text: `Completed next smallest move: "${dec.nextMove}".`
    });
    
    // Auto-update to researching or wait for next input
    if (dec.status === 'Open') {
      dec.status = 'Researching';
      dec.logs.push({ date: new Date().toISOString(), text: 'Status shifted to "Researching" as action was taken.' });
    }
    
    // Alert user
    alert('Nice job closing the gap! Define your next step or make the choice.');
    
    saveStateToLocalStorage();
    renderAll();
  }
};

// Insights view tab renderer
function renderInsightsTab() {
  const container = document.getElementById('smart-insights-grid');
  const historyContainer = document.getElementById('reflection-history');
  const loadStatusBadge = document.getElementById('insights-load-status');
  if (!container || !historyContainer) return;

  const stats = calculateMetrics();
  
  // Update Load status badge qualitatively
  loadStatusBadge.textContent = stats.mentalLoadLabel;
  
  // Custom theme colors for index badge
  if (stats.mentalLoadLabel === 'Calm') {
    loadStatusBadge.style.backgroundColor = 'var(--accent-light)';
    loadStatusBadge.style.color = 'var(--accent)';
  } else if (stats.mentalLoadLabel === 'Weighted') {
    loadStatusBadge.style.backgroundColor = 'var(--color-deferred-bg)';
    loadStatusBadge.style.color = 'var(--color-deferred)';
  } else if (stats.mentalLoadLabel === 'Fatigued') {
    loadStatusBadge.style.backgroundColor = 'var(--color-waiting-bg)';
    loadStatusBadge.style.color = 'var(--color-waiting)';
  } else {
    loadStatusBadge.style.backgroundColor = 'var(--color-waiting-bg)';
    loadStatusBadge.style.color = 'var(--urgency-high)';
  }

  // 1. Compute Insights lists
  
  // Overthinking list
  const overthinkingList = state.decisions.filter(d => {
    const daysOpen = Math.floor((Date.now() - new Date(d.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    return !['Decided', 'Dropped'].includes(d.status) && 
           d.reversibility === 'High' && 
           d.urgency !== 'High' && 
           daysOpen >= 3 && 
           d.weight >= 7;
  });

  // High Cost of Delay list
  const delayList = state.decisions.filter(d => !['Decided', 'Dropped'].includes(d.status) && d.costOfDelay === 'High');

  // Heavy but Low Impact list
  const heavyList = state.decisions.filter(d => !['Decided', 'Dropped'].includes(d.status) && d.weight >= 8 && d.urgency === 'Low' && d.costOfDelay === 'Low');

  // Quick Wins list
  const winList = state.decisions.filter(d => !['Decided', 'Dropped'].includes(d.status) && d.confidence >= 4 && d.reversibility === 'High' && d.urgency !== 'High');

  // Renders cards
  container.innerHTML = `
    <!-- Overthinking Card -->
    <div class="insight-card insight-overthink">
      <div class="insight-header">
        <div class="insight-badge">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
        </div>
        <span class="insight-label">Overthinking Trap</span>
        <span class="insight-count-pill">${overthinkingList.length} flagged</span>
      </div>
      <p class="insight-desc">Decisions with high reversibility (two-way doors) and high emotional weight that have been open for over 3 days.</p>
      
      ${overthinkingList.length > 0 ? `
        <div class="insight-recommendation">
          <strong>Flagged choice:</strong> "${overthinkingList[0].title}"
          <p style="margin-top:6px; font-style:italic;">Recommendation: Flip a coin or pull the trigger. The cost of delay and overthinking far outweighs the details of the choices.</p>
        </div>
      ` : `
        <div class="insight-recommendation" style="border-left-color: var(--border-color); background-color: var(--bg-secondary);">
          <span>No decisions are currently trapped in overthinking. Keep moving quickly on low-risk items.</span>
        </div>
      `}
    </div>

    <!-- High Cost of Delay Card -->
    <div class="insight-card insight-delay">
      <div class="insight-header">
        <div class="insight-badge">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <span class="insight-label">High Cost of Delay</span>
        <span class="insight-count-pill">${delayList.length} items</span>
      </div>
      <p class="insight-desc">Open loops that are accumulating high penalties the longer they stay unresolved (missed deadlines, lost options).</p>
      
      ${delayList.length > 0 ? `
        <div class="insight-recommendation">
          <strong>Urgent attention needed:</strong> "${delayList[0].title}"
          <p style="margin-top:6px; font-style:italic;">Recommendation: Make this your singular priority today. Get the missing info or commit to a sub-optimal choice to halt the delay penalty.</p>
        </div>
      ` : `
        <div class="insight-recommendation" style="border-left-color: var(--border-color); background-color: var(--bg-secondary);">
          <span>No open choices have a high cost of delay. Good job protecting your options!</span>
        </div>
      `}
    </div>

    <!-- Heavy but Low Impact Card -->
    <div class="insight-card insight-heavy">
      <div class="insight-header">
        <div class="insight-badge">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
        </div>
        <span class="insight-label">Heavy but Low Impact</span>
        <span class="insight-count-pill">${heavyList.length} loops</span>
      </div>
      <p class="insight-desc">Decisions creating high emotional weight, but possessing low actual urgency and low cost of delay.</p>
      
      ${heavyList.length > 0 ? `
        <div class="insight-recommendation">
          <strong>Stakes are low:</strong> "${heavyList[0].title}"
          <p style="margin-top:6px; font-style:italic;">Recommendation: Recognize the anxiety as separate from structural impact. Release yourself from optimization pressure. Make a simple choice now.</p>
        </div>
      ` : `
        <div class="insight-recommendation" style="border-left-color: var(--border-color); background-color: var(--bg-secondary);">
          <span>Your emotional energy aligns well with structural stakes. No mismatches flagged.</span>
        </div>
      `}
    </div>

    <!-- Quick Wins Card -->
    <div class="insight-card insight-win">
      <div class="insight-header">
        <div class="insight-badge">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
        </div>
        <span class="insight-label">Quick Wins</span>
        <span class="insight-count-pill">${winList.length} choices</span>
      </div>
      <p class="insight-desc">Highly reversible decisions with high confidence. Easy to close in under 5 minutes.</p>
      
      ${winList.length > 0 ? `
        <div class="insight-recommendation">
          <strong>Easy loop closure:</strong> "${winList[0].title}"
          <p style="margin-top:6px; font-style:italic;">Recommendation: Spend 5 minutes on this right now to clear 1 loop and build decision momentum.</p>
        </div>
      ` : `
        <div class="insight-recommendation" style="border-left-color: var(--border-color); background-color: var(--bg-secondary);">
          <span>No choices currently qualify as quick wins. Take small next moves on active loops.</span>
        </div>
      `}
    </div>
  `;

  // Render reflection logs history
  if (state.reflections.length === 0) {
    historyContainer.innerHTML = `
      <div style="font-size:12px; color:var(--text-tertiary); text-align:center; padding: 24px 0;">
        No reflections written yet. Start by offloading your thoughts on the prompt above.
      </div>
    `;
    return;
  }

  historyContainer.innerHTML = state.reflections.map(ref => {
    const dateText = new Date(ref.date).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});
    return `
      <div class="reflection-history-item">
        <div class="reflection-history-date">${dateText}</div>
        <p class="reflection-history-text">${ref.text}</p>
      </div>
    `;
  }).join('');
}

// ================= AUTHENTICATION ACTIONS =================
window.toggleAuthTab = function(mode) {
  const loginTab = document.getElementById('tab-auth-login');
  const signupTab = document.getElementById('tab-auth-signup');
  const modeInput = document.getElementById('auth-mode');
  const title = document.getElementById('auth-title');
  const subtitle = document.getElementById('auth-subtitle');
  const submitBtn = document.getElementById('btn-auth-submit');
  const errorCard = document.getElementById('auth-error-card');
  
  if (errorCard) errorCard.style.display = 'none';
  
  if (mode === 'login') {
    loginTab.style.borderBottom = '2px solid var(--accent)';
    loginTab.style.color = 'var(--text-primary)';
    loginTab.style.fontWeight = '600';
    signupTab.style.borderBottom = '2px solid transparent';
    signupTab.style.color = 'var(--text-secondary)';
    signupTab.style.fontWeight = '500';
    
    modeInput.value = 'login';
    title.textContent = 'Welcome Back';
    subtitle.textContent = 'Log in to retrieve your private decision workspace.';
    submitBtn.textContent = 'Access Workspace';
  } else {
    loginTab.style.borderBottom = '2px solid transparent';
    loginTab.style.color = 'var(--text-secondary)';
    loginTab.style.fontWeight = '500';
    signupTab.style.borderBottom = '2px solid var(--accent)';
    signupTab.style.color = 'var(--text-primary)';
    signupTab.style.fontWeight = '600';
    
    modeInput.value = 'signup';
    title.textContent = 'Create Account';
    subtitle.textContent = 'Set a unique username and password to start triaging loops.';
    submitBtn.textContent = 'Create Free Account';
  }
};

window.handleAuthSubmit = async function(e) {
  e.preventDefault();
  
  const mode = document.getElementById('auth-mode').value;
  const usernameInput = document.getElementById('auth-username');
  const passwordInput = document.getElementById('auth-password');
  const errorCard = document.getElementById('auth-error-card');
  const errorMessage = document.getElementById('auth-error-message');
  
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  
  // Enforce credentials formatting rules: alphanumeric only (letters and numbers)
  const regex = /^[a-zA-Z0-9]+$/;
  if (!regex.test(username) || !regex.test(password)) {
    if (errorCard && errorMessage) {
      errorCard.style.display = 'flex';
      errorMessage.textContent = 'Credentials must consist of alphanumeric characters only (letters and numbers). No spaces or special characters allowed.';
    }
    return;
  }
  
  if (password.length < 4) {
    if (errorCard && errorMessage) {
      errorCard.style.display = 'flex';
      errorMessage.textContent = 'Password must be at least 4 characters long.';
    }
    return;
  }

  const users = JSON.parse(localStorage.getItem('decision_debt_tracker_users') || '{}');
  const hashedPassword = await hashStringSHA256(password);
  
  if (mode === 'signup') {
    if (users[username]) {
      if (errorCard && errorMessage) {
        errorCard.style.display = 'flex';
        errorMessage.textContent = 'This username is already taken. Please select another username.';
      }
    } else {
      // Register new user
      users[username] = hashedPassword;
      localStorage.setItem('decision_debt_tracker_users', JSON.stringify(users));
      
      // Auto-populate new user profile workspace with default sample decisions to keep it alive
      state.currentUser = username;
      state.decisions = [...DEFAULT_DECISIONS];
      state.reflections = [...DEFAULT_REFLECTIONS];
      
      usernameInput.value = '';
      passwordInput.value = '';
      if (errorCard) errorCard.style.display = 'none';
      
      saveStateToLocalStorage();
      navigateTo('dashboard');
    }
  } else {
    // Login
    const targetHash = users[username];
    
    // Check credentials matching
    if (targetHash && (targetHash === hashedPassword || (username === 'guest' && targetHash === 'guest-hash-placeholder'))) {
      state.currentUser = username;
      
      // Load user profile specific workspace
      loadState();
      
      usernameInput.value = '';
      passwordInput.value = '';
      if (errorCard) errorCard.style.display = 'none';
      
      navigateTo('dashboard');
    } else {
      if (errorCard && errorMessage) {
        errorCard.style.display = 'flex';
        errorMessage.textContent = 'Invalid username or password. Please verify your credentials.';
      }
    }
  }
};

window.handleLogout = function() {
  state.currentUser = null;
  state.decisions = [];
  state.reflections = [];
  state.selectedDecisionId = null;
  
  localStorage.removeItem('decision_debt_tracker_current_user');
  
  // Clear inputs
  const usernameInput = document.getElementById('auth-username');
  const passwordInput = document.getElementById('auth-password');
  if (usernameInput) usernameInput.value = '';
  if (passwordInput) passwordInput.value = '';
  
  navigateTo('landing');
};

// ================= INITIALIZATION =================
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  initTheme();
  
  // Set default view active
  navigateTo(state.activeTab);
});
