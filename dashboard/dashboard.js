// ==================== CONFIGURATION ====================

const CONFIG = {
    API_URL: 'http://localhost:5000/api',
    REFRESH_INTERVAL: 3000, // 3 seconds
    AUTO_REFRESH_ENABLED: true
};

// ==================== APP STATE ====================

let appState = {
    alerts: [],
    filteredAlerts: [],
    selectedAlert: null,
    isLoading: false,
    currentFilter: 'all',
    autoRefreshInterval: null,
    stats: {
        total: 0,
        today: 0,
        week: 0
    }
};

// ==================== DOM ELEMENTS ====================

const elements = {
    totalAlerts: document.getElementById('totalAlerts'),
    todayAlerts: document.getElementById('todayAlerts'),
    weekAlerts: document.getElementById('weekAlerts'),
    alertsList: document.getElementById('alertsList'),
    emptyState: document.getElementById('emptyState'),
    loadingState: document.getElementById('loadingState'),
    errorState: document.getElementById('errorState'),
    refreshBtn: document.getElementById('refreshBtn'),
    clearAlertsBtn: document.getElementById('clearAlertsBtn'),
    autoRefresh: document.getElementById('autoRefresh'),
    connectionStatus: document.getElementById('connectionStatus'),
    searchInput: document.getElementById('searchInput'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    alertModal: document.getElementById('alertModal'),
    modalBody: document.getElementById('modalBody'),
    closeModal: document.getElementById('closeModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    deleteAlertBtn: document.getElementById('deleteAlertBtn'),
    retryBtn: document.getElementById('retryBtn'),
    errorTitle: document.getElementById('errorTitle'),
    errorMessage: document.getElementById('errorMessage')
};

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    attachEventListeners();
    loadAlerts();
    setupAutoRefresh();

    // Initial load
    setTimeout(loadAlerts, 500);
}

function attachEventListeners() {
    elements.refreshBtn.addEventListener('click', () => {
        loadAlerts();
        showNotification('Refreshing alerts...');
    });

    elements.clearAlertsBtn.addEventListener('click', confirmClearAlerts);
    elements.autoRefresh.addEventListener('change', toggleAutoRefresh);

    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            elements.filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            appState.currentFilter = e.target.dataset.filter;
            renderAlerts();
        });
    });

    elements.searchInput.addEventListener('input', (e) => {
        filterAlerts(e.target.value);
    });

    elements.closeModal.addEventListener('click', closeModal);
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.deleteAlertBtn.addEventListener('click', deleteSelectedAlert);
    elements.retryBtn.addEventListener('click', loadAlerts);

    elements.alertModal.addEventListener('click', (e) => {
        if (e.target === elements.alertModal) {
            closeModal();
        }
    });
}

// ==================== API CALLS ====================

async function loadAlerts() {
    appState.isLoading = true;
    showLoadingState();
    updateConnectionStatus(false);

    try {
        const response = await fetch(`${CONFIG.API_URL}/alerts`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        appState.alerts = data.alerts || [];

        // Load stats
        await loadStats();

        // Render
        renderAlerts();
        hideErrorState();
        updateConnectionStatus(true);

        console.log(`✅ Loaded ${appState.alerts.length} alerts`);
    } catch (error) {
        console.error('Failed to load alerts:', error);
        showErrorState('Failed to Connect', 'Could not reach the server. Make sure the backend is running on http://localhost:5000');
        updateConnectionStatus(false);
    } finally {
        appState.isLoading = false;
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/alerts/stats`);
        if (response.ok) {
            const data = await response.json();
            appState.stats = data.stats;
            updateStatsDisplay();
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

async function deleteAlert(alertId) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/alerts/${alertId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete alert');
        }

        appState.alerts = appState.alerts.filter(a => a.id !== alertId);
        renderAlerts();
        loadStats();
        showNotification(`Alert deleted successfully`);
        closeModal();
    } catch (error) {
        console.error('Failed to delete alert:', error);
        alert('Failed to delete alert');
    }
}

async function clearAllAlerts() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/alerts`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Failed to clear alerts');
        }

        appState.alerts = [];
        appState.filteredAlerts = [];
        renderAlerts();
        loadStats();
        showNotification('All alerts cleared');
    } catch (error) {
        console.error('Failed to clear alerts:', error);
        alert('Failed to clear alerts');
    }
}

