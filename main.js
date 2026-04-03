import './style.css';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const STORAGE_KEY = 'finance_transactions';

const sampleTransactions = [
  { id: '1', date: '2026-03-01', amount: 3500.00, category: 'Salary', type: 'income', description: 'Monthly salary' },
  { id: '2', date: '2026-03-05', amount: 1200.00, category: 'Freelance', type: 'income', description: 'Web development project' },
  { id: '3', date: '2026-03-03', amount: 850.00, category: 'Rent', type: 'expense', description: 'Monthly rent payment' },
  { id: '4', date: '2026-03-07', amount: 120.50, category: 'Groceries', type: 'expense', description: 'Weekly grocery shopping' },
  { id: '5', date: '2026-03-10', amount: 45.00, category: 'Food', type: 'expense', description: 'Dinner at restaurant' },
  { id: '6', date: '2026-03-12', amount: 200.00, category: 'Utilities', type: 'expense', description: 'Electricity and water' },
  { id: '7', date: '2026-03-15', amount: 80.00, category: 'Transportation', type: 'expense', description: 'Monthly bus pass' },
  { id: '8', date: '2026-03-18', amount: 150.00, category: 'Entertainment', type: 'expense', description: 'Concert tickets' },
  { id: '9', date: '2026-03-20', amount: 60.00, category: 'Food', type: 'expense', description: 'Groceries' },
  { id: '10', date: '2026-03-22', amount: 500.00, category: 'Investment', type: 'income', description: 'Dividend payment' },
  { id: '11', date: '2026-03-25', amount: 95.00, category: 'Shopping', type: 'expense', description: 'Clothing' },
  { id: '12', date: '2026-03-28', amount: 35.00, category: 'Food', type: 'expense', description: 'Lunch' },
  { id: '13', date: '2026-02-01', amount: 3500.00, category: 'Salary', type: 'income', description: 'Monthly salary' },
  { id: '14', date: '2026-02-05', amount: 800.00, category: 'Rent', type: 'expense', description: 'Monthly rent payment' },
  { id: '15', date: '2026-02-10', amount: 200.00, category: 'Groceries', type: 'expense', description: 'Monthly groceries' },
  { id: '16', date: '2026-02-15', amount: 100.00, category: 'Food', type: 'expense', description: 'Dining out' },
  { id: '17', date: '2026-02-20', amount: 180.00, category: 'Utilities', type: 'expense', description: 'Bills' },
  { id: '18', date: '2026-01-01', amount: 3500.00, category: 'Salary', type: 'income', description: 'Monthly salary' },
  { id: '19', date: '2026-01-05', amount: 850.00, category: 'Rent', type: 'expense', description: 'Monthly rent payment' },
  { id: '20', date: '2026-01-10', amount: 250.00, category: 'Groceries', type: 'expense', description: 'Monthly groceries' }
];

const state = {
  transactions: [],
  filteredTransactions: [],
  currentRole: 'viewer',
  filters: {
    search: '',
    type: 'all',
    category: 'all',
    sort: 'date-desc'
  },
  editingTransaction: null
};

let balanceChart = null;
let categoryChart = null;

function initializeStorage() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTransactions));
    state.transactions = [...sampleTransactions];
  } else {
    state.transactions = JSON.parse(stored);
  }
  applyFilters();
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
}

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

function applyFilters() {
  let filtered = [...state.transactions];

  if (state.filters.search) {
    const searchLower = state.filters.search.toLowerCase();
    filtered = filtered.filter(t =>
      t.description.toLowerCase().includes(searchLower) ||
      t.category.toLowerCase().includes(searchLower)
    );
  }

  if (state.filters.type !== 'all') {
    filtered = filtered.filter(t => t.type === state.filters.type);
  }

  if (state.filters.category !== 'all') {
    filtered = filtered.filter(t => t.category === state.filters.category);
  }

  switch (state.filters.sort) {
    case 'date-asc':
      filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
      break;
    case 'date-desc':
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case 'amount-asc':
      filtered.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
      break;
    case 'amount-desc':
      filtered.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
      break;
  }

  state.filteredTransactions = filtered;
}

function calculateSummary() {
  const income = state.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const expenses = state.transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const balance = income - expenses;

  return { income, expenses, balance };
}

function renderSummaryCards() {
  const { income, expenses, balance } = calculateSummary();

  document.getElementById('totalBalance').textContent = `$${balance.toFixed(2)}`;
  document.getElementById('totalIncome').textContent = `$${income.toFixed(2)}`;
  document.getElementById('totalExpenses').textContent = `$${expenses.toFixed(2)}`;
}

