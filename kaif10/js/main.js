// ========== COMPLETE MAIN.JS - AUTHENTICATION + NAVIGATION + ALL FEATURES ==========

document.addEventListener('DOMContentLoaded', function() {
    console.log('Website loaded - All systems ready');
    
    // ========== LOADING SCREEN ==========
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }, 1500);
    }
    
    // ========== NAVBAR SCROLL EFFECT ==========
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }
    
    // ========== MOBILE MENU ==========
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    if (mobileBtn && navMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // ========== SMOOTH SCROLL (NO GSAP ERRORS) ==========
    function smoothScrollTo(targetId) {
        if (!targetId) return;
        
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        } else if (targetId === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    // Fix all navigation links
    const allNavLinks = document.querySelectorAll('.nav-link, .navbar a, [href^="#"]');
    allNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            let href = this.getAttribute('href');
            let targetId = null;
            
            if (href === '#') {
                targetId = 'home';
            } else if (href && href.startsWith('#')) {
                targetId = href.substring(1);
            }
            
            if (!targetId) {
                const text = this.innerText.toLowerCase();
                if (text.includes('home')) targetId = 'home';
                else if (text.includes('about')) targetId = 'about';
                else if (text.includes('menu')) targetId = 'menu';
                else if (text.includes('gallery')) targetId = 'gallery';
                else if (text.includes('reservation')) targetId = 'reservation';
            }
            
            if (targetId) {
                e.preventDefault();
                smoothScrollTo(targetId);
                if (navMenu && navMenu.classList.contains('active')) {
                    mobileBtn.classList.remove('active');
                    navMenu.classList.remove('active');
                }
            }
        });
    });
    
    // ========== AUTHENTICATION SYSTEM ==========
    
    // Get users from localStorage
    function getUsers() {
        const users = localStorage.getItem('appUsers');
        return users ? JSON.parse(users) : [];
    }
    
    // Save users to localStorage
    function saveUsers(users) {
        localStorage.setItem('appUsers', JSON.stringify(users));
    }
    
    // Get current user
    function getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }
    
    // Set current user
    function setCurrentUser(user) {
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
            localStorage.removeItem('currentUser');
        }
    }
    
    // Show notification
    function showAuthMessage(message, type) {
        const toast = document.getElementById('authToast');
        if (toast) {
            toast.textContent = message;
            toast.className = `auth-toast ${type}`;
            toast.style.display = 'block';
            setTimeout(() => {
                toast.style.display = 'none';
            }, 3000);
        } else {
            alert(message);
        }
    }
    
    // Show modal
    function showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }
    
    // Hide modal
    function hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
    
    // Hide all modals
    function hideAllModals() {
        const modals = ['loginModal', 'signupModal', 'adminLoginModal'];
        modals.forEach(id => {
            const modal = document.getElementById(id);
            if (modal) modal.style.display = 'none';
        });
        document.body.style.overflow = '';
    }
    
    // Login function
    function login(email, password) {
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            showAuthMessage('Invalid email or password', 'error');
            return false;
        }
        
        // Store user (without password)
        const loggedUser = {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone
        };
        setCurrentUser(loggedUser);
        
        showAuthMessage(`Welcome back, ${user.firstName || 'User'}!`, 'success');
        hideAllModals();
        updateAuthUI();
        return true;
    }
    
    // Signup function
    function signup(firstName, lastName, email, phone, password, confirmPassword) {
        if (password !== confirmPassword) {
            showAuthMessage('Passwords do not match', 'error');
            return false;
        }
        
        if (password.length < 6) {
            showAuthMessage('Password must be at least 6 characters', 'error');
            return false;
        }
        
        const users = getUsers();
        if (users.find(u => u.email === email)) {
            showAuthMessage('Email already registered', 'error');
            return false;
        }
        
        const newUser = {
            id: Date.now().toString(),
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone,
            password: password,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        saveUsers(users);
        
        // Auto login after signup
        const loggedUser = {
            id: newUser.id,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            email: newUser.email,
            phone: newUser.phone
        };
        setCurrentUser(loggedUser);
        
        showAuthMessage('Account created successfully!', 'success');
        hideAllModals();
        updateAuthUI();
        return true;
    }
    
    // Logout function
    function logout() {
        setCurrentUser(null);
        updateAuthUI();
        showAuthMessage('Logged out successfully', 'success');
        
        // Hide dashboard if visible
        const dashboard = document.getElementById('userDashboard');
        if (dashboard) dashboard.style.display = 'none';
    }
    
    // Update UI based on login state
    function updateAuthUI() {
        const currentUser = getCurrentUser();
        const isLoggedIn = currentUser !== null;
        
        // Show/hide login/signup buttons
        const loginBtn = document.querySelector('.btn-login, [data-modal="login"]');
        const signupBtn = document.querySelector('.btn-signup, [data-modal="signup"]');
        const userMenu = document.querySelector('.user-menu-trigger');
        const userNameSpan = document.getElementById('userMenuName');
        
        if (loginBtn) loginBtn.style.display = isLoggedIn ? 'none' : 'block';
        if (signupBtn) signupBtn.style.display = isLoggedIn ? 'none' : 'block';
        if (userMenu) userMenu.style.display = isLoggedIn ? 'flex' : 'none';
        
        if (userNameSpan && currentUser) {
            userNameSpan.textContent = currentUser.firstName || 'User';
        }
        
        // Update dashboard if visible
        const dashboard = document.getElementById('userDashboard');
        if (dashboard && dashboard.style.display === 'block' && currentUser) {
            updateDashboardUI();
        }
    }
    
    // Update dashboard UI
    function updateDashboardUI() {
        const currentUser = getCurrentUser();
        if (!currentUser) return;
        
        const userName = document.getElementById('dashboardUserName');
        const userEmail = document.getElementById('dashboardUserEmail');
        const userPhone = document.getElementById('dashboardUserPhone');
        const dashboardInitials = document.getElementById('dashboardInitials');
        
        if (userName) userName.textContent = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'User';
        if (userEmail) userEmail.textContent = currentUser.email;
        if (userPhone) userPhone.textContent = currentUser.phone || 'Not provided';
        
        if (dashboardInitials) {
            const initial = (currentUser.firstName?.[0] || 'U').toUpperCase();
            dashboardInitials.textContent = initial;
        }
    }
    
    // ========== SETUP AUTH EVENT LISTENERS ==========
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail')?.value;
            const password = document.getElementById('loginPassword')?.value;
            if (email && password) {
                login(email, password);
                loginForm.reset();
            }
        });
    }
    
    // Signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const firstName = document.getElementById('signupFirstName')?.value;
            const lastName = document.getElementById('signupLastName')?.value;
            const email = document.getElementById('signupEmail')?.value;
            const phone = document.getElementById('signupPhone')?.value;
            const password = document.getElementById('signupPassword')?.value;
            const confirmPassword = document.getElementById('signupConfirmPassword')?.value;
            
            if (firstName && lastName && email && phone && password) {
                signup(firstName, lastName, email, phone, password, confirmPassword);
                signupForm.reset();
            }
        });
    }
    
    // Logout buttons
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutDropdownBtn = document.getElementById('logoutDropdownBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
    if (logoutDropdownBtn) logoutDropdownBtn.addEventListener('click', logout);
    
    // Show login modal
    const showLoginBtns = document.querySelectorAll('[data-modal="login"], .btn-login');
    showLoginBtns.forEach(btn => {
        btn.addEventListener('click', () => showModal('loginModal'));
    });
    
    // Show signup modal
    const showSignupBtns = document.querySelectorAll('[data-modal="signup"], .btn-signup');
    showSignupBtns.forEach(btn => {
        btn.addEventListener('click', () => showModal('signupModal'));
    });
    
    // Close modals
    document.querySelectorAll('.modal-close, .auth-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => hideAllModals());
    });
    
    // Switch between login and signup
    const authSwitches = document.querySelectorAll('.auth-switch');
    authSwitches.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-modal');
            hideAllModals();
            if (target === 'login') showModal('loginModal');
            if (target === 'signup') showModal('signupModal');
        });
    });
    
    // Profile link
    const profileLink = document.getElementById('profileLink');
    if (profileLink) {
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            const currentUser = getCurrentUser();
            if (currentUser) {
                const dashboard = document.getElementById('userDashboard');
                if (dashboard) {
                    dashboard.style.display = 'block';
                    updateDashboardUI();
                    dashboard.scrollIntoView({ behavior: 'smooth' });
                }
            }
            hideAllModals();
        });
    }
    
    // ========== MENU DATA ==========
    const menuItems = [
        { id: 1, name: "Truffle Risotto", price: 28, description: "Creamy Arborio rice with black truffle", category: "appetizers", image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=300&fit=crop" },
        { id: 2, name: "Foie Gras", price: 34, description: "Seared foie gras with fig compote", category: "appetizers", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop" },
        { id: 3, name: "Wagyu Beef", price: 89, description: "Japanese A5 Wagyu with truffle mash", category: "mains", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop" },
        { id: 4, name: "Lobster Thermidor", price: 75, description: "Whole lobster with creamy sauce", category: "mains", image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&h=300&fit=crop" },
        { id: 5, name: "Chocolate Soufflé", price: 18, description: "Warm dark chocolate soufflé", category: "desserts", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop" },
        { id: 6, name: "Crème Brûlée", price: 16, description: "Classic vanilla bean custard", category: "desserts", image: "https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=400&h=300&fit=crop" }
    ];
    
    let currentFilter = 'all';
    let currentSearch = '';
    
    function renderMenu() {
        let filtered = [...menuItems];
        
        if (currentFilter !== 'all') {
            filtered = filtered.filter(item => item.category === currentFilter);
        }
        
        if (currentSearch) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
                item.description.toLowerCase().includes(currentSearch.toLowerCase())
            );
        }
        
        const menuGrid = document.getElementById('menuGrid');
        if (!menuGrid) return;
        
        if (filtered.length === 0) {
            menuGrid.innerHTML = '<div class="no-data" style="text-align:center;padding:2rem;">No dishes found</div>';
            return;
        }
        
        menuGrid.innerHTML = filtered.map(item => `
            <div class="menu-card">
                <div class="menu-card-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://placehold.co/400x300/1a1a1a/C5A059?text=${item.name}'">
                    <span class="menu-card-category">${item.category}</span>
                </div>
                <div class="menu-card-content">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <div class="menu-card-footer">
                        <span class="price">$${item.price}</span>
                        <button class="add-to-cart" data-id="${item.id}">Add to Cart</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                showNotification('Item added to cart!');
            });
        });
    }
    
    // Gallery
    const galleryImages = [
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=400&fit=crop",
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=400&fit=crop",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=400&fit=crop",
        "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=400&h=400&fit=crop"
    ];
    
    function renderGallery() {
        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;
        
        galleryGrid.innerHTML = galleryImages.map(img => `
            <div class="gallery-item">
                <img src="${img}" alt="Gallery" loading="lazy" onerror="this.src='https://placehold.co/400x400/1a1a1a/C5A059?text=Gallery'">
            </div>
        `).join('');
    }
    
    // Animated Counters
    function initCounters() {
        const counters = document.querySelectorAll('.stat-number');
        if (!counters.length) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-count'));
                    let current = 0;
                    const increment = target / 50;
                    const update = () => {
                        current += increment;
                        if (current < target) {
                            counter.textContent = Math.ceil(current);
                            requestAnimationFrame(update);
                        } else {
                            counter.textContent = target;
                        }
                    };
                    update();
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });
        
        counters.forEach(counter => observer.observe(counter));
    }
    
    // Reservation Form
    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you! Your table has been reserved.');
            this.reset();
        });
    }
    
    // Set min date
    const dateInput = document.getElementById('resDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
    
    // Notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #C5A059;
            color: #0A0A0A;
            padding: 12px 20px;
            border-radius: 4px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
    
    // Menu filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-category');
            renderMenu();
        });
    });
    
    // Search
    const searchInput = document.getElementById('menuSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            renderMenu();
        });
    }
    
    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            hideAllModals();
        }
    });
    
    // Add animation style
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        .auth-toast {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            z-index: 10001;
            animation: slideDown 0.3s ease;
        }
        .auth-toast.success {
            background: #2ecc71;
            color: white;
        }
        .auth-toast.error {
            background: #e74c3c;
            color: white;
        }
        @keyframes slideDown {
            from { transform: translateY(-100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Create auth toast container if not exists
    if (!document.getElementById('authToast')) {
        const toast = document.createElement('div');
        toast.id = 'authToast';
        toast.style.cssText = 'display: none;';
        document.body.appendChild(toast);
    }
    
    // Initialize UI
    renderMenu();
    renderGallery();
    initCounters();
    updateAuthUI();
    
    console.log('✅ All systems ready! Login/Signup working!');
});

// ========== ADMIN PANEL FIX - ONLY THIS PART ==========

// Admin credentials
const ADMIN_EMAIL = 'admin@lemeridien.com';
const ADMIN_PASSWORD = 'admin123';

// Admin menu items storage
let adminMenuItems = [];

// Load admin menu items
function loadAdminMenuItems() {
    const saved = localStorage.getItem('adminMenuItems');
    if (saved) {
        adminMenuItems = JSON.parse(saved);
    } else {
        // Default menu items
        adminMenuItems = [
            { id: 1, name: "Truffle Risotto", price: 28, category: "appetizers", description: "Creamy Arborio rice with black truffle" },
            { id: 2, name: "Foie Gras", price: 34, category: "appetizers", description: "Seared foie gras with fig compote" },
            { id: 3, name: "Wagyu Beef", price: 89, category: "mains", description: "Japanese A5 Wagyu" },
            { id: 4, name: "Lobster Thermidor", price: 75, category: "mains", description: "Whole lobster with creamy sauce" }
        ];
        localStorage.setItem('adminMenuItems', JSON.stringify(adminMenuItems));
    }
}

// Admin login function
function adminLogin(email, password) {
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        document.getElementById('adminLoginModal').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        loadAdminDashboard();
        return true;
    }
    alert('Invalid admin credentials');
    return false;
}

// Admin logout
function adminLogout() {
    sessionStorage.removeItem('adminLoggedIn');
    document.getElementById('adminPanel').style.display = 'none';
}

// Load admin dashboard data
function loadAdminDashboard() {
    // Update stats
    const users = JSON.parse(localStorage.getItem('appUsers') || '[]');
    const reservations = JSON.parse(localStorage.getItem('restaurantReservations') || '[]');
    const orders = JSON.parse(localStorage.getItem('restaurantOrders') || '[]');
    
    document.getElementById('totalMenuItems').innerText = adminMenuItems.length;
    document.getElementById('totalCustomers').innerText = users.length;
    document.getElementById('totalReservationsAdmin').innerText = reservations.length;
    document.getElementById('totalOrdersAdmin').innerText = orders.length;
    
    // Render tables
    renderAdminMenuTable();
    renderAdminReservationsTable();
    renderAdminCustomersTable();
    renderAdminOrdersTable();
}

// Render menu table
function renderAdminMenuTable() {
    const container = document.getElementById('adminMenuTable');
    if (!container) return;
    
    if (adminMenuItems.length === 0) {
        container.innerHTML = '<p class="no-data">No menu items</p>';
        return;
    }
    
    let html = '<table class="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead><tbody>';
    adminMenuItems.forEach(item => {
        html += `<tr>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>$${item.price}</td>
            <td>
                <button class="admin-action-btn" onclick="editAdminMenuItem(${item.id})">Edit</button>
                <button class="admin-action-btn delete" onclick="deleteAdminMenuItem(${item.id})">Delete</button>
            </td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render reservations table
function renderAdminReservationsTable() {
    const container = document.getElementById('adminReservationsTable');
    if (!container) return;
    
    const reservations = JSON.parse(localStorage.getItem('restaurantReservations') || '[]');
    
    if (reservations.length === 0) {
        container.innerHTML = '<p class="no-data">No reservations</p>';
        return;
    }
    
    let html = '<table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Date</th><th>Time</th><th>Guests</th></tr></thead><tbody>';
    reservations.forEach(res => {
        html += `<tr>
            <td>${res.name || 'N/A'}</td>
            <td>${res.email || 'N/A'}</td>
            <td>${res.date || 'N/A'}</td>
            <td>${res.time || 'N/A'}</td>
            <td>${res.guests || 'N/A'}</td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render customers table
function renderAdminCustomersTable() {
    const container = document.getElementById('adminCustomersTable');
    if (!container) return;
    
    const users = JSON.parse(localStorage.getItem('appUsers') || '[]');
    
    if (users.length === 0) {
        container.innerHTML = '<p class="no-data">No customers</p>';
        return;
    }
    
    let html = '<table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th></tr></thead><tbody>';
    users.forEach(user => {
        html += `<tr>
            <td>${user.firstName || ''} ${user.lastName || ''}</td>
            <td>${user.email}</td>
            <td>${user.phone || 'N/A'}</td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render orders table
function renderAdminOrdersTable() {
    const container = document.getElementById('adminOrdersTable');
    if (!container) return;
    
    const orders = JSON.parse(localStorage.getItem('restaurantOrders') || '[]');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="no-data">No orders</p>';
        return;
    }
    
    let html = '<table class="admin-table"><thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th></tr></thead><tbody>';
    orders.forEach(order => {
        html += `<tr>
            <td>${order.orderId || 'N/A'}</td>
            <td>${order.customer?.fullName || 'N/A'}</td>
            <td>${order.items?.length || 0}</td>
            <td>$${order.totals?.total?.toFixed(2) || '0'}</td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Add menu item
function addAdminMenuItem(item) {
    const newId = Math.max(...adminMenuItems.map(i => i.id), 0) + 1;
    adminMenuItems.push({ ...item, id: newId });
    localStorage.setItem('adminMenuItems', JSON.stringify(adminMenuItems));
    loadAdminDashboard();
    alert('Item added successfully');
}

// Edit menu item
function editAdminMenuItem(id) {
    const item = adminMenuItems.find(i => i.id === id);
    if (!item) return;
    
    const newName = prompt('Enter new name:', item.name);
    if (!newName) return;
    const newPrice = parseFloat(prompt('Enter new price:', item.price));
    if (isNaN(newPrice)) return;
    
    item.name = newName;
    item.price = newPrice;
    localStorage.setItem('adminMenuItems', JSON.stringify(adminMenuItems));
    loadAdminDashboard();
    alert('Item updated');
}

// Delete menu item
function deleteAdminMenuItem(id) {
    if (confirm('Delete this item?')) {
        adminMenuItems = adminMenuItems.filter(i => i.id !== id);
        localStorage.setItem('adminMenuItems', JSON.stringify(adminMenuItems));
        loadAdminDashboard();
        alert('Item deleted');
    }
}

// Setup admin event listeners
function setupAdminEvents() {
    // Admin login form
    const adminForm = document.getElementById('adminLoginForm');
    if (adminForm) {
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('adminEmail')?.value;
            const password = document.getElementById('adminPassword')?.value;
            if (email && password) adminLogin(email, password);
        });
    }
    
    // Admin logout
    const logoutBtn = document.getElementById('adminLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', adminLogout);
    }
    
    // Admin access link
    const adminLink = document.getElementById('adminAccessLink');
    if (adminLink) {
        adminLink.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('adminLoginModal').style.display = 'block';
        });
    }
    
    // Tab switching
    document.querySelectorAll('[data-admin-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-admin-tab');
            document.querySelectorAll('.admin-nav-item').forEach(nav => nav.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.admin-tab-content').forEach(content => content.classList.remove('active'));
            const tabMap = {
                'overview': 'adminOverviewTab',
                'menu': 'adminMenuTab',
                'reservations': 'adminReservationsTab',
                'customers': 'adminCustomersTab',
                'orders': 'adminOrdersTab'
            };
            document.getElementById(tabMap[tabId]).classList.add('active');
        });
    });
    
    // Add menu item button
    const addBtn = document.getElementById('addMenuItemBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const name = prompt('Enter item name:');
            if (!name) return;
            const price = parseFloat(prompt('Enter price:'));
            if (isNaN(price)) return;
            const category = prompt('Enter category (appetizers/mains/desserts):', 'mains');
            const description = prompt('Enter description:');
            
            addAdminMenuItem({
                name, price, category: category || 'mains',
                description: description || ''
            });
        });
    }
    
    // Close modals
    document.querySelectorAll('.admin-login-close, .modal-close').forEach(close => {
        close.addEventListener('click', () => {
            document.getElementById('adminLoginModal').style.display = 'none';
            document.getElementById('menuItemModal').style.display = 'none';
        });
    });
    
    // Check existing session
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        document.getElementById('adminPanel').style.display = 'block';
        loadAdminDashboard();
    }
}

// Initialize admin when page loads
loadAdminMenuItems();
setupAdminEvents();

// Make functions global
window.editAdminMenuItem = editAdminMenuItem;
window.deleteAdminMenuItem = deleteAdminMenuItem;

console.log('✅ Admin panel ready! Use admin@lemeridien.com / admin123');