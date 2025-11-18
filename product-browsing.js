// Product Browsing Page JavaScript
// This file handles all the interactive functionality for the product browsing page

// Sample product data - In a real application, this would come from an API
const sampleProducts = [
    {
        id: 1,
        title: "Fresh Organic Tomatoes",
        description: "Locally grown organic tomatoes, perfect for salads and cooking. Harvested daily from our family farm.",
        price: 4.99,
        originalPrice: 6.99,
        image: "assets/product-1.jpg",
        rating: 4.8,
        reviews: 124,
        vendor: "Green Valley Farm",
        category: "food",
        badge: "sale",
        inStock: true,
        tags: ["organic", "fresh", "local"]
    },
    {
        id: 2,
        title: "Artisan Handmade Pottery Bowl",
        description: "Beautiful ceramic bowl handcrafted by local artisans. Perfect for serving or decoration.",
        price: 24.99,
        image: "assets/product-2.jpg",
        rating: 4.9,
        reviews: 89,
        vendor: "Clay Creations",
        category: "arts",
        badge: "new",
        inStock: true,
        tags: ["handmade", "ceramic", "artisan"]
    },
    {
        id: 3,
        title: "Handwoven Bamboo Basket",
        description: "Traditional bamboo basket perfect for storage and decoration. Made using age-old techniques.",
        price: 18.50,
        image: "assets/product-1.jpg",
        rating: 4.7,
        reviews: 67,
        vendor: "Bamboo Crafts",
        category: "home",
        badge: null,
        inStock: true,
        tags: ["bamboo", "handwoven", "traditional"]
    },
    {
        id: 4,
        title: "Pure Raw Honey",
        description: "Pure raw honey from local beekeepers. Unprocessed and full of natural goodness.",
        price: 12.99,
        image: "assets/product-2.jpg",
        rating: 4.9,
        reviews: 156,
        vendor: "Sweet Bee Farm",
        category: "food",
        badge: null,
        inStock: true,
        tags: ["raw", "honey", "natural"]
    },
    {
        id: 5,
        title: "Natural Soap Set",
        description: "Set of 3 natural soap bars with essential oils. Gentle on skin and environmentally friendly.",
        price: 15.99,
        image: "assets/product-1.jpg",
        rating: 4.6,
        reviews: 78,
        vendor: "Natural Essentials",
        category: "health",
        badge: null,
        inStock: true,
        tags: ["natural", "soap", "essential oils"]
    },
    {
        id: 6,
        title: "Premium Coffee Beans",
        description: "Premium roasted coffee beans from local roasters. Rich flavor and aroma.",
        price: 22.99,
        image: "assets/product-2.jpg",
        rating: 4.8,
        reviews: 203,
        vendor: "Mountain Coffee Co.",
        category: "food",
        badge: "sale",
        inStock: true,
        tags: ["coffee", "premium", "roasted"]
    },
    {
        id: 7,
        title: "Handmade Jewelry Set",
        description: "Elegant jewelry set featuring locally sourced stones and metals.",
        price: 45.99,
        image: "assets/product-1.jpg",
        rating: 4.7,
        reviews: 92,
        vendor: "Artisan Jewelry",
        category: "fashion",
        badge: "new",
        inStock: true,
        tags: ["jewelry", "handmade", "elegant"]
    },
    {
        id: 8,
        title: "Wireless Bluetooth Headphones",
        description: "High-quality wireless headphones with noise cancellation and long battery life.",
        price: 89.99,
        image: "assets/product-2.jpg",
        rating: 4.5,
        reviews: 145,
        vendor: "Tech Solutions",
        category: "electronics",
        badge: null,
        inStock: false,
        tags: ["wireless", "bluetooth", "headphones"]
    }
];

// Global variables
let currentProducts = [...sampleProducts];
let filteredProducts = [...sampleProducts];
let currentPage = 1;
let productsPerPage = 8;
let currentView = 'grid';
let currentSort = 'relevance';
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let mobileMenuOpen = false;
let isCartOpen = false;

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeProductBrowsing();
});

/**
 * Initialize all functionality for the product browsing page
 */
function initializeProductBrowsing() {
    console.log('Initializing product browsing page...');
    
    // Load initial products
    loadProducts();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update cart badge
    updateCartBadge();
    
    // Update filter counts
    updateFilterCounts();
    
    console.log('Product browsing page initialized successfully');
}

/**
 * Load products into the grid with current filters and pagination
 */
function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    // Show loading state
    showLoadingState();

    // Simulate API delay for better UX
    setTimeout(() => {
        const startIndex = (currentPage - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;
        const productsToShow = filteredProducts.slice(startIndex, endIndex);

        if (productsToShow.length === 0) {
            showEmptyState();
        } else {
            renderProducts(productsToShow);
        }

        updateResultsInfo();
        updatePagination();
    }, 300);
}

