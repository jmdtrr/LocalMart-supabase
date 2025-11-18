// Admin Dashboard JavaScript

// Mock data for testing - Replace with actual API calls
const mockUsers = [
    { id: 1, name: 'John Doe', type: 'User', status: 'Active', joined: '2023-10-01' },
    { id: 2, name: 'Jane Smith', type: 'Vendor', status: 'Pending', joined: '2023-10-15' },
    { id: 3, name: 'Mike Johnson', type: 'User', status: 'Banned', joined: '2023-09-28' }
];

const mockProducts = [
    { id: 1, name: 'Organic Apples', vendor: 'Fresh Foods', category: 'Groceries', price: 29.99 },
    { id: 2, name: 'Laptop Stand', vendor: 'Tech Gear', category: 'Electronics', price: 49.99 },
    { id: 3, name: 'Yoga Mat', vendor: 'Fitness Plus', category: 'Sports', price: 19.99 }
];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Initialize tables and charts
    loadUserTable();
    loadProductTable();
    initializeCharts();

    // Setup tab functionality
    setupTabs();
});

function setupTabs() {
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    const tabContents = document.querySelectorAll('.tab-content');

    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            // Remove active class from all triggers and contents
            tabTriggers.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked trigger and corresponding content
            trigger.classList.add('active');
            const tabName = trigger.getAttribute('data-tab');
            document.querySelector(`.tab-content[data-tab="${tabName}"]`).classList.add('active');
        });
    });
}

// User Management Functions
function loadUserTable() {
    const tableBody = document.getElementById('userTable');
    tableBody.innerHTML = mockUsers.map(user => `
        <tr>
            <td>
                <span class="font-mono text-xs">#${user.id.toString().padStart(4, '0')}</span>
            </td>
            <td>
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                        ${user.name.charAt(0)}
                    </div>
                    <div>
                        <div class="font-medium">${user.name}</div>
                        <div class="text-xs text-muted-foreground">${user.type.toLowerCase()}@localmart.com</div>
                    </div>
                </div>
            </td>
            <td>
                <span class="px-2 py-1 rounded-md bg-secondary text-xs font-medium">
                    ${user.type}
                </span>
            </td>
            <td><span class="status-badge ${user.status.toLowerCase()}">${user.status}</span></td>
            <td>
                <div class="text-sm text-muted-foreground">
                    ${new Date(user.joined).toLocaleDateString('en-US', { 
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    })}
                </div>
            </td>
            <td>
                <div class="table-actions flex justify-end">
                    <button class="btn btn-sm btn-outline" onclick="viewUser(${user.id})">
                        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                        View
                    </button>
                    <button class="btn btn-sm ${user.status === 'Active' ? 'btn-destructive' : 'btn-success'}"
                            onclick="toggleUserStatus(${user.id})">
                        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${user.status === 'Active' ? `
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="15" y1="9" x2="9" y2="15"></line>
                                <line x1="9" y1="9" x2="15" y2="15"></line>
                            ` : `
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            `}
                        </svg>
                        ${user.status === 'Active' ? 'Ban' : 'Activate'}
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewUser(userId) {
    const user = mockUsers.find(u => u.id === userId);
    if (!user) return;

    const modal = document.getElementById('userDetailsModal');
    const modalBody = modal.querySelector('.modal-body');
    
    modalBody.innerHTML = `
        <div class="user-details">
            <div class="detail-group">
                <label>Name:</label>
                <input type="text" value="${user.name}" class="form-input">
            </div>
            <div class="detail-group">
                <label>Type:</label>
                <select class="form-input">
                    <option ${user.type === 'User' ? 'selected' : ''}>User</option>
                    <option ${user.type === 'Vendor' ? 'selected' : ''}>Vendor</option>
                </select>
            </div>
            <div class="detail-group">
                <label>Status:</label>
                <select class="form-input">
                    <option ${user.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option ${user.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option ${user.status === 'Banned' ? 'selected' : ''}>Banned</option>
                </select>
            </div>
            <div class="detail-group">
                <label>Joined Date:</label>
                <input type="date" value="${user.joined}" class="form-input" disabled>
            </div>
            <div class="modal-actions">
                <button class="btn btn-primary" onclick="saveUserChanges(${user.id})">Save Changes</button>
                <button class="btn btn-outline" onclick="closeModal('userDetailsModal')">Cancel</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Product Moderation Functions
function loadProductTable() {
    const tableBody = document.getElementById('productTable');
    tableBody.innerHTML = mockProducts.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.vendor}</td>
            <td>${product.category}</td>
            <td>$${product.price}</td>
            <td>
                <button class="btn btn-sm btn-success" onclick="approveProduct(${product.id})">Approve</button>
                <button class="btn btn-sm btn-danger" onclick="rejectProduct(${product.id})">Reject</button>
                <button class="btn btn-sm" onclick="viewProduct(${product.id})">View</button>
            </td>
        </tr>
    `).join('');
}

function viewProduct(productId) {
    const product = mockProducts.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('productDetailsModal');
    const modalBody = modal.querySelector('.modal-body');
    
    modalBody.innerHTML = `
        <div class="product-details">
            <div class="detail-group">
                <label>Product Name:</label>
                <input type="text" value="${product.name}" class="form-input" readonly>
            </div>
            <div class="detail-group">
                <label>Vendor:</label>
                <input type="text" value="${product.vendor}" class="form-input" readonly>
            </div>
            <div class="detail-group">
                <label>Category:</label>
                <input type="text" value="${product.category}" class="form-input" readonly>
            </div>
            <div class="detail-group">
                <label>Price:</label>
                <input type="number" value="${product.price}" class="form-input" readonly>
            </div>
            <div class="detail-group">
                <label>Review Notes:</label>
                <textarea class="form-input" rows="4" placeholder="Enter review notes..."></textarea>
            </div>
            <div class="modal-actions">
                <button class="btn btn-success" onclick="approveProduct(${product.id})">Approve</button>
                <button class="btn btn-danger" onclick="rejectProduct(${product.id})">Reject</button>
                <button class="btn btn-outline" onclick="closeModal('productDetailsModal')">Close</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Analytics Functions
function initializeCharts() {
    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart').getContext('2d');
    new Chart(revenueCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Monthly Revenue',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: '#4CAF50',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Monthly Revenue Trend'
                }
            }
        }
    });

    // User Growth Chart
    const userCtx = document.getElementById('userGrowthChart').getContext('2d');
    new Chart(userCtx, {
        type: 'bar',
        data: {
            labels: ['Users', 'Vendors', 'Products'],
            datasets: [{
                label: 'Growth by Category',
                data: [1245, 283, 856],
                backgroundColor: [
                    '#2196F3',
                    '#4CAF50',
                    '#FFC107'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Platform Growth'
                }
            }
        }
    });
}

// Utility Functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function exportUserList() {
    // Implement CSV export functionality
    console.log('Exporting user list...');
}

