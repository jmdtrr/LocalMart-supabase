// Product Details Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get product ID from URL
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    // Function to update product details
    function updateProductDetails(product) {
        // Update product title
        document.querySelector('.product-title').textContent = product.title;
        
        // Update price
        document.querySelector('.product-price').textContent = `$${product.price.toFixed(2)}`;
        
        // Update description
        document.querySelector('.product-description').textContent = product.description;
        
        // Update breadcrumb
        document.querySelector('.breadcrumb span:last-child').textContent = product.title;
        
        // Set main image background (in a real app, this would use the product's image)
        document.querySelector('.main-image').style.backgroundImage = `url(${product.image})`;
        
        // Update thumbnails (in a real app, these would be different images)
        document.querySelectorAll('.thumbnail').forEach((thumb, index) => {
            thumb.style.backgroundImage = `url(${product.image})`;
            thumb.addEventListener('click', () => {
                document.querySelector('.main-image').style.backgroundImage = thumb.style.backgroundImage;
            });
        });
    }

    // Add event listeners for quantity selector
    const quantityInput = document.getElementById('quantity');
    
    document.querySelector('.quantity-selector button:first-child').addEventListener('click', () => {
        if (parseInt(quantityInput.value) > 1) {
            quantityInput.value = parseInt(quantityInput.value) - 1;
        }
    });

    document.querySelector('.quantity-selector button:last-child').addEventListener('click', () => {
        quantityInput.value = parseInt(quantityInput.value) + 1;
    });

    // Add to cart button
    document.querySelector('.add-to-cart').addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        alert(`Added ${quantity} item(s) to cart`);
    });

    // Buy now button
    document.querySelector('.buy-now').addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        alert(`Proceeding to checkout with ${quantity} item(s)`);
    });

    // Tab functionality
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const tabId = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
            
            // Hide all tab panels
            document.querySelectorAll('.tab-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            
            // Deactivate all tab buttons
            document.querySelectorAll('.tab-button').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab panel
            document.getElementById(tabId).classList.add('active');
            
            // Activate selected tab button
            e.target.classList.add('active');
        });
    });

    // In a real application, you would fetch the product details from an API
    // For now, we'll use sample data
    const sampleProduct = {
        id: productId,
        title: "Sample Product",
        price: 99.99,
        description: "This is a sample product description. In a real application, this would be fetched from an API based on the product ID.",
        image: "assets/product-1.jpg"
    };

    // Update the page with product details
    updateProductDetails(sampleProduct);
});