/**
 * Show loading skeleton while products are being loaded
 */
function showLoadingState() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';

    for (let i = 0; i < productsPerPage; i++) {
        const skeletonCard = document.createElement('div');
        skeletonCard.className = 'product-card loading-skeleton skeleton-card';
        skeletonCard.innerHTML = `
            <div class="loading-skeleton skeleton-image"></div>
            <div class="product-content">
                <div class="loading-skeleton skeleton-text"></div>
                <div class="loading-skeleton skeleton-text short"></div>
                <div class="loading-skeleton skeleton-text"></div>
            </div>
        `;
        productsGrid.appendChild(skeletonCard);
    }
}

/**
 * Render products in the grid
 * @param {Array} products - Array of product objects to render
 */
function renderProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

/**
 * Create a product card element
 * @param {Object} product - Product object
 * @returns {HTMLElement} Product card element
 */
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = `product-card ${currentView === 'list' ? 'list-view' : ''}`;
    card.onclick = () => viewProduct(product.id);

    const badgeHtml = product.badge ? `<div class="product-badge ${product.badge}">${product.badge.toUpperCase()}</div>` : '';
    const originalPriceHtml = product.originalPrice ? `<span class="product-price old">$${product.originalPrice.toFixed(2)}</span>` : '';
    const stockStatus = product.inStock ? '' : 'disabled';
    const stockText = product.inStock ? 'Add to Cart' : 'Out of Stock';

    card.innerHTML = `
        <div class="product-image-container">
            <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
            ${badgeHtml}
        </div>
        <div class="product-content">
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-footer">
                <div class="product-price">
                    ${originalPriceHtml}
                    <span>$${product.price.toFixed(2)}</span>
                </div>
                <div class="product-rating">
                    <span>★</span>
                    <span>${product.rating}</span>
                    <span>(${product.reviews})</span>
                </div>
            </div>
            <div class="product-vendor">by ${product.vendor}</div>
            <button class="add-to-cart-btn ${stockStatus}" 
                    onclick="event.stopPropagation(); addToCart(${product.id})" 
                    ${!product.inStock ? 'disabled' : ''}>
                <svg class="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="m1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                ${stockText}
            </button>
        </div>
    `;

    return card;
}

/**
 * Show empty state when no products match filters
 */
function showEmptyState() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = `
        <div class="empty-state">
            <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
            </svg>
            <h3>No products found</h3>
            <p>Try adjusting your filters or search terms to find what you're looking for.</p>
            <button class="btn btn-primary" onclick="clearAllFilters()">Clear Filters</button>
        </div>
    `;
}

/**
 * Update the results information display
 */
function updateResultsInfo() {
    const resultsCount = document.getElementById('resultsCount');
    const resultsSubtitle = document.getElementById('resultsSubtitle');

    if (resultsCount && resultsSubtitle) {
        const totalProducts = filteredProducts.length;
        const startIndex = (currentPage - 1) * productsPerPage + 1;
        const endIndex = Math.min(currentPage * productsPerPage, totalProducts);

        if (totalProducts === 0) {
            resultsCount.textContent = 'No products found';
            resultsSubtitle.textContent = 'Try adjusting your filters';
        } else {
            resultsCount.textContent = `${totalProducts} product${totalProducts !== 1 ? 's' : ''} found`;
            resultsSubtitle.textContent = `Showing ${startIndex}-${endIndex} of ${totalProducts} products`;
        }
    }
}

