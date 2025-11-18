// Vendor Dashboard JavaScript

// Get the current session and vendor data
async function getCurrentVendor() {
    try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
            console.error('Session error:', sessionError);
            throw sessionError;
        }

        if (!session) {
            console.log('No session found, redirecting to login');
            window.location.href = 'vendor-login.html';
            return;
        }

        console.log('Session found:', session);

        // Get vendor details from vendors table
        const { data: vendorData, error: vendorError } = await supabase
            .from('vendors')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

        if (vendorError) {
            console.error('Vendor data error:', vendorError);
            throw vendorError;
        }

        if (!vendorData) {
            console.error('No vendor data found');
            throw new Error('No vendor data found for this user');
        }

        console.log('Vendor data loaded:', vendorData);
        return { session, vendorData };
    } catch (error) {
        console.error('Error getting vendor data:', error);
        alert('Error loading vendor data. Please try logging in again.');
        window.location.href = 'vendor-login.html';
        return null;
    }
}

// Initialize dashboard when DOM is ready
async function initializeDashboard() {
    try {
        console.log('Initializing vendor dashboard...');
        const vendor = await getCurrentVendor();
        
        if (!vendor) {
            return;
        }

        // Update vendor information in the dashboard
        updateVendorInfo(vendor.vendorData);
        await updateDashboardStats(vendor.vendorData);
        
        setupTabs();
        setupModals();
        setupFormHandling(vendor.vendorData);
        setupFileUpload();
        ensureInitialTabVisible();
    } catch (error) {
        console.error('Error in initialization:', error);
    }
}

// Update vendor information in the dashboard
function updateVendorInfo(vendorData) {
    // Update header information
    document.querySelector('.dashboard-title').textContent = vendorData.business_name || 'Vendor Portal';
    document.querySelector('.dashboard-subtitle').textContent = `Welcome back to your dashboard`;
    
    // Update vendor name and badge
    const vendorOwnerName = document.getElementById('vendorOwnerName');
    if (vendorOwnerName) {
        vendorOwnerName.textContent = vendorData.owner_name;
    }
    
    // Update vendor badge if status is available
    const vendorLabel = document.querySelector('.vendor-label');
    if (vendorLabel) {
        vendorLabel.textContent = vendorData.status === 'approved' ? 'Verified Vendor' : 'Pending Verification';
    }
}

// Update dashboard statistics
async function updateDashboardStats(vendorData) {
    try {
        // Get products count
        const { count: productsCount, error: productsError } = await supabase
            .from('products')
            .select('*', { count: 'exact' })
            .eq('vendor_id', vendorData.id);

        if (!productsError) {
            const productsElement = document.querySelector('[data-stat="products"]');
            if (productsElement) {
                productsElement.textContent = productsCount || 0;
            }
        }

        // Get active orders
        const { count: ordersCount, error: ordersError } = await supabase
            .from('orders')
            .select('*', { count: 'exact' })
            .eq('vendor_id', vendorData.id)
            .eq('status', 'active');

        if (!ordersError) {
            const ordersElement = document.querySelector('[data-stat="orders"]');
            if (ordersElement) {
                ordersElement.textContent = ordersCount || 0;
            }
        }

        // Calculate monthly sales
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { data: salesData, error: salesError } = await supabase
            .from('orders')
            .select('total_amount')
            .eq('vendor_id', vendorData.id)
            .eq('status', 'completed')
            .gte('created_at', startOfMonth.toISOString());

        if (!salesError) {
            const totalSales = salesData ? salesData.reduce((sum, order) => sum + (order.total_amount || 0), 0) : 0;
            const salesElement = document.querySelector('[data-stat="sales"]');
            if (salesElement) {
                salesElement.textContent = `₱${totalSales.toLocaleString()}`;
            }
        }

        // Update low stock items count
        const { data: lowStockData, error: lowStockError } = await supabase
            .from('products')
            .select('*', { count: 'exact' })
            .eq('vendor_id', vendorData.id)
            .lt('stock_quantity', 10); // Assuming low stock is less than 10

        if (!lowStockError && lowStockData) {
            const lowStockElement = document.querySelector('[data-stat="low-stock"]');
            if (lowStockElement) {
                lowStockElement.textContent = lowStockData.length;
            }
        }

    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// Logout functionality
async function logout() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.href = 'vendor-login.html';
    } catch (error) {
        console.error('Error logging out:', error);
        alert('Error logging out. Please try again.');
    }
}

// Modal handling functions
function openAddProductModal() {
    document.getElementById('addProductModal').classList.add('active');
}

function closeAddProductModal() {
    document.getElementById('addProductModal').classList.remove('active');
}

function confirmLogout() {
    document.getElementById('logoutModal').classList.add('active');
}

function closeLogoutModal() {
    document.getElementById('logoutModal').classList.remove('active');
}

