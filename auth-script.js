// auth-script.js
// Clean, focused auth handlers for customer register/login using Supabase v2 client (window.supabase)

document.addEventListener('DOMContentLoaded', () => {
    initializeAuthPages();
});

function initializeAuthPages() {
    setupFormValidation();
    setupFormSubmissions();
    initializePopups();
}

// ------------------ Validation & UI helpers ------------------
function setupFormValidation() {
    const forms = document.querySelectorAll('.auth-form');
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => clearFieldError(input));
        });
    });
}

function validateField(field) {
    const value = (field.value || '').trim();
    const name = field.name || field.id || '';
    let valid = true;
    let msg = '';

    if (field.hasAttribute('required') && !value) {
        valid = false;
        msg = 'This field is required';
    }

    if (name.toLowerCase().includes('email') && value) {
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(value)) {
            valid = false; msg = 'Please enter a valid email';
        }
    }

    if (name.toLowerCase().includes('phone') && value) {
        const phoneRe = /^[\+]?[0-9\s\-()]{6,20}$/;
        if (!phoneRe.test(value)) { valid = false; msg = 'Please enter a valid phone number'; }
    }

    if (name === 'password' && value && value.length < 8) {
        valid = false; msg = 'Password must be at least 8 characters';
    }

    if (name === 'confirmPassword' && value) {
        const pw = document.getElementById('password');
        if (pw && pw.value !== value) { valid = false; msg = 'Passwords do not match'; }
    }

    if (!valid) showFieldError(field, msg); else clearFieldError(field);
    return valid;
}

function showFieldError(field, message) {
    clearFieldError(field);
    field.style.borderColor = 'var(--destructive)';
    const d = document.createElement('div');
    d.className = 'field-error';
    d.textContent = message;
    d.style.cssText = 'color: var(--destructive); font-size: 0.75rem; margin-top: 0.25rem;';
    field.parentElement.appendChild(d);
}

function clearFieldError(field) {
    field.style.borderColor = '';
    const ex = field.parentElement.querySelector('.field-error');
    if (ex) ex.remove();
}

function showLoading(button, text = 'Processing...') {
    if (!button) return;
    button.disabled = true;
    button.setAttribute('data-original-text', button.innerHTML);
    button.innerHTML = `<span style=\"display:inline-block;min-width:80px;\">${text}</span>`;
}

function hideLoading(button) {
    if (!button) return;
    button.disabled = false;
    const orig = button.getAttribute('data-original-text');
    if (orig) button.innerHTML = orig;
}

function showNotification(message, type = 'info') {
    alert(message);
}

// ------------------ Form wiring ------------------
function setupFormSubmissions() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if (loginForm) loginForm.addEventListener('submit', handleCustomerLogin);
    if (registerForm) registerForm.addEventListener('submit', handleCustomerRegister);
}

// ------------------ Auth handlers ------------------
async function handleCustomerRegister(e) {
    e.preventDefault();
    if (!window.supabase) { showNotification('Supabase client not initialized'); return; }

    const form = e.target;
    const firstName = (form.querySelector('#firstName')?.value || '').trim();
    const lastName = (form.querySelector('#lastName')?.value || '').trim();
    const email = (form.querySelector('#email')?.value || '').trim();
    const phone = (form.querySelector('#phone')?.value || '').trim();
    const address = (form.querySelector('#address')?.value || '').trim();
    const password = form.querySelector('#password')?.value || '';
    const confirmPassword = form.querySelector('#confirmPassword')?.value || '';
    const agree = !!form.querySelector('#agreeToTerms')?.checked;
    const marketing = !!form.querySelector('#marketingEmails')?.checked;

    // basic validation
    if (!validateRegistrationForm(form)) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    showLoading(submitBtn, 'Creating account...');

    try {
        // sign up
        const { data, error } = await window.supabase.auth.signUp({
            email,
            password,
            options: {
                data: { role: 'customer', first_name: firstName, last_name: lastName },
                emailRedirectTo: `${window.location.origin}/customer-login.html`
            }
        });

        if (error) throw error;

        // If user object present, attempt to create profile now. In some Supabase setups the user is null until confirmation.
        if (data?.user?.id) {
            const userId = data.user.id;
            const { error: profileError } = await window.supabase
                .from('customer_profiles')
                .insert([{ user_id: userId, first_name: firstName, last_name: lastName, email, phone, address, marketing_consent: marketing }]);

            if (profileError) {
                console.error('Profile insert error', profileError);
                // don't attempt admin delete from client; just inform user
                throw new Error('Account created but failed to save profile. Contact support.');
            }
        }

        // Inform user about verification
        showNotification(`Registration successful. A confirmation email was sent to ${email}. Please verify before signing in.`,'success');
        window.location.href = 'customer-login.html?registered=1';

    } catch (err) {
        console.error('Register error', err);
        showNotification(err?.message || 'Registration failed', 'error');
    } finally {
        hideLoading(submitBtn);
    }
}

