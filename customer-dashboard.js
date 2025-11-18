// Customer Dashboard JavaScript

// Check authentication first
async function checkAuth() {
    if (!window.supabase) {
        console.error('Supabase client not initialized');
        alert('Error initializing application');
        return false;
    }

    try {
        const { data: { session }, error } = await window.supabase.auth.getSession();
        if (error) throw error;
        
        if (!session) {
            console.log('No session found, redirecting to login');
            window.location.href = 'customer-login.html';
            return false;
        }

        console.log('Session found:', session.user.email);
        return session.user;
    } catch (err) {
        console.error('Auth error:', err);
        window.location.href = 'customer-login.html';
        return false;
    }
}

// Handle logging out
async function handleLogout() {
    try {
        await window.supabase.auth.signOut();
        localStorage.removeItem('user');
        window.location.href = 'customer-login.html';
    } catch (err) {
        console.error('Error logging out:', err);
        alert('Failed to log out. Please try again.');
    }
}

// Handle profile form submission
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    const formData = new FormData(e.target);
    const updates = {
        first_name: formData.get('firstName'),
        last_name: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone')
    };

    try {
        const { error } = await window.supabase
            .from('customer_profiles')
            .update(updates)
            .eq('user_id', user.id);

        if (error) throw error;

        // Update local storage
        user.profile = { ...user.profile, ...updates };
        localStorage.setItem('user', JSON.stringify(user));

        alert('Profile updated successfully!');
        
        // Refresh profile data
        await loadUserProfile(user);

    } catch (err) {
        console.error('Error updating profile:', err);
        alert('Failed to update profile. Please try again.');
    }
}