// ==================== RENDERING ====================

function renderAlerts() {
    // Filter by date range
    let toDisplay = appState.alerts;

    if (appState.currentFilter === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        toDisplay = toDisplay.filter(a => new Date(a.timestamp) >= today);
    } else if (appState.currentFilter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        toDisplay = toDisplay.filter(a => new Date(a.timestamp) >= weekAgo);
    }

    appState.filteredAlerts = toDisplay;

    if (appState.filteredAlerts.length === 0) {
        elements.alertsList.innerHTML = '';
        elements.emptyState.style.display = 'flex';
        elements.loadingState.style.display = 'none';
        return;
    }

    elements.emptyState.style.display = 'none';
    elements.loadingState.style.display = 'none';

    elements.alertsList.innerHTML = appState.filteredAlerts
        .map(alert => createAlertCard(alert))
        .join('');

    // Attach click handlers
    document.querySelectorAll('.alert-card').forEach(card => {
        card.addEventListener('click', () => {
            appState.selectedAlert = appState.filteredAlerts[
                Array.from(document.querySelectorAll('.alert-card')).indexOf(card)
            ];
            showAlertDetails(appState.selectedAlert);
        });
    });
}

function createAlertCard(alert) {
    const timestamp = new Date(alert.timestamp);
    const timeStr = formatTime(timestamp);
    const contact = alert.contact;
    const statusIcon = getStatusIcon(alert.status);

    return `
        <div class="alert-card">
            <div class="alert-card-header">
                <div class="alert-title">🚨 Fall Detected</div>
                <div class="alert-time">${timeStr}</div>
            </div>

            <div class="alert-message">${alert.message}</div>

            <div class="alert-contact">
                <div class="contact-item">
                    <span class="contact-icon">👤</span>
                    <span class="contact-info">${contact.name}</span>
                </div>
                <div class="contact-item">
                    <span class="contact-icon">📞</span>
                    <span class="contact-info">${contact.phone}</span>
                </div>
            </div>

            <div class="alert-footer">
                <div class="alert-status">${statusIcon} ${alert.status}</div>
                <div class="alert-actions">
                    <button class="btn btn-secondary">View Details</button>
                </div>
            </div>
        </div>
    `;
}

function showAlertDetails(alert) {
    const timestamp = new Date(alert.timestamp);
    const contact = alert.contact;

    elements.modalBody.innerHTML = `
        <div class="modal-detail-item">
            <div class="modal-detail-label">Alert Type</div>
            <div class="modal-detail-value">🚨 Fall Detection</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Message</div>
            <div class="modal-detail-value">${alert.message}</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Date & Time</div>
            <div class="modal-detail-value">${timestamp.toLocaleString()}</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Location</div>
            <div class="modal-detail-value">${alert.location}</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Emergency Contact</div>
            <div class="modal-detail-value">${contact.name}</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Phone Number</div>
            <div class="modal-detail-value"><code>${contact.phone}</code></div>
        </div>

        ${contact.email ? `
            <div class="modal-detail-item">
                <div class="modal-detail-label">Email</div>
                <div class="modal-detail-value"><code>${contact.email}</code></div>
            </div>
        ` : ''}

        <div class="modal-detail-item">
            <div class="modal-detail-label">Status</div>
            <div class="modal-detail-value">${alert.status}</div>
        </div>

        <div class="modal-detail-item">
            <div class="modal-detail-label">Alert ID</div>
            <div class="modal-detail-value"><code>${alert.id}</code></div>
        </div>
    `;

    elements.deleteAlertBtn.dataset.alertId = alert.id;
    elements.alertModal.classList.add('active');
}

function closeModal() {
    elements.alertModal.classList.remove('active');
    appState.selectedAlert = null;
}

// ==================== FILTERING ====================

