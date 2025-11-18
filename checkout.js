// Initialize cart data from localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Initialize shipping and tax rates
const SHIPPING_RATE = 50; // Fixed shipping rate
const TAX_RATE = 0.12; // 12% tax rate

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    renderCheckoutItems();
    updateOrderSummary();
    updateCartBadge();

    // Add event listeners for payment method selection
    const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', handlePaymentMethodChange);
    });
});

// Render checkout items
function renderCheckoutItems() {
    const checkoutItems = document.getElementById('checkoutItems');
    if (!checkoutItems) return;

    if (cart.length === 0) {
        window.location.href = 'cart.html'; // Redirect to cart if empty
        return;
    }

    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <img src="${item.image}" alt="${item.title}" class="checkout-item-image">
            <div class="checkout-item-details">
                <div>
                    <h3 class="checkout-item-title">${item.title}</h3>
                    <p class="checkout-item-vendor">Sold by: ${item.vendor || 'LocalMart Vendor'}</p>
                </div>
                <div class="checkout-item-price">
                    <span>₱${(item.price * item.quantity).toFixed(2)}</span>
                    <span class="checkout-item-quantity">Qty: ${item.quantity}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Update order summary
function updateOrderSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = cart.length > 0 ? SHIPPING_RATE : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `₱${shipping.toFixed(2)}`;
    document.getElementById('tax').textContent = `₱${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
}

// Update cart badge
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
}

// Handle payment method change
function handlePaymentMethodChange(event) {
    const selectedMethod = event.target.value;
    // You can add specific logic for different payment methods here
    console.log('Selected payment method:', selectedMethod);
}

// Place order
function placeOrder() {
    // Validate form
    const shippingForm = document.getElementById('shippingForm');
    if (!shippingForm.checkValidity()) {
        shippingForm.reportValidity();
        return;
    }

    // Get form data
    const formData = new FormData(shippingForm);
    const orderData = {
        shipping: Object.fromEntries(formData),
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked').value,
        items: cart,
        total: {
            subtotal: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            shipping: SHIPPING_RATE,
            tax: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * TAX_RATE,
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + SHIPPING_RATE + (cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * TAX_RATE)
        }
    };

    // Add loading state
    const placeOrderBtn = document.querySelector('.place-order-btn');
    placeOrderBtn.classList.add('loading');
    placeOrderBtn.disabled = true;

    // Simulate order processing
    setTimeout(() => {
        // Clear cart
        localStorage.removeItem('cart');
        cart = [];
        
        // Save order to localStorage for history (in a real app, this would go to a backend)
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push({
            ...orderData,
            orderId: `ORD${Date.now()}`,
            date: new Date().toISOString()
        });
        localStorage.setItem('orders', JSON.stringify(orders));

        // Show success message and redirect
        alert('Order placed successfully! Thank you for shopping with LocalMart.');
        window.location.href = 'index.html';
    }, 2000);
}

// Return to cart
function returnToCart() {
    window.location.href = 'cart.html';
}

// Toggle cart dropdown
function toggleCart() {
    // Since we're on the checkout page, redirect to cart page
    window.location.href = 'cart.html';
}