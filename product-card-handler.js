// Handle product card clicks
document.addEventListener('DOMContentLoaded', function() {
    // Add click event listeners to all product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function() {
            const productTitle = this.querySelector('.product-title').textContent;
            const productId = encodeURIComponent(productTitle.toLowerCase().replace(/\s+/g, '-'));
            window.location.href = `product-details.html?id=${productId}`;
        });
    });
});