function getMonthlyData() {
  const monthlyData = {};

  state.transactions.forEach(t => {
    const date = new Date(t.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { income: 0, expenses: 0 };
    }

    if (t.type === 'income') {
      monthlyData[monthKey].income += parseFloat(t.amount);
    } else {
      monthlyData[monthKey].expenses += parseFloat(t.amount);
    }
  });

  const sortedMonths = Object.keys(monthlyData).sort();
  const labels = sortedMonths.map(m => {
    const [year, month] = m.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  });

  const balances = sortedMonths.map(m => {
    const { income, expenses } = monthlyData[m];
    return income - expenses;
  });

  return { labels, balances };
}

function getCategoryData() {
  const categoryTotals = {};

  state.transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      if (!categoryTotals[t.category]) {
        categoryTotals[t.category] = 0;
      }
      categoryTotals[t.category] += parseFloat(t.amount);
    });

  const categories = Object.keys(categoryTotals);
  const amounts = Object.values(categoryTotals);

  return { categories, amounts };
}

function renderBalanceChart() {
  const ctx = document.getElementById('balanceChart');
  const { labels, balances } = getMonthlyData();

  if (balanceChart) {
    balanceChart.destroy();
  }

  balanceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Monthly Balance',
        data: balances,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '$' + value.toFixed(0);
            }
          }
        }
      }
    }
  });
}

function renderCategoryChart() {
  const ctx = document.getElementById('categoryChart');
  const { categories, amounts } = getCategoryData();

  if (categoryChart) {
    categoryChart.destroy();
  }

  const colors = [
    '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
    '#ec4899', '#f97316', '#06b6d4', '#84cc16', '#f43f5e'
  ];

  categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: colors.slice(0, categories.length),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

// 🌙 THEME TOGGLE
function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");

  // load saved theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    btn.textContent = "☀️";
  }

  btn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      btn.textContent = "☀️";
    } else {
      localStorage.setItem("theme", "light");
      btn.textContent = "🌙";
    }
  });
}

function calculateInsights() {
  const categoryTotals = {};
  const monthlyTotals = {};

  state.transactions.forEach(t => {
    if (t.type === 'expense') {
      if (!categoryTotals[t.category]) {
        categoryTotals[t.category] = 0;
      }
      categoryTotals[t.category] += parseFloat(t.amount);
    }

    const date = new Date(t.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyTotals[monthKey]) {
      monthlyTotals[monthKey] = { income: 0, expenses: 0 };
    }

    if (t.type === 'income') {
      monthlyTotals[monthKey].income += parseFloat(t.amount);
    } else {
      monthlyTotals[monthKey].expenses += parseFloat(t.amount);
    }
  });

  let highestCategory = 'N/A';
  let highestAmount = 0;
  Object.entries(categoryTotals).forEach(([category, amount]) => {
    if (amount > highestAmount) {
      highestAmount = amount;
      highestCategory = category;
    }
  });

  const sortedMonths = Object.keys(monthlyTotals).sort();
  let monthlyComparison = 'N/A';
  if (sortedMonths.length >= 2) {
    const currentMonth = sortedMonths[sortedMonths.length - 1];
    const previousMonth = sortedMonths[sortedMonths.length - 2];
    const currentExpenses = monthlyTotals[currentMonth].expenses;
    const previousExpenses = monthlyTotals[previousMonth].expenses;
    const difference = currentExpenses - previousExpenses;
    const percentage = previousExpenses > 0 ? ((difference / previousExpenses) * 100).toFixed(1) : 0;

    if (difference > 0) {
      monthlyComparison = `+${percentage}% vs last month`;
    } else if (difference < 0) {
      monthlyComparison = `${percentage}% vs last month`;
    } else {
      monthlyComparison = 'Same as last month';
    }
  }

  const avgTransaction = state.transactions.length > 0
    ? (state.transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0) / state.transactions.length).toFixed(2)
    : '0.00';

  return {
    highestCategory: highestAmount > 0 ? `${highestCategory} ($${highestAmount.toFixed(2)})` : 'N/A',
    monthlyComparison,
    avgTransaction: `$${avgTransaction}`
  };
}

function renderInsights() {
  const insights = calculateInsights();

  document.getElementById('highestCategory').textContent = insights.highestCategory;
  document.getElementById('monthlyComparison').textContent = insights.monthlyComparison;
  document.getElementById('avgTransaction').textContent = insights.avgTransaction;
}