// Handle profile photo change
async function handleProfilePhotoChange() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) throw new Error('Not logged in');

            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}-${Date.now()}.${fileExt}`;
            
            const { data, error: uploadError } = await window.supabase
                .storage
                .from('avatars')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = window.supabase
                .storage
                .from('avatars')
                .getPublicUrl(fileName);

            const { error: updateError } = await window.supabase
                .from('customer_profiles')
                .update({ avatar_url: publicUrl })
                .eq('user_id', user.id);

            if (updateError) throw updateError;

            // Update UI
            document.querySelectorAll('.profile-picture, .user-profile img')
                .forEach(img => { img.src = publicUrl; });

            // Update local storage
            user.profile.avatar_url = publicUrl;
            localStorage.setItem('user', JSON.stringify(user));

        } catch (err) {
            console.error('Error updating profile photo:', err);
            alert('Failed to update profile photo');
        }
    };

    input.click();
}

// Load products for the dashboard
async function loadProducts() {
    if (!window.supabase) {
        console.error('Supabase client not initialized');
        return;
    }

    try {
        const { data: products, error } = await window.supabase
            .from('products')
            .select('*, vendor:vendor_profiles(store_name, rating)')
            .eq('status', 'active')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Update products in the UI
        const productsSection = document.getElementById('products');
        if (productsSection && products) {
            productsSection.innerHTML = `
                <h2>Available Products</h2>
                <div class="products-grid">
                    ${products.map(product => `
                        <div class="product-card">
                            <img src="${product.image_url || 'assets/default-product.png'}" alt="${product.name}">
                            <div class="product-info">
                                <h3>${product.name}</h3>
                                <p class="price">$${product.price.toFixed(2)}</p>
                                <p class="vendor">Sold by: ${product.vendor?.store_name || 'Unknown Vendor'}</p>
                                ${product.vendor?.rating ? `<p class="rating">Rating: ${product.vendor.rating}⭐</p>` : ''}
                                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    } catch (err) {
        console.error('Error loading products:', err);
        alert('Failed to load products');
    }
}

// Setup event listeners for navigation and UI interactions
function setupNavigationAndListeners() {
    // Handle sidebar navigation
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const sections = document.querySelectorAll('.dashboard-section');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const sectionId = link.getAttribute('href').substring(1);
            if (sectionId === 'logout') {
                handleLogout();
                return;
            }

            // Update active states
            sidebarLinks.forEach(l => l.parentElement.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            link.parentElement.classList.add('active');
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
            }

            // Close mobile menu if open
            if (window.innerWidth <= 1024) {
                const sidebar = document.querySelector('.dashboard-sidebar');
                if (sidebar) sidebar.classList.remove('active');
            }
        });
    });

    // Setup mobile menu toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const overlay = document.querySelector('.mobile-menu-overlay');
    const sidebar = document.querySelector('.dashboard-sidebar');

    if (mobileMenuToggle && overlay && sidebar) {
        function toggleMobileMenu(event) {
            event.stopPropagation();
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            document.body.style.overflow = sidebar.classList.contains('active') ? 'hidden' : '';
        }

        function closeMobileMenu() {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        mobileMenuToggle.addEventListener('click', toggleMobileMenu);
        overlay.addEventListener('click', closeMobileMenu);
    }

    // Setup form submission
    const profileForm = document.querySelector('.profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }

    // Setup profile photo change
    const changePhotoBtn = document.querySelector('.change-photo-btn');
    if (changePhotoBtn) {
        changePhotoBtn.addEventListener('click', handleProfilePhotoChange);
    }

    // Setup order tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const contents = document.querySelectorAll('.orders-content');
            contents.forEach(c => c.classList.add('hidden'));
            document.getElementById(tab)?.classList.remove('hidden');
        });
    });
}

// Load user profile data
async function loadUserProfile(user) {
    console.log('Loading profile for user:', user);
    
    if (!window.supabase) {
        console.error('Supabase client not initialized');
        return;
    }

    try {
        // Get fresh profile data from Supabase
        const { data: profile, error } = await window.supabase
            .from('customer_profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

        if (error) {
            console.error('Supabase error:', error);
            throw error;
        }

        console.log('Loaded profile:', profile);

        if (!profile) {
            throw new Error('No profile found for user');
        }

        // Update UI with profile data
        // Update header user info
        const userNameSpan = document.querySelector('.user-profile span');
        if (userNameSpan) {
            userNameSpan.textContent = `${profile.first_name} ${profile.last_name}`;
        }

        // Update profile pictures
        const profilePics = document.querySelectorAll('.profile-picture, .user-profile img');
        profilePics.forEach(img => {
            img.src = profile.avatar_url || 'assets/default-avatar.png';
            img.alt = `${profile.first_name} ${profile.last_name}`;
        });

        // Update form fields
        const fields = {
            'firstName': profile.first_name,
            'lastName': profile.last_name,
            'email': profile.email,
            'phone': profile.phone
        };

        for (const [id, value] of Object.entries(fields)) {
            const input = document.getElementById(id);
            if (input) {
                input.value = value || '';
            }
        }

        // Update local storage with fresh data
        const userData = {
            ...user,
            profile: profile
        };
        localStorage.setItem('user', JSON.stringify(userData));
    } catch (err) {
        console.error('Error loading profile:', err);
        alert('Failed to load profile information');
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Initializing dashboard...');

    // First check auth
    const user = await checkAuth();
    if (!user) return;

    console.log('User authenticated:', user.email);
    
    // Load user profile
    const { data: profile, error: profileError } = await window.supabase
        .from('customer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

    if (profileError) {
        console.error('Error loading profile:', profileError);
        alert('Failed to load user profile');
        return;
    }

    if (!profile) {
        console.error('No profile found for user');
        alert('Profile not found');
        return;
    }

    // Store user data
    const userData = {
        id: user.id,
        email: user.email,
        profile: profile
    };
    localStorage.setItem('user', JSON.stringify(userData));

    // Update UI with user data
    const userNameSpan = document.querySelector('.user-profile span');
    if (userNameSpan) {
        userNameSpan.textContent = `${profile.first_name} ${profile.last_name}`;
    }

    const profilePics = document.querySelectorAll('.profile-picture, .user-profile img');
    profilePics.forEach(img => {
        img.src = profile.avatar_url || 'assets/default-avatar.png';
        img.alt = `${profile.first_name} ${profile.last_name}`;
    });
    console.log('User found:', user);
    
    // Load user profile data
    await loadUserProfile(user);
    
    // Setup navigation and event listeners
    setupNavigationAndListeners();
    
    // Load products
    if (typeof loadProducts === 'function') {
        console.log('Loading products...');
        await loadProducts();
    } else {
        console.error('Products loading function not found');
    }

    // Mobile menu toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const sidebar = document.querySelector('.dashboard-sidebar');
    const overlay = document.querySelector('.mobile-menu-overlay');

    function toggleMobileMenu(event) {
        event.stopPropagation();
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        mobileMenuToggle.classList.toggle('hidden');
        document.body.style.overflow = sidebar.classList.contains('active') ? 'hidden' : '';
    }

    function closeMobileMenu() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        mobileMenuToggle.classList.remove('hidden');
        document.body.style.overflow = '';
    }

    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    overlay.addEventListener('click', closeMobileMenu);

    // Close sidebar when clicking outside
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && 
            !sidebar.contains(e.target) && 
            !mobileMenuToggle.contains(e.target) && 
            sidebar.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Close sidebar when window is resized to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) {
            closeMobileMenu();
        }
    });

    // Handle sidebar navigation
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const sections = document.querySelectorAll('.dashboard-section');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links and sections
            sidebarLinks.forEach(l => l.parentElement.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            link.parentElement.classList.add('active');
            
            // Show corresponding section
            const sectionId = link.getAttribute('href').substring(1);
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
            }

            // Close mobile menu after navigation
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
            }
        });
    });

    // Handle profile image change
    const changePhotoBtn = document.querySelector('.change-photo-btn');
    if (changePhotoBtn) {
        changePhotoBtn.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.click();

            input.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        document.querySelector('.profile-picture').src = e.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        });
    }

    // Load user profile data
    async function loadUserProfile(user) {
        if (!window.supabase) {
            console.error('Supabase client not initialized');
            return;
        }

        try {
            const { data: profile, error } = await window.supabase
                .from('customer_profiles')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (error) throw error;

            // Update profile information in the UI
            if (profile) {
                document.getElementById('firstName').value = profile.first_name || '';
                document.getElementById('lastName').value = profile.last_name || '';
                document.getElementById('email').value = profile.email || '';
                document.getElementById('phone').value = profile.phone || '';
                
                // Update profile picture if exists
                if (profile.avatar_url) {
                    document.querySelector('.profile-picture').src = profile.avatar_url;
                }

                // Update addresses if any
                if (profile.addresses && profile.addresses.length > 0) {
                    const addressesSection = document.getElementById('addresses');
                    if (addressesSection) {
                        const addressList = addressesSection.querySelector('.address-list') || addressesSection;
                        addressList.innerHTML = profile.addresses.map(addr => `
                            <div class="address-card">
                                <h4>${addr.address_type || 'Address'}</h4>
                                <p>${addr.street_address}</p>
                                <p>${addr.city}, ${addr.state} ${addr.postal_code}</p>
                                <button class="edit-address" data-id="${addr.id}">Edit</button>
                            </div>
                        `).join('');
                    }
                }
            }
        } catch (err) {
            console.error('Error loading profile:', err);
            alert('Failed to load profile information');
        }
    }

    // Load products
    async function loadProducts() {
        if (!window.supabase) {
            console.error('Supabase client not initialized');
            return;
        }

        try {
            const { data: products, error } = await window.supabase
                .from('products')
                .select(`
                    *,
                    vendor:vendor_profiles(
                        store_name,
                        rating
                    )
                `)
                .eq('status', 'active')
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Update products in the UI
            const productsSection = document.getElementById('products');
            if (productsSection && products) {
                productsSection.innerHTML = `
                    <h2>Available Products</h2>
                    <div class="products-grid">
                        ${products.map(product => `
                            <div class="product-card">
                                <img src="${product.image_url || 'assets/default-product.png'}" alt="${product.name}">
                                <div class="product-info">
                                    <h3>${product.name}</h3>
                                    <p class="price">$${product.price.toFixed(2)}</p>
                                    <p class="vendor">Sold by: ${product.vendor?.store_name || 'Unknown Vendor'}</p>
                                    ${product.vendor?.rating ? `<p class="rating">Rating: ${product.vendor.rating}⭐</p>` : ''}
                                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;

                // Add event listeners for add to cart buttons
                const addToCartButtons = productsSection.querySelectorAll('.add-to-cart');
                addToCartButtons.forEach(button => {
                    button.addEventListener('click', (e) => {
                        const productId = e.target.dataset.id;
                        addToCart(productId);
                    });
                });
            }
        } catch (err) {
            console.error('Error loading products:', err);
            alert('Failed to load products');
        }
    }

    // Handle profile form submission
    const profileForm = document.querySelector('.profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) return;

            const formData = new FormData(profileForm);
            const updates = {
                first_name: formData.get('firstName'),
                last_name: formData.get('lastName'),
                phone: formData.get('phone'),
                email: formData.get('email')
            };

            try {
                const { error } = await window.supabase
                    .from('customer_profiles')
                    .update(updates)
                    .eq('user_id', user.id);

                if (error) throw error;
                console.log('Profile data to be saved:', Object.fromEntries(formData));
                alert('Profile updated successfully');
            } catch (err) {
                console.error('Error updating profile:', err);
                alert('Failed to update profile');
            }
        });
    }

    // Handle orders tabs
    const orderTabs = document.querySelectorAll('.tab-btn');
    const orderContents = document.querySelectorAll('.orders-content');

    orderTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            orderTabs.forEach(t => t.classList.remove('active'));
            orderContents.forEach(c => c.classList.add('hidden'));

            tab.classList.add('active');
            const contentId = tab.dataset.tab;
            document.getElementById(contentId).classList.remove('hidden');
        });
    });

    // Handle payment method selection
    const paymentInputs = document.querySelectorAll('input[name="payment"]');
    const setDefaultBtns = document.querySelectorAll('.set-default');

    setDefaultBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.default-badge').forEach(badge => badge.remove());
            
            const paymentLabel = btn.closest('.payment-label');
            const badge = document.createElement('span');
            badge.className = 'default-badge';
            badge.textContent = 'Default';
            paymentLabel.appendChild(badge);

            const radio = btn.closest('.payment-card').querySelector('input[type="radio"]');
            radio.checked = true;
        });
    });

    // Handle notifications
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', () => {
            alert('Notifications feature coming soon!');
        });
    }

    // Handle logout
});