// Setup functions
function setupTabs() {
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all triggers and panels
            document.querySelectorAll('.tab-trigger').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });
            
            // Add active class to clicked trigger and corresponding panel
            this.classList.add('active');
            const activePanel = document.getElementById(tabId);
            if (activePanel) {
                activePanel.classList.add('active');
                activePanel.style.display = 'block';
            }
        });
    });
}

function setupModals() {
    // Close modals when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
}

async function handleProductSubmission(e, vendorData) {
    e.preventDefault();
    try {
        const formData = new FormData(e.target);
        const imageFile = formData.get('productImage');
        let imageUrl = '';

        // Upload image if one was selected
        if (imageFile.size > 0) {
            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `product-images/${vendorData.id}/${fileName}`;

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, imageFile);

            if (uploadError) {
                throw uploadError;
            }

            // Get the public URL for the uploaded image
            const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(filePath);

            imageUrl = publicUrl;
        }

        // Insert product into database
        const { data: productData, error: productError } = await supabase
            .from('products')
            .insert([
                {
                    vendor_id: vendorData.id,
                    name: formData.get('productName'),
                    description: formData.get('productDescription'),
                    price: parseFloat(formData.get('productPrice')),
                    stock_quantity: parseInt(formData.get('productStock')),
                    category: formData.get('productCategory'),
                    image_url: imageUrl,
                    status: 'active'
                }
            ]);

        if (productError) {
            throw productError;
        }

        alert('Product added successfully!');
        closeAddProductModal();
        e.target.reset();
        
        // Refresh the products display
        updateDashboardStats(vendorData);

    } catch (error) {
        console.error('Error adding product:', error);
        alert('Error adding product: ' + error.message);
    }
}

function setupFormHandling(vendorData) {
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', (e) => handleProductSubmission(e, vendorData));
    }
}

function setupFileUpload() {
    const fileInput = document.getElementById('productImage');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            const uploadText = document.getElementById('uploadText');
            const removeBtn = document.getElementById('removeImageBtn');
            
            if (file) {
                // Validate file type
                if (!file.type.startsWith('image/')) {
                    alert('Please upload an image file');
                    fileInput.value = '';
                    return;
                }

                // Validate file size (max 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert('Please upload an image smaller than 5MB');
                    fileInput.value = '';
                    return;
                }

                uploadText.textContent = file.name;
                removeBtn.style.display = 'block';

                // Preview image if container exists
                const previewContainer = document.getElementById('imagePreview');
                if (previewContainer) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        previewContainer.style.backgroundImage = `url(${e.target.result})`;
                        previewContainer.style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            } else {
                uploadText.textContent = 'Upload image';
                removeBtn.style.display = 'none';
                
                // Clear preview if exists
                const previewContainer = document.getElementById('imagePreview');
                if (previewContainer) {
                    previewContainer.style.backgroundImage = '';
                    previewContainer.style.display = 'none';
                }
            }
        });
    }

    // Setup remove button functionality
    const removeBtn = document.getElementById('removeImageBtn');
    if (removeBtn) {
        removeBtn.addEventListener('click', function() {
            const fileInput = document.getElementById('productImage');
            const uploadText = document.getElementById('uploadText');
            const previewContainer = document.getElementById('imagePreview');
            
            fileInput.value = '';
            uploadText.textContent = 'Upload image';
            this.style.display = 'none';
            
            if (previewContainer) {
                previewContainer.style.backgroundImage = '';
                previewContainer.style.display = 'none';
            }
        });
    }
}

function ensureInitialTabVisible() {
    const firstTab = document.querySelector('.tab-trigger');
    if (firstTab) {
        firstTab.click();
    }
}

// Ensure the initial active tab is visible on page load
function ensureInitialTabVisible() {
    const activeTrigger = document.querySelector('.tab-trigger.active');
    if (activeTrigger) {
        const activeTabId = activeTrigger.getAttribute('data-tab');
        const activePanel = document.querySelector(`#${activeTabId}.tab-panel`);
        if (activePanel) {
            activePanel.style.display = 'block';
            activePanel.classList.add('active');
            // Force a reflow to ensure CSS transitions work
            void activePanel.offsetWidth;
        }
    }
}

// Tab functionality
function setupTabs() {
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    const tabPanels = document.querySelectorAll('.tab-panel');
    
    if (tabTriggers.length === 0) {
        console.warn('No tab triggers found');
        return;
    }
    
    // Ensure initial active tab is visible
    ensureInitialTabVisible();
    
    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const targetTab = this.getAttribute('data-tab');
            
            if (!targetTab) {
                console.error('Tab trigger missing data-tab attribute');
                return;
            }
            
            // First remove active class from all triggers and panels
            tabTriggers.forEach(t => t.classList.remove('active'));
            tabPanels.forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });
            
            // Add active class to clicked trigger
            this.classList.add('active');
            
            // Find and activate the target panel
            const targetPanel = document.querySelector(`#${targetTab}.tab-panel`);
            if (targetPanel) {
                targetPanel.style.display = 'block';
                // Trigger reflow to ensure CSS transitions work
                void targetPanel.offsetWidth;
                targetPanel.classList.add('active');
            } else {
                console.error(`Tab panel #${targetTab} not found`);
            }
        });
    });
}