async function handleCustomerLogin(e) {
    e.preventDefault();
    if (!window.supabase) { showNotification('Supabase client not initialized'); return; }

    const form = e.target;
    const email = (form.querySelector('#email')?.value || '').trim();
    const password = form.querySelector('#password')?.value || '';
    const submitBtn = form.querySelector('button[type="submit"]');

    showLoading(submitBtn, 'Signing in...');

    try {
        const { data, error } = await window.supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        const user = data?.user;
        if (!user) {
            throw new Error('No user data returned. Please check your email and verify your account.');
        }

        // check email confirmed
        if (!user.email_confirmed_at) {
            throw new Error('Please verify your email before signing in.');
        }

        // load profile
        const { data: profile, error: profileError } = await window.supabase
            .from('customer_profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

        if (profileError) {
            console.error('Error loading profile:', profileError);
            throw new Error('Failed to load user profile. Please try again.');
        }

        if (!profile) {
            throw new Error('No profile found. Please contact support.');
        }

        // store user info locally (avoid storing sensitive tokens)
        const userData = {
            id: user.id,
            email: user.email,
            profile: {
                first_name: profile.first_name,
                last_name: profile.last_name,
                email: profile.email,
                phone: profile.phone,
                avatar_url: profile.avatar_url,
                user_id: profile.user_id
            }
        };
        console.log('Storing user data:', userData);
        localStorage.setItem('user', JSON.stringify(userData));

        // redirect to home page
        window.location.href = 'index.html';

    } catch (err) {
        console.error('Login error', err);
        showNotification(err?.message || 'Login failed', 'error');
    } finally {
        hideLoading(submitBtn);
    }
}

function validateRegistrationForm(form) {
    // reuse field-level validation
    const required = form.querySelectorAll('input[required], textarea[required], select[required]');
    for (const f of required) {
        if (!validateField(f)) return false;
    }
    const pw = form.querySelector('#password')?.value || '';
    const cpw = form.querySelector('#confirmPassword')?.value || '';
    if (pw !== cpw) { showFieldError(form.querySelector('#confirmPassword'), 'Passwords do not match'); return false; }
    if (pw.length < 8) { showFieldError(form.querySelector('#password'), 'Password must be at least 8 characters'); return false; }
    if (!form.querySelector('#agreeToTerms')?.checked) { showNotification('You must agree to the Terms and Privacy Policy', 'error'); return false; }
    return true;
}

// ------------------ Small UI helpers & popups from previous file ------------------
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
}

// Minimal popup wiring (terms/privacy)
function initializePopups() {
    const termsLinks = document.querySelectorAll('.terms-link');
    termsLinks.forEach(link => link.addEventListener('click', e => { e.preventDefault(); showTermsPopup(); }));
}

function showTermsPopup() {
    const popup = document.getElementById('termsPopup');
    if (!popup) return; popup.style.display = 'block'; document.body.style.overflow = 'hidden';
}
function hideTermsPopup() { const popup = document.getElementById('termsPopup'); if (!popup) return; popup.style.display = 'none'; document.body.style.overflow = ''; }
function showPrivacyPopup() { const popup = document.getElementById('privacyPopup'); if (!popup) return; popup.style.display = 'block'; document.body.style.overflow = 'hidden'; }
function hidePrivacyPopup() { const popup = document.getElementById('privacyPopup'); if (!popup) return; popup.style.display = 'none'; document.body.style.overflow = ''; }

// Expose a few functions globally used in markup
window.togglePassword = togglePassword;
window.showTermsPopup = showTermsPopup;
window.hideTermsPopup = hideTermsPopup;
window.showPrivacyPopup = showPrivacyPopup;
window.hidePrivacyPopup = hidePrivacyPopup;