function openUserFilters() {
    // Implement filter modal
    console.log('Opening user filters...');
}

function bulkApprove() {
    // Implement bulk approval functionality
    console.log('Bulk approving products...');
}

function refreshProducts() {
    // Refresh product list
    loadProductTable();
}

function changeTimeframe() {
    // Implement timeframe change functionality
    console.log('Changing timeframe...');
}

function downloadReport() {
    // Implement report download functionality
    console.log('Downloading report...');
}

function toggleUserStatus(userId) {
    // Implement user status toggle functionality
    console.log('Toggling user status:', userId);
}

function approveProduct(productId) {
    // Implement product approval functionality
    console.log('Approving product:', productId);
    closeModal('productDetailsModal');
}

function rejectProduct(productId) {
    // Implement product rejection functionality
    console.log('Rejecting product:', productId);
    closeModal('productDetailsModal');
}

function saveUserChanges(userId) {
    // Implement save user changes functionality
    console.log('Saving user changes:', userId);
    closeModal('userDetailsModal');
}

// Logout Functions
function confirmLogout() {
    const logoutModal = document.getElementById('logoutModal');
    if (logoutModal) {
        logoutModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        console.error('Logout modal not found');
    }
}

function closeLogoutModal() {
    const logoutModal = document.getElementById('logoutModal');
    if (logoutModal) {
        logoutModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function logout() {
    // Show loading notification
    showNotification('Logging out...', 'info');
    
    // Clear any session data
    sessionStorage.clear();
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('vendorAuth');
    
    // Add a small delay for the notification to be visible
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    const colors = {
        success: '#4CAF50',
        error: '#f44336',
        info: '#2196F3',
        warning: '#f59e0b'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        z-index: 1001;
        max-width: 400px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

// Add CSS animations for notifications
if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Export functions for global access
window.confirmLogout = confirmLogout;
window.closeLogoutModal = closeLogoutModal;
window.logout = logout;

// Close modals when clicking outside (on the modal backdrop)
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        const logoutModal = document.getElementById('logoutModal');
        if (logoutModal && logoutModal.classList.contains('active')) {
            closeLogoutModal();
        }
    }
});

// Close modals with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const logoutModal = document.getElementById('logoutModal');
        if (logoutModal && logoutModal.classList.contains('active')) {
            closeLogoutModal();
        }
    }
});

// Additional admin-specific functionality can be added here
