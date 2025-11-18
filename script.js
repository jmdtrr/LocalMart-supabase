// LocalMart - Vanilla JavaScript Implementation

// Sample data for products and vendors
const sampleProducts = [
    {
        id: 1,
        title: "Fresh Organic Tomatoes",
        description: "Locally grown organic tomatoes, perfect for salads and cooking",
        price: "$4.99",
        image: "assets/product-1.jpg",
        rating: 4.8,
        vendor: "Green Valley Farm"
    },
    {
        id: 2,
        title: "Artisan Handmade Pottery",
        description: "Beautiful ceramic bowls and plates made by local artisans",
        price: "$24.99",
        image: "assets/product-2.jpg",
        rating: 4.9,
        vendor: "Clay Creations"
    },
    {
        id: 3,
        title: "Handwoven Bamboo Basket",
        description: "Traditional bamboo basket perfect for storage and decoration",
        price: "$18.50",
        image: "assets/product-1.jpg",
        rating: 4.7,
        vendor: "Bamboo Crafts"
    },
    {
        id: 4,
        title: "Organic Honey",
        description: "Pure raw honey from local beekeepers",
        price: "$12.99",
        image: "assets/product-2.jpg",
        rating: 4.9,
        vendor: "Sweet Bee Farm"
    },
    {
        id: 5,
        title: "Handmade Soap Set",
        description: "Natural soap bars with essential oils",
        price: "$15.99",
        image: "assets/product-1.jpg",
        rating: 4.6,
        vendor: "Natural Essentials"
    },
    {
        id: 6,
        title: "Local Coffee Beans",
        description: "Premium roasted coffee beans from local roasters",
        price: "$22.99",
        image: "assets/product-2.jpg",
        rating: 4.8,
        vendor: "Mountain Coffee Co."
    }
];

const sampleVendors = [
    {
        id: 1,
        name: "Green Valley Farm",
        category: "Food & Agriculture",
        coverImage: "assets/vendor-cover-1.jpg",
        avatar: "assets/vendor-1.jpg",
        products: 45,
        rating: 4.8,
        reviews: 234,
        description: "Fresh organic produce from our family farm"
    },
    {
        id: 2,
        name: "Clay Creations",
        category: "Arts & Crafts",
        coverImage: "assets/vendor-cover-1.jpg",
        avatar: "assets/vendor-1.jpg",
        products: 28,
        rating: 4.9,
        reviews: 156,
        description: "Handmade pottery and ceramic art"
    },
    {
        id: 3,
        name: "Bamboo Crafts",
        category: "Home & Garden",
        coverImage: "assets/vendor-cover-1.jpg",
        avatar: "assets/vendor-1.jpg",
        products: 32,
        rating: 4.7,
        reviews: 89,
        description: "Traditional bamboo products and furniture"
    },
    {
        id: 4,
        name: "Sweet Bee Farm",
        category: "Food & Agriculture",
        coverImage: "assets/vendor-cover-1.jpg",
        avatar: "assets/vendor-1.jpg",
        products: 18,
        rating: 4.9,
        reviews: 67,
        description: "Pure honey and bee products"
    }
];

// DOM Elements
let mobileMenuOpen = false;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadProducts();
    loadVendors();
    setupEventListeners();
    setupSmoothScrolling();
}

// Load products into the grid
function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    productsGrid.innerHTML = sampleProducts.map(product => `
        <div class="product-card" onclick="viewProduct(${product.id})">
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-content">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">${product.price}</span>
                    <div class="product-rating">
                        <span>★</span>
                        <span>${product.rating}</span>
                        <span>(${product.vendor})</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Load vendors into the grid
function loadVendors() {
    const vendorsGrid = document.getElementById('vendorsGrid');
    if (!vendorsGrid) return;

    vendorsGrid.innerHTML = sampleVendors.map(vendor => `
        <div class="vendor-card" onclick="viewVendor(${vendor.id})">
            <img src="${vendor.coverImage}" alt="${vendor.name}" class="vendor-cover">
            <div class="vendor-content">
                <div class="vendor-header">
                    <img src="${vendor.avatar}" alt="${vendor.name}" class="vendor-avatar">
                    <div class="vendor-info">
                        <h3>${vendor.name}</h3>
                        <p class="vendor-category">${vendor.category}</p>
                    </div>
                </div>
                <div class="vendor-stats">
                    <div class="vendor-stat">
                        <div class="vendor-stat-value">${vendor.products}</div>
                        <div class="vendor-stat-label">Products</div>
                    </div>
                    <div class="vendor-stat">
                        <div class="vendor-stat-value">${vendor.rating}</div>
                        <div class="vendor-stat-label">Rating</div>
                    </div>
                    <div class="vendor-stat">
                        <div class="vendor-stat-value">${vendor.reviews}</div>
                        <div class="vendor-stat-label">Reviews</div>
                    </div>
                </div>
                <div class="vendor-rating">
                    <span>★</span>
                    <span>${vendor.rating}</span>
                    <span>(${vendor.reviews} reviews)</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    }

    // Category cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            filterByCategory(category);
        });
    });

    // Search functionality
    const searchInputs = document.querySelectorAll('.search-input');
    searchInputs.forEach(input => {
        input.addEventListener('input', handleSearch);
    });

    // Newsletter subscription
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubscription);
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        
        if (mobileMenuOpen && 
            !mobileMenu.contains(event.target) && 
            !mobileMenuToggle.contains(event.target)) {
            closeMobileMenu();
        }
    });

    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth >= 768 && mobileMenuOpen) {
            closeMobileMenu();
        }
    });
}