function filterAlerts(searchTerm) {
    if (!searchTerm) {
        renderAlerts();
        return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = appState.filteredAlerts.filter(alert =>
        alert.contact.name.toLowerCase().includes(term) ||
        alert.contact.phone.includes(searchTerm) ||
        alert.message.toLowerCase().includes(term)
    );

    elements.alertsList.innerHTML = filtered.length === 0
        ? `<div class="empty-state"><p>No matching alerts found</p></div>`
        : filtered.map(alert => createAlertCard(alert)).join('');

    // Attach click handlers
    document.querySelectorAll('.alert-card').forEach(card => {
        card.addEventListener('click', () => {
            const selectedIdx = Array.from(document.querySelectorAll('.alert-card')).indexOf(card);
            appState.selectedAlert = filtered[selectedIdx];
            showAlertDetails(appState.selectedAlert);
        });
    });
}

// ==================== UI HELPERS ====================

function updateStatsDisplay() {
    elements.totalAlerts.textContent = appState.stats.total;
    elements.todayAlerts.textContent = appState.stats.today;
    elements.weekAlerts.textContent = appState.stats.week;
}

function updateConnectionStatus(connected) {
    if (connected) {
        elements.connectionStatus.classList.remove('error');
        elements.connectionStatus.innerHTML = `
            <div class="status-dot"></div>
            <span>Connected</span>
        `;
    } else {
        elements.connectionStatus.classList.add('error');
        elements.connectionStatus.innerHTML = `
            <div class="status-dot"></div>
            <span>Disconnected</span>
        `;
    }
}

function showLoadingState() {
    elements.emptyState.style.display = 'none';
    elements.errorState.style.display = 'none';
    elements.loadingState.style.display = 'flex';
    elements.alertsList.innerHTML = '';
}

function showErrorState(title, message) {
    elements.errorTitle.textContent = title;
    elements.errorMessage.textContent = message;
    elements.emptyState.style.display = 'none';
    elements.loadingState.style.display = 'none';
    elements.errorState.style.display = 'flex';
    elements.alertsList.innerHTML = '';
}

function hideErrorState() {
    elements.errorState.style.display = 'none';
}

function getStatusIcon(status) {
    const icons = {
        'received': '📨',
        'sms_sent': '📱',
        'call_initiated': '📞',
        'completed': '✅',
        'pending': '⏳'
    };
    return icons[status] || '📌';
}

function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
}

function showNotification(message) {
    console.log(`💬 ${message}`);
}

// ==================== AUTO REFRESH ====================

function setupAutoRefresh() {
    if (elements.autoRefresh.checked) {
        startAutoRefresh();
    }
}

function startAutoRefresh() {
    if (appState.autoRefreshInterval) {
        clearInterval(appState.autoRefreshInterval);
    }

    appState.autoRefreshInterval = setInterval(() => {
        loadAlerts();
    }, CONFIG.REFRESH_INTERVAL);

    console.log(`🔄 Auto-refresh enabled (every ${CONFIG.REFRESH_INTERVAL / 1000}s)`);
}

function stopAutoRefresh() {
    if (appState.autoRefreshInterval) {
        clearInterval(appState.autoRefreshInterval);
        appState.autoRefreshInterval = null;
    }
    console.log('🔄 Auto-refresh disabled');
}

function toggleAutoRefresh(e) {
    if (e.target.checked) {
        startAutoRefresh();
    } else {
        stopAutoRefresh();
    }
}

// ==================== CONFIRMATIONS ====================

function confirmClearAlerts() {
    if (appState.alerts.length === 0) {
        alert('No alerts to clear');
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete all ${appState.alerts.length} alerts? This cannot be undone.`
    );

    if (confirmed) {
        clearAllAlerts();
    }
}

function deleteSelectedAlert() {
    if (!appState.selectedAlert) return;

    const confirmed = confirm('Are you sure you want to delete this alert? This cannot be undone.');

    if (confirmed) {
        deleteAlert(appState.selectedAlert.id);
    }
}

// ==================== WEBSOCKET (OPTIONAL) ====================

// Function for real-time updates (optional enhancement)
function initializeWebSocket() {
    // try {
    //     const ws = new WebSocket('ws://localhost:5001');
    //     ws.onmessage = (event) => {
    //         const data = JSON.parse(event.data);
    //         if (data.type === 'new_alert') {
    //             appState.alerts.unshift(data.alert);
    //             renderAlerts();
    //             loadStats();
    //         }
    //     };
    // } catch (error) {
    //     console.log('WebSocket not available');
    // }
}
