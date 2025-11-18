// Load products
async function loadProducts() {
    const productsSection = document.getElementById('products');
    if (!productsSection) return;

    try {
        console.log('Loading products...');
        
        // First, get all active products
        const { data: products, error } = await window.supabase
            .from('products')
            .select('*')
            .eq('status', 'active')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading products:', error);
            throw error;
        }

        console.log('Products loaded:', products);

        // Update products in the UI
        if (products && products.length > 0) {
            productsSection.innerHTML = `
                <h2>Available Products</h2>
                <div class="products-grid">
                    ${products.map(product => `
                        <div class="product-card">
                            <img src="${product.image_url || 'assets/default-product.png'}" alt="${product.name}">
                            <div class="product-info">
                                <h3>${product.name}</h3>
                                <p class="price">₱${product.price.toFixed(2)}</p>
                                <p class="vendor">Vendor ID: ${product.vendor_id}</p>
                                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;

            // Add event listeners for add to cart buttons
            const addToCartButtons = productsSection.querySelectorAll('.add-to-cart');
            addToCartButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const productId = button.dataset.id;
                    // TODO: Implement add to cart functionality
                    alert('Product will be added to cart soon!');
                });
            });

            // After showing products, try to load vendor details
            for (const product of products) {
                if (product.vendor_id) {
                    try {
                        const { data: vendor } = await window.supabase
                            .from('vendors')
                            .select('store_name, rating')
                            .eq('user_id', product.vendor_id)
                            .single();
                        
                        if (vendor) {
                            const productCard = productsSection.querySelector(`[data-id="${product.id}"]`).closest('.product-card');
                            const vendorInfo = productCard.querySelector('.vendor');
                            vendorInfo.textContent = `Sold by: ${vendor.store_name}`;
                            if (vendor.rating) {
                                vendorInfo.insertAdjacentHTML('afterend', `<p class="rating">Rating: ${vendor.rating}⭐</p>`);
                            }
                        }
                    } catch (vendorErr) {
                        console.warn('Could not load vendor details for product:', product.id);
                    }
                }
            }
        } else {
            productsSection.innerHTML = `
                <h2>Available Products</h2>
                <div class="no-products">
                    <p>No products available at the moment.</p>
                </div>
            `;
        }
    } catch (err) {
        console.error('Error in loadProducts:', err);
        productsSection.innerHTML = `
            <h2>Available Products</h2>
            <div class="error-message">
                <p>Failed to load products. Please try again later.</p>
            </div>
        `;
    }
}