// Mobile menu functions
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

// Smooth scrolling to sections
function setupSmoothScrolling() {
    // This is handled by CSS scroll-behavior: smooth
    // But we can add additional functionality here if needed
}

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Search functionality
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    
    // Filter products
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const title = card.querySelector('.product-title').textContent.toLowerCase();
        const description = card.querySelector('.product-description').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });

    // Filter vendors
    const vendorCards = document.querySelectorAll('.vendor-card');
    vendorCards.forEach(card => {
        const name = card.querySelector('.vendor-info h3').textContent.toLowerCase();
        const category = card.querySelector('.vendor-category').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || category.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Category filtering
function filterByCategory(category) {
    // Add visual feedback
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.classList.remove('active');
    });
    
    const activeCard = document.querySelector(`[data-category="${category}"]`);
    if (activeCard) {
        activeCard.classList.add('active');
    }

    // Filter products based on category
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        // For demo purposes, show/hide products based on category
        // In a real app, you'd filter based on actual product categories
        const shouldShow = Math.random() > 0.3; // Random for demo
        card.style.display = shouldShow ? 'block' : 'none';
    });

    // Scroll to products section
    scrollToSection('featured-products');
}

// Product and vendor view functions
function viewProduct(productId) {
    const product = sampleProducts.find(p => p.id === productId);
    if (product) {
        alert(`Viewing product: ${product.title}\nPrice: ${product.price}\nRating: ${product.rating}/5\nVendor: ${product.vendor}`);
        // In a real app, you'd navigate to a product detail page
    }
}

function viewVendor(vendorId) {
    const vendor = sampleVendors.find(v => v.id === vendorId);
    if (vendor) {
        alert(`Viewing vendor: ${vendor.name}\nCategory: ${vendor.category}\nProducts: ${vendor.products}\nRating: ${vendor.rating}/5\nReviews: ${vendor.reviews}`);
        // In a real app, you'd navigate to a vendor profile page
    }
}

// Newsletter subscription
function handleNewsletterSubscription(event) {
    event.preventDefault();
    
    const emailInput = event.target.querySelector('.newsletter-input');
    const email = emailInput.value;
    
    if (email && isValidEmail(email)) {
        // Simulate API call
        setTimeout(() => {
            alert('Thank you for subscribing to our newsletter!');
            emailInput.value = '';
        }, 500);
    } else {
        alert('Please enter a valid email address.');
    }
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Cart functionality (basic implementation)
let cart = [];

function addToCart(productId) {
    const product = sampleProducts.find(p => p.id === productId);
    if (product) {
        cart.push(product);
        updateCartBadge();
        showNotification(`${product.title} added to cart!`);
    }
}

function updateCartBadge() {
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
}

function showNotification(message) {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary);
        color: white;
        padding: 1rem;
        border-radius: var(--radius);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add CSS animation for notifications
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
    
    .category-card.active {
        border-color: var(--primary);
        background-color: var(--primary);
        color: var(--primary-foreground);
    }
`;
document.head.appendChild(style);

// Lazy loading for images
function setupLazyLoading() {
    const images = document.querySelectorAll('img');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => {
        imageObserver.observe(img);
    });
}

// Initialize lazy loading when DOM is ready
document.addEventListener('DOMContentLoaded', setupLazyLoading);

// Add some interactive animations
function addHoverEffects() {
    // Add hover effects to cards
    const cards = document.querySelectorAll('.product-card, .vendor-card, .category-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Initialize hover effects
document.addEventListener('DOMContentLoaded', addHoverEffects);

// Add loading states
function showLoading(element) {
    element.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; height: 200px;">
            <div class="animate-spin" style="width: 2rem; height: 2rem; border: 2px solid var(--border); border-top: 2px solid var(--primary); border-radius: 50%;"></div>
        </div>
    `;
}

// Error handling
function handleError(error, context) {
    console.error(`Error in ${context}:`, error);
    
    // Show user-friendly error message
    const errorMessage = document.createElement('div');
    errorMessage.textContent = 'Something went wrong. Please try again.';
    errorMessage.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--destructive);
        color: white;
        padding: 1rem 2rem;
        border-radius: var(--radius);
        z-index: 1000;
    `;
    
    document.body.appendChild(errorMessage);
    
    setTimeout(() => {
        errorMessage.remove();
    }, 5000);
}

// Export functions for global access
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;
window.scrollToSection = scrollToSection;
window.viewProduct = viewProduct;
window.viewVendor = viewVendor;
window.addToCart = addToCart;
window.filterByCategory = filterByCategory;
window.handleSearch = handleSearch;