function populateCategoryFilter() {
  const categories = [...new Set(state.transactions.map(t => t.category))].sort();
  const categoryFilter = document.getElementById('categoryFilter');

  categoryFilter.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

function renderTransactions() {
  const container = document.getElementById('transactionsList');

  if (state.filteredTransactions.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p class="empty-state-text">No transactions found</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.filteredTransactions.map(t => {
    const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const isIncome = t.type === 'income';
    const amountPrefix = isIncome ? '+' : '-';

    const editDeleteButtons = state.currentRole === 'admin' ? `
      <div class="transaction-actions">
        <button class="btn-icon" onclick="window.editTransaction('${t.id}')" title="Edit">✏️</button>
        <button class="btn-icon" onclick="window.deleteTransaction('${t.id}')" title="Delete">🗑️</button>
      </div>
    ` : '';

    return `
      <div class="transaction-item">
        <div class="transaction-date">${date}</div>
        <div class="transaction-description">${t.description || 'No description'}</div>
        <div><span class="transaction-category">${t.category}</span></div>
        <div class="transaction-type ${t.type}">${t.type}</div>
        <div class="transaction-amount ${t.type}">${amountPrefix}$${parseFloat(t.amount).toFixed(2)}</div>
        ${editDeleteButtons}
      </div>
    `;
  }).join('');
}

function renderAll() {
  renderSummaryCards();
  renderBalanceChart();
  renderCategoryChart();
  renderInsights();
  populateCategoryFilter();
  renderTransactions();
}

function updateRoleUI() {
  const addButton = document.getElementById('addTransactionBtn');
  addButton.style.display = state.currentRole === 'admin' ? 'block' : 'none';
  renderTransactions();
}

function openModal(isEdit = false) {
  const modal = document.getElementById('modal');
  const form = document.getElementById('transactionForm');
  const title = document.getElementById('modalTitle');

  title.textContent = isEdit ? 'Edit Transaction' : 'Add Transaction';

  if (isEdit && state.editingTransaction) {
    const t = state.editingTransaction;
    document.getElementById('transactionDate').value = t.date;
    document.getElementById('transactionAmount').value = t.amount;
    document.getElementById('transactionType').value = t.type;
    document.getElementById('transactionCategory').value = t.category;
    document.getElementById('transactionDescription').value = t.description || '';
  } else {
    form.reset();
    document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
  }

  modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('modal');
  modal.classList.remove('active');
  state.editingTransaction = null;
}

function saveTransaction(event) {
  event.preventDefault();

  const date = document.getElementById('transactionDate').value;
  const amount = parseFloat(document.getElementById('transactionAmount').value);
  const type = document.getElementById('transactionType').value;
  const category = document.getElementById('transactionCategory').value;
  const description = document.getElementById('transactionDescription').value;

  const transactionData = { date, amount, type, category, description };

  if (state.editingTransaction) {
    const index = state.transactions.findIndex(t => t.id === state.editingTransaction.id);
    if (index !== -1) {
      state.transactions[index] = { ...state.transactions[index], ...transactionData };
    }
  } else {
    const newTransaction = {
      id: generateId(),
      ...transactionData
    };
    state.transactions.push(newTransaction);
  }

  saveToStorage();
  closeModal();
  applyFilters();
  renderAll();
}

window.editTransaction = function(id) {
  const transaction = state.transactions.find(t => t.id === id);
  if (transaction) {
    state.editingTransaction = transaction;
    openModal(true);
  }
};

window.deleteTransaction = function(id) {
  if (!confirm('Are you sure you want to delete this transaction?')) {
    return;
  }

  state.transactions = state.transactions.filter(t => t.id !== id);
  saveToStorage();
  applyFilters();
  renderAll();
};

function setupEventListeners() {
  document.getElementById('roleToggle').addEventListener('change', (e) => {
    state.currentRole = e.target.value;
    updateRoleUI();
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    applyFilters();
    renderTransactions();
  });

  document.getElementById('typeFilter').addEventListener('change', (e) => {
    state.filters.type = e.target.value;
    applyFilters();
    renderAll();
  });

  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    applyFilters();
    renderTransactions();
  });

  document.getElementById('sortBy').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    applyFilters();
    renderTransactions();
  });

  document.getElementById('addTransactionBtn').addEventListener('click', () => {
    openModal(false);
  });

  document.querySelector('.modal-close').addEventListener('click', closeModal);

  document.getElementById('cancelBtn').addEventListener('click', closeModal);

  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') {
      closeModal();
    }
  });

  document.getElementById('transactionForm').addEventListener('submit', saveTransaction);
}

function init() {
  initializeStorage();
  setupEventListeners();
  setupThemeToggle();
  renderAll();
  updateRoleUI();
}

init();