/**
 * Update pagination controls
 */
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let paginationHtml = '';

    // Previous button
    paginationHtml += `
        <button class="pagination-button" ${currentPage === 1 ? 'disabled' : ''} 
                onclick="changePage(${currentPage - 1})">
            Previous
        </button>
    `;

    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
        paginationHtml += `<button class="pagination-button" onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHtml += `<span class="pagination-info">...</span>`;
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHtml += `
            <button class="pagination-button ${i === currentPage ? 'active' : ''}" 
                    onclick="changePage(${i})">
                ${i}
            </button>
        `;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHtml += `<span class="pagination-info">...</span>`;
        }
        paginationHtml += `<button class="pagination-button" onclick="changePage(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    paginationHtml += `
        <button class="pagination-button" ${currentPage === totalPages ? 'disabled' : ''} 
                onclick="changePage(${currentPage + 1})">
            Next
        </button>
    `;

    pagination.innerHTML = paginationHtml;
}

/**
 * Change the current page
 * @param {number} page - Page number to navigate to
 */
function changePage(page) {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    loadProducts();
    
    // Scroll to top of products
    document.getElementById('productsGrid').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
}

/**
 * Set the view mode (grid or list)
 * @param {string} view - View mode ('grid' or 'list')
 */
function setView(view) {
    currentView = view;
    
    // Update view buttons
    document.querySelectorAll('.view-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    
    // Update products grid class
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.className = `products-grid ${view === 'list' ? 'list-view' : ''}`;
    
    // Reload products with new view
    loadProducts();
}

/**
 * Sort products based on selected criteria
 * @param {string} sortBy - Sort criteria
 */
function sortProducts(sortBy) {
    currentSort = sortBy;
    
    switch (sortBy) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
            filteredProducts.sort((a, b) => b.id - a.id);
            break;
        case 'name':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'relevance':
        default:
            // Keep original order or implement relevance scoring
            filteredProducts = [...currentProducts];
            break;
    }
    
    currentPage = 1;
    loadProducts();
}

/**
 * Apply filters to products
 */
function applyFilters() {
    const selectedCategories = getSelectedFilters('category');
    const selectedRatings = getSelectedFilters('rating');
    const minPrice = parseFloat(document.getElementById('minPrice')?.value) || 0;
    const maxPrice = parseFloat(document.getElementById('maxPrice')?.value) || Infinity;
    const searchTerm = document.getElementById('mainSearch')?.value.toLowerCase() || '';

    filteredProducts = currentProducts.filter(product => {
        // Category filter
        if (selectedCategories.length > 0 && !selectedCategories.includes('all')) {
            if (!selectedCategories.includes(product.category)) {
                return false;
            }
        }

        // Rating filter
        if (selectedRatings.length > 0) {
            const minRating = Math.min(...selectedRatings.map(r => parseInt(r)));
            if (product.rating < minRating) {
                return false;
            }
        }

        // Price filter
        if (product.price < minPrice || product.price > maxPrice) {
            return false;
        }

        // Search filter
        if (searchTerm) {
            const searchableText = `${product.title} ${product.description} ${product.vendor} ${product.tags.join(' ')}`.toLowerCase();
            if (!searchableText.includes(searchTerm)) {
                return false;
            }
        }

        return true;
    });

    currentPage = 1;
    loadProducts();
}

/**
 * Get selected filter values
 * @param {string} filterType - Type of filter ('category', 'rating', etc.)
 * @returns {Array} Array of selected values
 */
function getSelectedFilters(filterType) {
    const checkboxes = document.querySelectorAll(`input[data-filter="${filterType}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value);
}

/**
 * Update filter counts based on current products
 */
function updateFilterCounts() {
    const categories = ['all', 'food', 'arts', 'fashion', 'health', 'electronics', 'home'];
    
    categories.forEach(category => {
        const countElement = document.getElementById(`${category}Count`);
        if (countElement) {
            let count;
            if (category === 'all') {
                count = currentProducts.length;
            } else {
                count = currentProducts.filter(p => p.category === category).length;
            }
            countElement.textContent = count;
        }
    });
}

/**
 * Clear all filters and reset to show all products
 */
function clearAllFilters() {
    // Clear checkboxes
    document.querySelectorAll('.filter-checkbox').forEach(cb => {
        cb.checked = false;
    });

    // Clear price inputs
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    if (minPriceInput) minPriceInput.value = '';
    if (maxPriceInput) maxPriceInput.value = '';

    // Clear search
    const searchInput = document.getElementById('mainSearch');
    if (searchInput) searchInput.value = '';

    // Reset sort
    const sortDropdown = document.getElementById('sortDropdown');
    if (sortDropdown) sortDropdown.value = 'relevance';

    // Reset filters
    filteredProducts = [...currentProducts];
    currentPage = 1;
    loadProducts();
}

/**
 * Toggle sidebar visibility on mobile
 */
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('mobile-hidden');
    }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Filter checkboxes
    document.querySelectorAll('.filter-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    // Price inputs
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    if (minPriceInput) {
        minPriceInput.addEventListener('input', debounce(applyFilters, 300));
    }
    if (maxPriceInput) {
        maxPriceInput.addEventListener('input', debounce(applyFilters, 300));
    }

    // Search input
    const searchInput = document.getElementById('mainSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(applyFilters, 300));
    }
    // Mobile search input mirrors main search
    const mobileSearchInput = document.getElementById('mobileSearch');
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('input', debounce((e) => {
            if (searchInput) searchInput.value = e.target.value;
            applyFilters();
        }, 300));
    }

    // Sort dropdown
    const sortDropdown = document.getElementById('sortDropdown');
    if (sortDropdown) {
        sortDropdown.addEventListener('change', (e) => {
            sortProducts(e.target.value);
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const toggleButton = document.querySelector('.mobile-sidebar-toggle');
        
        if (window.innerWidth <= 1024 && 
            sidebar && 
            !sidebar.contains(e.target) && 
            !toggleButton.contains(e.target)) {
            sidebar.classList.add('mobile-hidden');
        }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) {
                sidebar.classList.remove('mobile-hidden');
            }
        }

        // Auto-close mobile menu on desktop
        if (window.innerWidth >= 768 && mobileMenuOpen) {
            closeMobileMenu();
        }
    });

    // Mobile menu toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', (event) => {
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileMenuToggleBtn = document.querySelector('.mobile-menu-toggle');
        if (!mobileMenu) return;

        if (mobileMenuOpen && 
            !mobileMenu.contains(event.target) && 
            !mobileMenuToggleBtn.contains(event.target)) {
            closeMobileMenu();
        }
    });
}

