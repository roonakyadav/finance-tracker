// Dark Themed Personal Finance Dashboard JavaScript
class FinanceDashboard {
    constructor() {
        this.transactions = [];
        this.charts = {};
        this.currentSection = 'dashboard';
        this.deleteTransactionId = null;
        
        // Category mappings
        this.categories = {
            income: ['salary', 'freelance', 'investment', 'other'],
            expense: ['food', 'transport', 'entertainment', 'utilities', 'other']
        };
        
        this.init();
    }

    init() {
        this.loadTransactions();
        this.setupEventListeners();
        this.updateCategoryOptions();
        this.updateDashboard();
        this.setupCharts();
        this.showSection('dashboard');
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.dataset.section;
                this.showSection(section);
            });
        });

        // Mobile menu
        document.getElementById('menuToggle').addEventListener('click', () => {
            this.toggleSidebar();
        });

        document.getElementById('closeSidebar').addEventListener('click', () => {
            this.closeSidebar();
        });

        document.getElementById('overlay').addEventListener('click', () => {
            this.closeSidebar();
        });

        // Form submission
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Type change for category update
        document.getElementById('transactionType').addEventListener('change', (e) => {
            this.updateCategoryOptions(e.target.value);
        });

        // Filters
        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.filterTransactions();
        });

        document.getElementById('typeFilter').addEventListener('change', () => {
            this.filterTransactions();
        });

        // Clear data
        document.getElementById('clearDataBtn').addEventListener('click', () => {
            this.clearAllData();
        });

        // Delete modal
        document.getElementById('confirmDelete').addEventListener('click', () => {
            this.confirmDeleteTransaction();
        });

        document.getElementById('cancelDelete').addEventListener('click', () => {
            this.hideModal();
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Close sidebar on window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                this.closeSidebar();
            }
        });
    }

    // Navigation
    showSection(sectionId) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'transactions': 'All Transactions',
            'analytics': 'Analytics',
            'add-transaction': 'Add Transaction'
        };
        
        document.getElementById('pageTitle').textContent = titles[sectionId];

        // Show section
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        document.getElementById(sectionId).classList.add('active');
        
        this.currentSection = sectionId;

        // Update content based on section
        if (sectionId === 'dashboard') {
            this.updateDashboard();
        } else if (sectionId === 'transactions') {
            this.displayTransactions();
        } else if (sectionId === 'analytics') {
            this.updateAnalytics();
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            this.closeSidebar();
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
    }

    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
    }

    // Data Management
    loadTransactions() {
        const stored = localStorage.getItem('financeTransactions');
        if (stored) {
            this.transactions = JSON.parse(stored);
        }
    }

    saveTransactions() {
        localStorage.setItem('financeTransactions', JSON.stringify(this.transactions));
    }

    addTransaction() {
        const form = document.getElementById('transactionForm');
        const formData = new FormData(form);
        
        const transaction = {
            id: Date.now(),
            type: formData.get('type'),
            category: formData.get('category'),
            amount: parseFloat(formData.get('amount')),
            description: formData.get('description') || '',
            date: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveTransactions();
        
        form.reset();
        this.updateCategoryOptions();
        this.updateDashboard();
        
        this.showToast('Transaction added successfully!', 'success');
    }

    deleteTransaction(id) {
        this.deleteTransactionId = id;
        this.showModal();
    }

    confirmDeleteTransaction() {
        if (this.deleteTransactionId) {
            this.transactions = this.transactions.filter(t => t.id !== this.deleteTransactionId);
            this.saveTransactions();
            this.updateDashboard();
            this.displayTransactions();
            this.hideModal();
            this.showToast('Transaction deleted successfully!', 'success');
        }
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
            this.transactions = [];
            localStorage.removeItem('financeTransactions');
            this.updateDashboard();
            this.displayTransactions();
            this.updateAnalytics();
            this.showToast('All data cleared!', 'success');
        }
    }

    // UI Updates
    updateCategoryOptions(type = '') {
        const categorySelect = document.getElementById('transactionCategory');
        const selectedType = type || document.getElementById('transactionType').value;
        
        categorySelect.innerHTML = '<option value="">Select category</option>';
        
        if (selectedType && this.categories[selectedType]) {
            this.categories[selectedType].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
                categorySelect.appendChild(option);
            });
        }
    }

    updateDashboard() {
        this.updateSummaryCards();
        this.updateRecentTransactions();
        this.updateMonthlyChart();
    }

    updateSummaryCards() {
        const totals = this.calculateTotals();
        
        // Animate numbers
        this.animateNumber('totalIncome', totals.income);
        this.animateNumber('totalExpenses', totals.expenses);
        this.animateNumber('balance', totals.balance);
        
        // Update balance card color based on positive/negative
        const balanceCard = document.querySelector('.balance-card');
        if (totals.balance >= 0) {
            balanceCard.style.setProperty('--balance-color', 'var(--income-color)');
        } else {
            balanceCard.style.setProperty('--balance-color', 'var(--expense-color)');
        }
    }

    animateNumber(elementId, targetValue) {
        const element = document.getElementById(elementId);
        const startValue = 0;
        const duration = 1000; // 1 second
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (targetValue - startValue) * easeOut;
            
            element.textContent = this.formatCurrency(currentValue);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    calculateTotals() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const expenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            income,
            expenses,
            balance: income - expenses
        };
    }

    updateRecentTransactions() {
        const container = document.getElementById('recentTransactionsList');
        const recent = this.transactions.slice(0, 5);
        
        if (recent.length === 0) {
            container.innerHTML = '<div class="no-data">No transactions yet</div>';
            return;
        }

        container.innerHTML = recent.map(transaction => this.createTransactionHTML(transaction, false)).join('');
    }

    displayTransactions() {
        const container = document.getElementById('transactionsList');
        let filteredTransactions = [...this.transactions];

        // Apply filters
        const categoryFilter = document.getElementById('categoryFilter').value;
        const typeFilter = document.getElementById('typeFilter').value;

        if (categoryFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
        }

        if (typeFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
        }

        if (filteredTransactions.length === 0) {
            container.innerHTML = '<div class="no-data">No transactions found</div>';
            return;
        }

        container.innerHTML = filteredTransactions.map(transaction => 
            this.createTransactionHTML(transaction, true)
        ).join('');

        // Add delete event listeners
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                this.deleteTransaction(id);
            });
        });
    }

    createTransactionHTML(transaction, showActions = true) {
        const date = new Date(transaction.date).toLocaleDateString();
        const time = new Date(transaction.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const icon = transaction.type === 'income' ? 'fa-arrow-up' : 'fa-arrow-down';
        
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon ${transaction.type}">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)}</h4>
                        <p>${transaction.description || 'No description'} • ${date} ${time}</p>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                </div>
                ${showActions ? `
                    <div class="transaction-actions">
                        <button class="action-btn delete-btn" data-id="${transaction.id}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }

    filterTransactions() {
        this.displayTransactions();
    }

    // Charts
    setupCharts() {
        this.setupMonthlyChart();
        this.setupCategoryChart();
        this.setupTrendChart();
    }

    setupMonthlyChart() {
        const ctx = document.getElementById('monthlyChart').getContext('2d');
        
        this.charts.monthly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Income',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: 'rgba(0, 230, 118, 0.8)',
                    borderColor: 'rgba(0, 230, 118, 1)',
                    borderWidth: 1
                }, {
                    label: 'Expenses',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: 'rgba(244, 67, 54, 0.8)',
                    borderColor: 'rgba(244, 67, 54, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#b8b8d1'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#8b8ba7'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#8b8ba7'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
    }

    setupCategoryChart() {
        const ctx = document.getElementById('categoryChart').getContext('2d');
        
        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        'rgba(0, 212, 255, 0.8)',
                        'rgba(124, 77, 255, 0.8)',
                        'rgba(255, 64, 129, 0.8)',
                        'rgba(0, 255, 255, 0.8)',
                        'rgba(255, 193, 7, 0.8)'
                    ],
                    borderColor: [
                        'rgba(0, 212, 255, 1)',
                        'rgba(124, 77, 255, 1)',
                        'rgba(255, 64, 129, 1)',
                        'rgba(0, 255, 255, 1)',
                        'rgba(255, 193, 7, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#b8b8d1',
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    setupTrendChart() {
        const ctx = document.getElementById('trendChart').getContext('2d');
        
        this.charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Income',
                    data: [],
                    borderColor: 'rgba(0, 230, 118, 1)',
                    backgroundColor: 'rgba(0, 230, 118, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Expenses',
                    data: [],
                    borderColor: 'rgba(244, 67, 54, 1)',
                    backgroundColor: 'rgba(244, 67, 54, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#b8b8d1'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#8b8ba7'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#8b8ba7'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
    }

    updateMonthlyChart() {
        if (!this.charts.monthly) return;

        const monthlyData = this.getMonthlyData();
        
        this.charts.monthly.data.labels = monthlyData.labels;
        this.charts.monthly.data.datasets[0].data = monthlyData.income;
        this.charts.monthly.data.datasets[1].data = monthlyData.expenses;
        this.charts.monthly.update();
    }

    updateAnalytics() {
        this.updateCategoryChart();
        this.updateTrendChart();
    }

    updateCategoryChart() {
        if (!this.charts.category) return;

        const categoryData = this.getCategoryData();
        
        this.charts.category.data.labels = categoryData.labels;
        this.charts.category.data.datasets[0].data = categoryData.data;
        this.charts.category.update();
    }

    updateTrendChart() {
        if (!this.charts.trend) return;

        const trendData = this.getTrendData();
        
        this.charts.trend.data.labels = trendData.labels;
        this.charts.trend.data.datasets[0].data = trendData.income;
        this.charts.trend.data.datasets[1].data = trendData.expenses;
        this.charts.trend.update();
    }

    // Chart Data Helpers
    getMonthlyData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentYear = new Date().getFullYear();
        const monthlyIncome = new Array(12).fill(0);
        const monthlyExpenses = new Array(12).fill(0);

        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            if (date.getFullYear() === currentYear) {
                const month = date.getMonth();
                if (transaction.type === 'income') {
                    monthlyIncome[month] += transaction.amount;
                } else {
                    monthlyExpenses[month] += transaction.amount;
                }
            }
        });

        // Show only last 6 months
        const currentMonth = new Date().getMonth();
        const startMonth = Math.max(0, currentMonth - 5);
        
        return {
            labels: months.slice(startMonth, currentMonth + 1),
            income: monthlyIncome.slice(startMonth, currentMonth + 1),
            expenses: monthlyExpenses.slice(startMonth, currentMonth + 1)
        };
    }

    getCategoryData() {
        const categoryTotals = {};
        
        this.transactions
            .filter(t => t.type === 'expense')
            .forEach(transaction => {
                categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
            });

        const sortedCategories = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5); // Top 5 categories

        return {
            labels: sortedCategories.map(([category]) => category.charAt(0).toUpperCase() + category.slice(1)),
            data: sortedCategories.map(([,amount]) => amount)
        };
    }

    getTrendData() {
        const last30Days = [];
        const incomeData = [];
        const expenseData = [];
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last30Days.push(date);
        }

        last30Days.forEach(date => {
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);

            const dayTransactions = this.transactions.filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate >= dayStart && transactionDate <= dayEnd;
            });

            const dayIncome = dayTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
                
            const dayExpenses = dayTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);

            incomeData.push(dayIncome);
            expenseData.push(dayExpenses);
        });

        // Show every 5th day for cleaner labels
        const labels = last30Days
            .filter((_, index) => index % 5 === 0)
            .map(date => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

        const filteredIncomeData = incomeData.filter((_, index) => index % 5 === 0);
        const filteredExpenseData = expenseData.filter((_, index) => index % 5 === 0);

        return {
            labels,
            income: filteredIncomeData,
            expenses: filteredExpenseData
        };
    }

    // UI Helpers
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const icon = document.querySelector('.toast-icon');
        const messageEl = document.querySelector('.toast-message');
        
        toast.className = `toast ${type}`;
        messageEl.textContent = message;
        
        if (type === 'success') {
            icon.className = 'toast-icon fas fa-check-circle';
        } else if (type === 'error') {
            icon.className = 'toast-icon fas fa-exclamation-circle';
        }
        
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    showModal() {
        document.getElementById('deleteModal').classList.add('show');
    }

    hideModal() {
        document.getElementById('deleteModal').classList.remove('show');
        this.deleteTransactionId = null;
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(Math.abs(amount));
    }

    handleResize() {
        // Redraw charts on resize
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FinanceDashboard();
});