// Modal functionality
function setupModals() {
    // Close modals when clicking outside (on the modal backdrop)
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
            closeAllModals();
        }
    });
    
    // Prevent modal content clicks from closing the modal
    const modalContents = document.querySelectorAll('.modal-content');
    modalContents.forEach(content => {
        content.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    });
}

function openAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        console.error('Add product modal not found');
    }
}
// Export immediately
window.openAddProductModal = openAddProductModal;

function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        resetAddProductForm();
    }
}
// Export immediately
window.closeAddProductModal = closeAddProductModal;

function confirmLogout() {
    const logoutModal = document.getElementById('logoutModal');
    if (logoutModal) {
        logoutModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        console.error('Logout modal not found');
    }
}
// Export immediately
window.confirmLogout = confirmLogout;

function closeLogoutModal() {
    const logoutModal = document.getElementById('logoutModal');
    if (logoutModal) {
        logoutModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}
// Export immediately
window.closeLogoutModal = closeLogoutModal;

function logout() {
    // Show loading notification
    showNotification('Logging out...', 'info');
    
    // Clear any session data
    sessionStorage.clear();
    localStorage.removeItem('vendorAuth');
    
    // Add a small delay for the notification to be visible
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}
// Export immediately
window.logout = logout;

function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// Form handling
function setupFormHandling() {
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }
}

function handleAddProduct(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Validate form
    if (!validateProductForm(data)) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Show loading state
    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <div class="animate-spin" style="width: 1rem; height: 1rem; border: 2px solid transparent; border-top: 2px solid currentColor; border-radius: 50%;"></div>
            Adding Product...
        </div>
    `;
    
    // Simulate API call
    setTimeout(() => {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
        
        showNotification('Product added successfully!', 'success');
        closeAddProductModal();
        
        // Update stats (in a real app, this would come from the server)
        updateStats();
    }, 2000);
}

function validateProductForm(data) {
    const requiredFields = ['productName', 'productCategory', 'productPrice', 'productStock', 'productDescription'];
    
    for (const field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            return false;
        }
    }
    
    // Validate price and stock are positive numbers
    if (parseFloat(data.productPrice) <= 0 || parseInt(data.productStock) < 0) {
        return false;
    }
    
    return true;
}

function resetAddProductForm() {
    const form = document.getElementById('addProductForm');
    if (form) {
        form.reset();
    }
    
    // Reset file upload display
    const uploadText = document.getElementById('uploadText');
    const removeBtn = document.getElementById('removeImageBtn');
    
    if (uploadText) uploadText.textContent = 'Upload image';
    if (removeBtn) removeBtn.style.display = 'none';
}

// File upload handling
function setupFileUpload() {
    const fileInput = document.getElementById('productImage');
    const uploadText = document.getElementById('uploadText');
    const removeBtn = document.getElementById('removeImageBtn');
    
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                uploadText.textContent = file.name;
                removeBtn.style.display = 'block';
            }
        });
    }
}

function removeImage() {
    const fileInput = document.getElementById('productImage');
    const uploadText = document.getElementById('uploadText');
    const removeBtn = document.getElementById('removeImageBtn');
    
    if (fileInput) fileInput.value = '';
    if (uploadText) uploadText.textContent = 'Upload image';
    if (removeBtn) removeBtn.style.display = 'none';
}
// Export immediately
window.removeImage = removeImage;

// Settings functionality
function openSettings() {
    showNotification('Settings feature coming soon!', 'info');
}
// Export immediately
window.openSettings = openSettings;

// Stats update (simulation)
function updateStats() {
    const totalProductsElement = document.querySelector('.stat-card:nth-child(1) .stat-value');
    const activeOrdersElement = document.querySelector('.stat-card:nth-child(2) .stat-value');
    const lowStockElement = document.querySelector('.stat-card:nth-child(3) .stat-value');
    const monthlySalesElement = document.querySelector('.stat-card:nth-child(4) .stat-value');
    
    if (totalProductsElement) {
        const currentValue = parseInt(totalProductsElement.textContent);
        totalProductsElement.textContent = (currentValue + 1).toString();
    }
    // Update other stats if needed
}

// Helper function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2
    }).format(amount);
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    const colors = {
        success: 'var(--vendor)',
        error: 'var(--destructive)',
        info: 'var(--primary)',
        warning: '#f59e0b'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius);
        z-index: 1001;
        max-width: 400px;
        box-shadow: var(--shadow-lg);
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
const style = document.createElement('style');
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

// Functions are already exported immediately after definition above
// This ensures they're available even if there are errors later in the script