/**
 * Add product to cart
 * @param {number} productId - ID of the product to add
 */
function addToCart(productId) {
    const product = currentProducts.find(p => p.id === productId);
    if (!product || !product.inStock) return;

    // Check if product already exists in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart UI
    updateCartBadge();
    renderCartItems();
    updateCartTotal();
    
    // Show cart dropdown briefly
    const cartDropdown = document.getElementById('cartDropdown');
    if (cartDropdown) {
        cartDropdown.classList.add('show');
        setTimeout(() => {
            if (!isCartOpen) {
                cartDropdown.classList.remove('show');
            }
        }, 2000);
    }
    
    // Show notification
    showNotification(`${product.title} added to cart!`);
}

/**
 * Update cart badge with current cart count
 */
function updateCartBadge() {
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;
    }
}

/**
 * Show notification message
 * @param {string} message - Message to display
 */
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        font-size: 0.875rem;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * View product details (placeholder function)
 * @param {number} productId - ID of the product to view
 */
function viewProduct(productId) {
    const product = currentProducts.find(p => p.id === productId);
    if (product) {
        // In a real application, this would navigate to a product detail page
        alert(`Viewing product: ${product.title}\nPrice: $${product.price.toFixed(2)}\nRating: ${product.rating}/5\nVendor: ${product.vendor}`);
    }
}

/**
 * Toggle cart dropdown visibility
 */
function toggleCart() {
    const cartDropdown = document.getElementById('cartDropdown');
    if (!cartDropdown) return;

    isCartOpen = !isCartOpen;
    
    if (isCartOpen) {
        cartDropdown.classList.add('show');
        document.addEventListener('click', handleClickOutside);
        renderCartItems();
        updateCartTotal();
    } else {
        cartDropdown.classList.remove('show');
        document.removeEventListener('click', handleClickOutside);
    }
}

/**
 * Toggle mobile menu
 */
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const toggleButton = document.querySelector('.mobile-menu-toggle');
    if (!mobileMenu) return;

    mobileMenuOpen = !mobileMenuOpen;

    if (mobileMenuOpen) {
        mobileMenu.classList.add('open');
        if (toggleButton) toggleButton.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    } else {
        mobileMenu.classList.remove('open');
        if (toggleButton) toggleButton.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }
}

/**
 * Close mobile menu
 */
function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const toggleButton = document.querySelector('.mobile-menu-toggle');
    if (!mobileMenu) return;

    mobileMenuOpen = false;
    mobileMenu.classList.remove('open');
    if (toggleButton) toggleButton.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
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

/**
 * Handle clicking outside cart dropdown
 */
function handleClickOutside(event) {
    const cartContainer = document.querySelector('.cart-container');
    if (cartContainer && !cartContainer.contains(event.target)) {
        toggleCart();
    }
}

/**
 * Render cart items in the dropdown
 */
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <p>Your cart is empty</p>
                <button class="btn btn-outline" onclick="toggleCart()">Continue Shopping</button>
            </div>
        `;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.title}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.title}</div>
                <div class="cart-item-price">₱${item.price.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button onclick="updateCartItemQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartItemQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">×</button>
        </div>
    `).join('');
}

/**
 * Update cart total in the dropdown
 */
function updateCartTotal() {
    const totalElement = document.getElementById('cartTotal');
    if (!totalElement) return;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalElement.textContent = `₱${total.toFixed(2)}`;
}

/**
 * Update cart item quantity
 */
function updateCartItemQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }

    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCartItems();
        updateCartTotal();
        updateCartBadge();
    }
}

/**
 * Remove item from cart
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartItems();
    updateCartTotal();
    updateCartBadge();
}

/**
 * View cart page
 */
function viewCart() {
    window.location.href = 'cart.html';
}

/**
 * Go to checkout
 */
function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    window.location.href = 'checkout.html';
}

// Export functions for global access
window.setView = setView;
window.changePage = changePage;
window.addToCart = addToCart;
window.clearAllFilters = clearAllFilters;
window.toggleSidebar = toggleSidebar;
window.viewProduct = viewProduct;
window.toggleCart = toggleCart;
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;
window.removeFromCart = removeFromCart;
window.updateCartItemQuantity = updateCartItemQuantity;
window.viewCart = viewCart;
window.checkout = checkout;
