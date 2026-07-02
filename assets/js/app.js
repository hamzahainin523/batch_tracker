document.addEventListener('DOMContentLoaded', () => {
    // State
    let items = [];
    const API_BASE = 'api';
    
    // Auth Elements
    const authContainer = document.getElementById('auth-container');
    const appContainer = document.getElementById('app-container');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const userDisplayName = document.getElementById('user-display-name');
    const btnLogout = document.getElementById('btn-logout');
    
    // App Elements
    const navDashboard = document.getElementById('nav-dashboard');
    const navInventory = document.getElementById('nav-inventory');
    const viewDashboard = document.getElementById('view-dashboard');
    const viewInventory = document.getElementById('view-inventory');
    
    const btnAddItem = document.getElementById('btn-add-item');
    const modalAddItem = document.getElementById('modal-add-item');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const addItemForm = document.getElementById('add-item-form');
    
    const inventoryList = document.getElementById('inventory-list');
    const attentionList = document.getElementById('attention-list');
    
    const statTotal = document.getElementById('stat-total-items');
    const statExpiringSoon = document.getElementById('stat-expiring-soon');
    const statExpired = document.getElementById('stat-expired');
    const notificationBadge = document.getElementById('notification-badge');
    
    const searchInput = document.getElementById('search-input');

    // Initialization
    checkAuth();

    // --- Authentication Flow --- //
    
    async function checkAuth() {
        try {
            const res = await fetch(`${API_BASE}/auth/check.php`);
            const data = await res.json();
            
            if (res.ok && data.authenticated) {
                showApp(data.user);
            } else {
                showAuth();
            }
        } catch (e) {
            showAuth();
        }
    }

    function showApp(user) {
        authContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        userDisplayName.textContent = user.name;
        fetchItems();
    }

    function showAuth() {
        appContainer.classList.add('hidden');
        authContainer.classList.remove('hidden');
    }

    // Tabs
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    });

    // Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const res = await fetch(`${API_BASE}/auth/login.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok) {
                showToast('Welcome back!', 'success');
                showApp(data.user);
                loginForm.reset();
            } else {
                showToast(data.error, 'error');
            }
        } catch (e) {
            showToast('Network error', 'error');
        }
    });

    // Register
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        
        try {
            const res = await fetch(`${API_BASE}/auth/register.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                showToast('Account created successfully!', 'success');
                showApp(data.user);
                registerForm.reset();
            } else {
                showToast(data.error, 'error');
            }
        } catch (e) {
            showToast('Network error', 'error');
        }
    });

    // Logout
    btnLogout.addEventListener('click', async () => {
        try {
            await fetch(`${API_BASE}/auth/logout.php`);
            showAuth();
            items = []; // clear state
        } catch (e) {
            showToast('Failed to logout', 'error');
        }
    });


    // --- Application Flow --- //

    // Event Listeners
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        switchView('dashboard');
    });

    navInventory.addEventListener('click', (e) => {
        e.preventDefault();
        switchView('inventory');
    });

    btnAddItem.addEventListener('click', () => {
        modalAddItem.classList.remove('hidden');
    });

    const closeModal = () => {
        modalAddItem.classList.add('hidden');
        addItemForm.reset();
    };

    btnCloseModal.addEventListener('click', closeModal);
    btnCancelModal.addEventListener('click', closeModal);
    
    // Close modal on outside click
    modalAddItem.addEventListener('click', (e) => {
        if (e.target === modalAddItem) {
            closeModal();
        }
    });

    addItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const payload = {
            name: document.getElementById('item-name').value,
            batch_number: document.getElementById('batch-number').value,
            quantity: parseInt(document.getElementById('quantity').value, 10),
            expiry_date: document.getElementById('expiry-date').value,
        };

        try {
            const btnSubmit = document.getElementById('btn-submit-item');
            btnSubmit.disabled = true;
            btnSubmit.textContent = 'Saving...';
            
            const response = await fetch(`${API_BASE}/add_item.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                showToast('Item added successfully', 'success');
                closeModal();
                fetchItems();
            } else {
                showToast(result.error || 'Failed to add item', 'error');
            }
        } catch (error) {
            showToast('Network error occurred', 'error');
        } finally {
            const btnSubmit = document.getElementById('btn-submit-item');
            btnSubmit.disabled = false;
            btnSubmit.textContent = 'Save Batch';
        }
    });

    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = items.filter(item => 
            item.name.toLowerCase().includes(term) || 
            item.batch_number.toLowerCase().includes(term)
        );
        renderInventory(filtered);
    });

    // Functions
    function switchView(viewName) {
        if (viewName === 'dashboard') {
            navDashboard.parentElement.classList.add('active');
            navInventory.parentElement.classList.remove('active');
            viewDashboard.classList.remove('hidden');
            viewInventory.classList.add('hidden');
        } else {
            navInventory.parentElement.classList.add('active');
            navDashboard.parentElement.classList.remove('active');
            viewInventory.classList.remove('hidden');
            viewDashboard.classList.add('hidden');
            renderInventory(items); // Re-render with full list if they were searching
            searchInput.value = '';
        }
    }

    async function fetchItems() {
        try {
            const response = await fetch(`${API_BASE}/get_items.php`);
            const data = await response.json();
            
            if (response.ok) {
                items = data.items;
                processItems();
            } else if (response.status === 401) {
                showAuth();
            } else {
                showToast(data.error || 'Failed to fetch items', 'error');
            }
        } catch (error) {
            showToast('Network error occurred while fetching items', 'error');
        }
    }

    function processItems() {
        const today = new Date();
        today.setHours(0,0,0,0);
        
        let expiredCount = 0;
        let expiringSoonCount = 0;
        let attentionItems = [];

        items.forEach(item => {
            const expiryDate = new Date(item.expiry_date);
            const diffTime = expiryDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            item.daysToExpiry = diffDays;
            
            if (diffDays < 0) {
                item.status = 'expired';
                expiredCount++;
                attentionItems.push(item);
            } else if (diffDays <= 30) {
                item.status = 'warning';
                expiringSoonCount++;
                attentionItems.push(item);
            } else {
                item.status = 'good';
            }
        });

        // Update stats
        statTotal.textContent = items.length;
        statExpiringSoon.textContent = expiringSoonCount;
        statExpired.textContent = expiredCount;
        
        // Update notification badge
        const totalAttention = expiredCount + expiringSoonCount;
        if (totalAttention > 0) {
            notificationBadge.textContent = totalAttention;
            notificationBadge.classList.remove('hidden');
        } else {
            notificationBadge.classList.add('hidden');
        }

        renderDashboard(attentionItems);
        renderInventory(items);
    }

    function renderDashboard(attentionItems) {
        attentionList.innerHTML = '';
        
        if (attentionItems.length === 0) {
            attentionList.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); border: 1px dashed var(--border); border-radius: var(--radius-lg);">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" style="margin-bottom: 16px; opacity: 0.5;">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                    <p>All clear! No items are expiring soon.</p>
                </div>
            `;
            return;
        }

        // Sort: Expired first, then by closest to expiry
        attentionItems.sort((a, b) => a.daysToExpiry - b.daysToExpiry);

        attentionItems.forEach(item => {
            const statusLabel = item.status === 'expired' ? 'Expired' : `Expiring in ${item.daysToExpiry} days`;
            
            const card = document.createElement('div');
            card.className = `item-card status-${item.status}`;
            card.innerHTML = `
                <div class="item-card-header">
                    <h4>${escapeHTML(item.name)}</h4>
                    <span class="badge-status">${statusLabel}</span>
                </div>
                <div class="item-details">
                    <p>Batch: <strong>${escapeHTML(item.batch_number)}</strong></p>
                    <p>Quantity: <strong>${item.quantity}</strong></p>
                    <p>Expiry: <strong>${formatDate(item.expiry_date)}</strong></p>
                </div>
            `;
            attentionList.appendChild(card);
        });
    }

    function renderInventory(listToRender) {
        inventoryList.innerHTML = '';
        
        if (listToRender.length === 0) {
            inventoryList.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 40px; color: var(--text-muted);">
                        No items found.
                    </td>
                </tr>
            `;
            return;
        }

        listToRender.forEach(item => {
            let statusBadge = '';
            if (item.status === 'expired') {
                statusBadge = '<span class="badge-status" style="background-color: var(--danger-bg); color: var(--danger);">Expired</span>';
            } else if (item.status === 'warning') {
                statusBadge = `<span class="badge-status" style="background-color: var(--warning-bg); color: var(--warning);">${item.daysToExpiry} Days</span>`;
            } else {
                statusBadge = '<span class="badge-status" style="background-color: var(--success-bg); color: var(--success);">Good</span>';
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHTML(item.name)}</strong></td>
                <td><span style="font-family: monospace; background: var(--bg-main); padding: 4px 8px; border-radius: 4px;">${escapeHTML(item.batch_number)}</span></td>
                <td>${item.quantity}</td>
                <td>${formatDate(item.expiry_date)}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-danger-sm" onclick="deleteItem(${item.id})">Delete</button>
                </td>
            `;
            inventoryList.appendChild(tr);
        });
    }

    window.deleteItem = async (id) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        
        try {
            const response = await fetch(`${API_BASE}/delete_item.php`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            
            const result = await response.json();
            
            if (response.ok) {
                showToast('Item deleted', 'success');
                fetchItems();
            } else {
                showToast(result.error || 'Failed to delete item', 'error');
            }
        } catch (error) {
            showToast('Network error occurred', 'error');
        }
    };

    // Utils
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' 
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
            
        toast.innerHTML = `
            ${icon}
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }

    function escapeHTML(str) {
        const p = document.createElement('p');
        p.appendChild(document.createTextNode(str));
        return p.innerHTML;
    }
});
