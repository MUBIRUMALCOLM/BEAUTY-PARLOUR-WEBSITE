// ===== DATA STORAGE =====
const ADMIN_ACCESS_NAME = 'admin';
const ADMIN_ACCESS_PASSWORD = 'admin123';
const ADMIN_AUTH_KEY = 'lumiereAdminAuthenticated';
const STATIC_ADMIN_MODE = location.protocol === 'file:' || location.origin === 'null' || location.hostname === '';

let adminData = {
    orders: [],
    products: [],
    employees: [],
    services: [],
    gallery: [],
    loyaltyPlans: [],
    deliveryContracts: []
};

function getStoredAdminData() {
    const saved = localStorage.getItem('lumierAdminData') || localStorage.getItem('lumierSharedData');
    if (!saved) return null;
    try {
        return JSON.parse(saved);
    } catch (err) {
        console.warn('Unable to parse stored admin data', err);
        return null;
    }
}

function applyStoredAdminData() {
    const stored = getStoredAdminData();
    if (!stored) return;
    if (Array.isArray(stored.orders) && stored.orders.length) adminData.orders = stored.orders;
    if (Array.isArray(stored.products) && stored.products.length) adminData.products = stored.products;
    if (Array.isArray(stored.employees) && stored.employees.length) adminData.employees = stored.employees;
    if (Array.isArray(stored.services) && stored.services.length) adminData.services = stored.services;
    if (Array.isArray(stored.gallery) && stored.gallery.length) adminData.gallery = stored.gallery;
    if (Array.isArray(stored.loyaltyPlans) && stored.loyaltyPlans.length) adminData.loyaltyPlans = stored.loyaltyPlans;
    if (Array.isArray(stored.deliveryContracts) && stored.deliveryContracts.length) adminData.deliveryContracts = stored.deliveryContracts;
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    setupAdminSecurity();
    if (isAdminAuthenticated()) {
        loadRealData();
    }
    setupEventListeners();
    initializeDashboard();
    populateProductSelect();
});

// ===== ADMIN SECURITY =====
function setupAdminSecurity() {
    const loginForm = document.getElementById('adminLoginForm');
    const logoutButtons = [
        document.getElementById('adminLogoutBtn'),
        document.getElementById('topbarLogoutBtn')
    ].filter(Boolean);

    if (isAdminAuthenticated()) {
        showAdminPanel();
    } else {
        showAdminLogin();
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }

    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            logoutAdmin();
        });
    });
}

function isAdminAuthenticated() {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

function handleAdminLogin(e) {
    e.preventDefault();

    const accessName = document.getElementById('adminAccessName').value.trim();
    const password = document.getElementById('adminAccessPassword').value;
    const error = document.getElementById('adminLoginError');

    if (STATIC_ADMIN_MODE) {
        if (accessName === ADMIN_ACCESS_NAME && password === ADMIN_ACCESS_PASSWORD) {
            sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
            if (error) error.textContent = '';
            showAdminPanel();
            loadRealData();
        } else {
            if (error) error.textContent = 'Invalid admin credentials.';
        }
        return;
    }

    // Call API for authentication
    fetch('../api/auth.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            action: 'login',
            guard: 'admin',
            email: accessName,
            password: password
        }),
        credentials: 'same-origin' // Include cookies for session
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
            if (error) error.textContent = '';
            showAdminPanel();
            loadRealData(); // Load data from backend
        } else {
            if (error) error.textContent = data.message || 'Login failed.';
        }
    })
    .catch(err => {
        console.error('Login error:', err);
        if (error) error.textContent = 'Network error.';
    });
}

function showAdminPanel() {
    const loginScreen = document.getElementById('adminLoginScreen');
    const adminContainer = document.getElementById('adminContainer');
    const profileName = document.getElementById('adminProfileName');

    if (loginScreen) loginScreen.classList.add('hidden');
    if (adminContainer) adminContainer.classList.remove('admin-locked');
    if (profileName) profileName.textContent = ADMIN_ACCESS_NAME;
}

function showAdminLogin() {
    const loginScreen = document.getElementById('adminLoginScreen');
    const adminContainer = document.getElementById('adminContainer');

    if (loginScreen) loginScreen.classList.remove('hidden');
    if (adminContainer) adminContainer.classList.add('admin-locked');
}

function logoutAdmin() {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    document.getElementById('adminAccessPassword').value = '';
    showAdminLogin();
}

// ===== DATA MANAGEMENT =====
function loadRealData() {
    if (STATIC_ADMIN_MODE) {
        applyStoredAdminData();
        initializeSampleData();
        populateOrdersTable();
        updateDashboard();
        return;
    }

    fetchOrders();
    // Poll for new orders every 10 seconds
    setInterval(fetchOrders, 10000);

    // Fetch products
    fetch('../api/products.php?action=list', { credentials: 'same-origin' })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                adminData.products = data.products;
                saveDataToStorage();
            }
        })
        .catch(err => console.error('Error loading products:', err));

    // For now, keep sample data for other sections
    initializeSampleData();
}

function fetchOrders() {
    if (STATIC_ADMIN_MODE) {
        populateOrdersTable();
        updateDashboard();
        return;
    }

    fetch('../admin/orders/index.php', { credentials: 'same-origin' })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                const newOrders = data.orders.map(order => ({
                    id: order.id,
                    customer: order.customer_name,
                    product: order.items.map(item => item.product_name).join(', '),
                    amount: order.total_amount,
                    status: order.status,
                    date: new Date(order.created_at).toISOString().split('T')[0]
                }));
                // Check if there are new orders
                const currentCount = adminData.orders.length;
                adminData.orders = newOrders;
                if (newOrders.length > currentCount) {
                    // New order arrived, show notification
                    showNewOrderNotification();
                }
                populateOrdersTable();
                updateDashboardStats();
            }
        })
        .catch(err => console.error('Error loading orders:', err));
}

function showNewOrderNotification() {
    // Simple alert for now
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = 'New order received!';
    notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4CAF50; color: white; padding: 10px; border-radius: 5px; z-index: 1000;';
    document.body.appendChild(notification);
    setTimeout(() => document.body.removeChild(notification), 3000);
}

function normalizeAdminData() {
    adminData.products = (adminData.products || []).map((product, index) => ({
        id: product.id || 'PROD' + String(index + 1).padStart(3, '0'),
        name: product.name || 'Untitled Product',
        brand: product.brand || 'LUMIÈRE',
        category: product.category || 'hair',
        price: Number(product.price) || 0,
        oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
        stock: Number(product.stock) || 0,
        img: product.img || product.image || 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=80',
        badge: product.badge || '',
        rating: Number(product.rating) || 5,
        reviews: Number(product.reviews) || 0,
        description: product.description || ''
    }));

    adminData.employees = (adminData.employees || []).map((employee, index) => ({
        id: employee.id || 'EMP' + String(index + 1).padStart(3, '0'),
        name: employee.name || 'Team Member',
        email: employee.email || '',
        phone: employee.phone || '',
        role: employee.role || 'Beauty Specialist',
        specialization: employee.specialization || employee.bio || '',
        photo: employee.photo || employee.img || 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&q=80',
        status: employee.status || 'active'
    }));

    adminData.services = (adminData.services || []).map((service, index) => ({
        id: service.id || 'SERV' + String(index + 1).padStart(3, '0'),
        name: service.name || 'Premium Service',
        desc: service.desc || service.description || '',
        price: service.price || 'UGX 0',
        duration: service.duration || '',
        badge: service.badge || '',
        img: service.img || service.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',
        color: service.color || '#F5ECD7',
        status: service.status || 'active'
    }));

    adminData.gallery = (adminData.gallery || []).map((item, index) => ({
        id: item.id || 'GAL' + String(index + 1).padStart(3, '0'),
        title: item.title || 'Gallery image',
        img: item.img || item.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',
        h: Number(item.h || item.height) || 260,
        status: item.status || 'active'
    }));

    adminData.loyaltyPlans = (adminData.loyaltyPlans || []).map((plan, index) => ({
        id: plan.id || 'PLAN' + String(index + 1).padStart(3, '0'),
        icon: plan.icon || '✦',
        name: plan.name || 'Member Plan',
        price: plan.price || 'Free',
        points: plan.points || '',
        perks: Array.isArray(plan.perks) ? plan.perks : String(plan.perks || '').split('\n').filter(Boolean),
        featured: !!plan.featured
    }));

    if (!adminData.services.length) {
        adminData.services = [
            {id:'SERV001',name:'Hair Styling',desc:'From sleek blowouts to elaborate updos, our stylists transform your hair with precision and artistry.',price:'UGX 80,000',duration:'60-120 min',badge:'Popular',img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',color:'#E8D5C4',status:'active'},
            {id:'SERV002',name:'Braiding',desc:'Authentic African braiding styles using premium hair.',price:'UGX 60,000',duration:'90-240 min',badge:'Trending',img:'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=400&q=80',color:'#D4C5B0',status:'active'},
            {id:'SERV003',name:'Luxury Facial',desc:'Customized facial treatments targeting your skin concerns.',price:'UGX 90,000',duration:'60-90 min',badge:'Best Seller',img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80',color:'#F5ECD7',status:'active'}
        ];
    }

    if (!adminData.gallery.length) {
        adminData.gallery = [
            {id:'GAL001',title:'Salon transformation',img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',h:280,status:'active'},
            {id:'GAL002',title:'Protective styling',img:'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=300&q=80',h:200,status:'active'},
            {id:'GAL003',title:'Spa treatment',img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&q=80',h:320,status:'active'}
        ];
    }

    if (!adminData.loyaltyPlans.length) {
        adminData.loyaltyPlans = [
            {id:'PLAN001',icon:'🌸',name:'Rose',price:'Free',points:'0 - 999 points',perks:['5% off services','Birthday treat','Early booking access'],featured:false},
            {id:'PLAN002',icon:'✨',name:'Gold',price:'UGX 50,000 / year',points:'1,000 - 4,999 points',perks:['15% off services','Free monthly facial','Priority styling','Product discounts'],featured:false},
            {id:'PLAN003',icon:'👑',name:'Diamond',price:'UGX 120,000 / year',points:'5,000+ points',perks:['25% off everything','VIP lounge access','Personal stylist','Quarterly gift box'],featured:true}
        ];
    }

    adminData.orders = adminData.orders || [];
    adminData.deliveryContracts = adminData.deliveryContracts || [];
    saveDataToStorage();
}

function saveDataToStorage() {
    localStorage.setItem('lumierAdminData', JSON.stringify(adminData));
    updateDashboard();
}

function initializeSampleData() {
    if (!Array.isArray(adminData.orders) || !adminData.orders.length) {
        adminData.orders = [
            {
                id: '#ORD001',
                customer: 'Sarah Okello',
                phone: '0701234567',
                product: 'Argan Oil Hair Serum',
                quantity: 2,
                amount: 170000,
                status: 'delivered',
                date: '2025-05-10',
                address: 'Kampala, Uganda'
            },
            {
                id: '#ORD002',
                customer: 'Grace Muturi',
                phone: '0702345678',
                product: '24K Gold Face Cream',
                quantity: 1,
                amount: 145000,
                status: 'shipped',
                date: '2025-05-12',
                address: 'Nairobi, Kenya'
            }
        ];
    }

    if (!Array.isArray(adminData.products) || !adminData.products.length) {
        adminData.products = [
            {
                id: 'PROD001',
                name: 'Argan Oil Hair Serum',
                brand: 'LUMIÈRE Pro',
                category: 'hair',
                price: 85000,
                oldPrice: 110000,
                stock: 24,
                img: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=80',
                badge: 'sale',
                rating: 5,
                reviews: 124,
                description: 'Premium hair serum with argan oil'
            },
            {
                id: 'PROD002',
                name: '24K Gold Face Cream',
                brand: 'LUMIÈRE Skin',
                category: 'skin',
                price: 145000,
                oldPrice: null,
                stock: 18,
                img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=300&q=80',
                badge: 'new',
                rating: 5,
                reviews: 87,
                description: 'Luxurious face cream with 24K gold'
            },
            {
                id: 'PROD003',
                name: 'Matte Lip Kit Collection',
                brand: 'LUMIÈRE Color',
                category: 'makeup',
                price: 65000,
                oldPrice: 80000,
                stock: 45,
                img: 'https://images.unsplash.com/photo-1586495777744-4e6232bf2007?w=300&q=80',
                badge: 'sale',
                rating: 4,
                reviews: 203,
                description: 'Matte lip colors for full glam looks'
            },
            {
                id: 'PROD004',
                name: 'HD Lace Front Wig',
                brand: 'LUMIÈRE Hair',
                category: 'wigs',
                price: 380000,
                oldPrice: null,
                stock: 8,
                img: 'https://images.unsplash.com/photo-1522337360788-8c89e6adf883?w=300&q=80',
                badge: 'new',
                rating: 5,
                reviews: 56,
                description: 'Premium lace front wig'
            },
            {
                id: 'PROD005',
                name: 'Brightening Vitamin C Serum',
                brand: 'LUMIÈRE Skin',
                category: 'skin',
                price: 95000,
                oldPrice: null,
                stock: 31,
                img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&q=80',
                badge: '',
                rating: 4,
                reviews: 178,
                description: 'Brightening serum for radiant skin'
            },
            {
                id: 'PROD006',
                name: 'Nail Gel Kit Pro',
                brand: 'LUMIÈRE Nails',
                category: 'nails',
                price: 55000,
                oldPrice: 70000,
                stock: 27,
                img: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&q=80',
                badge: 'sale',
                rating: 4,
                reviews: 92,
                description: 'Professional nail gel kit'
            },
            {
                id: 'PROD007',
                name: 'Rose Quartz Body Scrub',
                brand: 'LUMIÈRE Spa',
                category: 'spa',
                price: 72000,
                oldPrice: null,
                stock: 19,
                img: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=300&q=80',
                badge: 'new',
                rating: 5,
                reviews: 64,
                description: 'Luxury body scrub'
            },
            {
                id: 'PROD008',
                name: 'Curl Defining Cream',
                brand: 'LUMIÈRE Pro',
                category: 'hair',
                price: 48000,
                oldPrice: null,
                stock: 52,
                img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&q=80',
                badge: '',
                rating: 4,
                reviews: 145,
                description: 'Curl cream for defined natural hair'
            }
        ];
    }

    if (!Array.isArray(adminData.employees) || !adminData.employees.length) {
        adminData.employees = [
            {
                id: 'EMP001',
                name: 'Amara Nalwoga',
                role: 'Senior Stylist & Founder',
                email: 'amara@lumiere.com',
                phone: '0701111111',
                specialization: '10+ years of international hair artistry. Certified in Paris & London.',
                photo: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&q=80',
                status: 'active'
            },
            {
                id: 'EMP002',
                name: 'Zara Nakato',
                role: 'Bridal Makeup Specialist',
                email: 'zara@lumiere.com',
                phone: '0702222222',
                specialization: 'Master of flawless bridal looks. 200+ weddings completed across East Africa.',
                photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
                status: 'active'
            },
            {
                id: 'EMP003',
                name: 'Lydia Achieng',
                role: 'Skincare & Spa Therapist',
                email: 'lydia@lumiere.com',
                phone: '0703333333',
                specialization: 'Licensed aesthetician specializing in African skin tones and advanced facials.',
                photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80',
                status: 'active'
            },
            {
                id: 'EMP004',
                name: 'Emmanuel Ssali',
                role: 'Nail Art Director',
                email: 'emmanuel@lumiere.com',
                phone: '0704444444',
                specialization: 'Award-winning nail technician with expertise in 3D art and gel extensions.',
                photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80',
                status: 'active'
            }
        ];
    }

    if (!Array.isArray(adminData.services) || !adminData.services.length) {
        adminData.services = [
            {id:'SERV001',name:'Hair Styling',desc:'From sleek blowouts to elaborate updos, our stylists transform your hair with precision and artistry.',price:'UGX 80,000',duration:'60-120 min',badge:'Popular',img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',color:'#E8D5C4',status:'active'},
            {id:'SERV002',name:'Braiding',desc:'Authentic African braiding styles using premium hair.',price:'UGX 60,000',duration:'90-240 min',badge:'Trending',img:'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=400&q=80',color:'#D4C5B0',status:'active'},
            {id:'SERV003',name:'Luxury Facial',desc:'Customized facial treatments targeting your skin concerns.',price:'UGX 90,000',duration:'60-90 min',badge:'Best Seller',img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80',color:'#F5ECD7',status:'active'}
        ];
    }

    if (!Array.isArray(adminData.gallery) || !adminData.gallery.length) {
        adminData.gallery = [
            {id:'GAL001',title:'Salon transformation',img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',h:280,status:'active'},
            {id:'GAL002',title:'Protective styling',img:'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=300&q=80',h:200,status:'active'},
            {id:'GAL003',title:'Spa treatment',img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&q=80',h:320,status:'active'}
        ];
    }

    if (!Array.isArray(adminData.loyaltyPlans) || !adminData.loyaltyPlans.length) {
        adminData.loyaltyPlans = [
            {id:'PLAN001',icon:'🌸',name:'Rose',price:'Free',points:'0 - 999 points',perks:['5% off services','Birthday treat','Early booking access'],featured:false},
            {id:'PLAN002',icon:'✨',name:'Gold',price:'UGX 50,000 / year',points:'1,000 - 4,999 points',perks:['15% off services','Free monthly facial','Priority styling','Product discounts'],featured:false},
            {id:'PLAN003',icon:'👑',name:'Diamond',price:'UGX 120,000 / year',points:'5,000+ points',perks:['25% off everything','VIP lounge access','Personal stylist','Quarterly gift box'],featured:true}
        ];
    }

    if (!Array.isArray(adminData.deliveryContracts) || !adminData.deliveryContracts.length) {
        adminData.deliveryContracts = [
            {
                id: 'DEL001',
                companyName: 'FastCourier Uganda',
                contactPerson: 'John Kyalo',
                email: 'john@fastcourier.com',
                phone: '0703333333',
                serviceArea: 'Kampala & Surroundings',
                rate: 5000,
                startDate: '2025-01-01',
                endDate: '2025-12-31',
                status: 'active'
            }
        ];
    }

    saveDataToStorage();
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            const section = this.getAttribute('data-section');
            if (section) {
                e.preventDefault();
                switchSection(section);
            }
        });
    });

    // Modal buttons
    document.getElementById('addOrderBtn').addEventListener('click', () => openModal('orderModal'));
    document.getElementById('addProductBtn').addEventListener('click', () => openModal('productModal'));
    document.getElementById('addServiceBtn').addEventListener('click', () => openModal('serviceModal'));
    document.getElementById('addGalleryBtn').addEventListener('click', () => openModal('galleryModal'));
    document.getElementById('addLoyaltyBtn').addEventListener('click', () => openModal('loyaltyModal'));
    document.getElementById('addEmployeeBtn').addEventListener('click', () => openModal('employeeModal'));
    document.getElementById('addDeliveryBtn').addEventListener('click', () => openModal('deliveryModal'));

    // Form submissions
    document.getElementById('orderForm').addEventListener('submit', saveOrder);
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('serviceForm').addEventListener('submit', saveService);
    document.getElementById('galleryForm').addEventListener('submit', saveGalleryItem);
    document.getElementById('loyaltyForm').addEventListener('submit', saveLoyaltyPlan);
    document.getElementById('employeeForm').addEventListener('submit', saveEmployee);
    document.getElementById('deliveryForm').addEventListener('submit', saveDelivery);

    // Filters
    document.getElementById('orderStatusFilter').addEventListener('change', filterOrders);
    document.getElementById('productCategoryFilter').addEventListener('change', filterProducts);

    // Settings
    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    document.getElementById('exportDataBtn').addEventListener('click', exportData);

    // Search
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Image uploads
    document.getElementById('productImageFile').addEventListener('change', (e) => handleImageUpload(e, 'productImage', 'productImagePreview'));
    document.getElementById('employeePhotoFile').addEventListener('change', (e) => handleImageUpload(e, 'employeePhoto', 'employeePhotoPreview'));
    document.getElementById('serviceImageFile').addEventListener('change', (e) => handleImageUpload(e, 'serviceImage', 'serviceImagePreview'));
    document.getElementById('galleryImageFile').addEventListener('change', (e) => handleImageUpload(e, 'galleryImage', 'galleryImagePreview'));
    document.getElementById('productImage').addEventListener('input', () => updateImagePreview('productImage', 'productImagePreview'));
    document.getElementById('employeePhoto').addEventListener('input', () => updateImagePreview('employeePhoto', 'employeePhotoPreview'));
    document.getElementById('serviceImage').addEventListener('input', () => updateImagePreview('serviceImage', 'serviceImagePreview'));
    document.getElementById('galleryImage').addEventListener('input', () => updateImagePreview('galleryImage', 'galleryImagePreview'));

    // Modal close buttons
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
}

// ===== SECTION SWITCHING =====
function switchSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active from nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected section
    const section = document.getElementById(sectionName + '-section');
    if (section) {
        section.classList.add('active');
    }

    // Mark nav item as active
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        orders: 'Orders Management',
        products: 'Product Management',
        services: 'Premium Services',
        gallery: 'Gallery Management',
        loyalty: 'Member Club Plans',
        employees: 'Employee Management',
        deliveries: 'Delivery Contracts',
        settings: 'System Settings'
    };
    document.querySelector('.page-title').textContent = titles[sectionName] || 'Admin Panel';

    // Populate tables when switching sections
    if (sectionName === 'orders') populateOrdersTable();
    if (sectionName === 'products') populateProductsTable();
    if (sectionName === 'services') populateServicesTable();
    if (sectionName === 'gallery') populateGalleryTable();
    if (sectionName === 'loyalty') populateLoyaltyTable();
    if (sectionName === 'employees') populateEmployeesTable();
    if (sectionName === 'deliveries') populateDeliveriesTable();
}

// ===== DASHBOARD =====
function initializeDashboard() {
    switchSection('dashboard');
    updateDashboard();
}

function updateDashboard() {
    document.getElementById('totalOrdersCount').textContent = adminData.orders.length;
    document.getElementById('totalProductsCount').textContent = adminData.products.length;
    document.getElementById('totalEmployeesCount').textContent = adminData.employees.length;
    document.getElementById('totalDeliveriesCount').textContent = adminData.deliveryContracts.length;
    populateRecentOrders();
}

function populateRecentOrders() {
    const tbody = document.getElementById('recentOrdersTable');
    tbody.innerHTML = '';
    
    const recentOrders = adminData.orders.slice(-5).reverse();
    
    recentOrders.forEach(order => {
        const row = `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td>UGX ${order.amount.toLocaleString()}</td>
                <td><span class="status-badge status-${order.status}">${capitalize(order.status)}</span></td>
                <td>${order.date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-view" onclick="viewOrderDetails('${order.id}')">View</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// ===== ORDERS MANAGEMENT =====
function populateOrdersTable() {
    const tbody = document.getElementById('ordersTable');
    tbody.innerHTML = '';
    
    adminData.orders.forEach(order => {
        const row = `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td>UGX ${order.amount.toLocaleString()}</td>
                <td><span class="status-badge status-${order.status}">${capitalize(order.status)}</span></td>
                <td>${order.date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editOrder('${order.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteOrder('${order.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function saveOrder(e) {
    e.preventDefault();
    
    const orderId = document.getElementById('orderId').value;
    const newOrder = {
        id: orderId || '#ORD' + String(adminData.orders.length + 1).padStart(3, '0'),
        customer: document.getElementById('orderCustomerName').value,
        phone: document.getElementById('orderCustomerPhone').value,
        product: document.getElementById('orderProduct').value,
        quantity: parseInt(document.getElementById('orderQuantity').value),
        amount: parseInt(document.getElementById('orderProduct').value.split(' - ')[1]) || 0,
        status: document.getElementById('orderStatus').value,
        date: new Date().toISOString().split('T')[0],
        address: document.getElementById('orderAddress').value
    };

    if (orderId) {
        // Update existing order
        const index = adminData.orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
            adminData.orders[index] = { ...adminData.orders[index], ...newOrder };
        }
    } else {
        // Add new order
        adminData.orders.push(newOrder);
    }

    saveDataToStorage();
    closeModal('orderModal');
    populateOrdersTable();
    alert('Order saved successfully!');
}

function editOrder(orderId) {
    const order = adminData.orders.find(o => o.id === orderId);
    if (order) {
        document.getElementById('orderId').value = order.id;
        document.getElementById('orderCustomerName').value = order.customer;
        document.getElementById('orderCustomerPhone').value = order.phone;
        document.getElementById('orderProduct').value = order.product;
        document.getElementById('orderQuantity').value = order.quantity;
        document.getElementById('orderStatus').value = order.status;
        document.getElementById('orderAddress').value = order.address;
        openModal('orderModal');
    }
}

function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        adminData.orders = adminData.orders.filter(o => o.id !== orderId);
        saveDataToStorage();
        populateOrdersTable();
    }
}

function viewOrderDetails(orderId) {
    const order = adminData.orders.find(o => o.id === orderId);
    if (order) {
        alert(`
Order ID: ${order.id}
Customer: ${order.customer}
Phone: ${order.phone}
Product: ${order.product}
Quantity: ${order.quantity}
Amount: UGX ${order.amount.toLocaleString()}
Status: ${order.status}
Delivery Address: ${order.address}
        `);
    }
}

function filterOrders() {
    const status = document.getElementById('orderStatusFilter').value;
    const tbody = document.getElementById('ordersTable');
    tbody.innerHTML = '';
    
    const filtered = status ? adminData.orders.filter(o => o.status === status) : adminData.orders;
    
    filtered.forEach(order => {
        const row = `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td>UGX ${order.amount.toLocaleString()}</td>
                <td><span class="status-badge status-${order.status}">${capitalize(order.status)}</span></td>
                <td>${order.date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editOrder('${order.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteOrder('${order.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// ===== PRODUCTS MANAGEMENT =====
function populateProductsTable() {
    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = '';
    
    adminData.products.forEach(product => {
        const status = product.stock > 10 ? 'In Stock' : 'Low Stock';
        const statusClass = product.stock > 10 ? 'status-active' : 'status-pending';
        
        const row = `
            <tr>
                <td><div class="table-thumb" style="background-image:url('${product.img || product.image || ''}')"></div></td>
                <td>${product.name}</td>
                <td>${product.brand || 'LUMIÈRE'}</td>
                <td>${capitalize(product.category)}</td>
                <td>UGX ${product.price.toLocaleString()}</td>
                <td>${product.stock}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteProduct('${product.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function populateProductSelect() {
    const select = document.getElementById('orderProduct');
    select.innerHTML = '<option value="">Select Product</option>';
    adminData.products.forEach(product => {
        const option = document.createElement('option');
        option.value = product.name + ' - ' + product.price;
        option.textContent = `${product.name} (UGX ${product.price.toLocaleString()})`;
        select.appendChild(option);
    });
}

function saveProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const existingProduct = adminData.products.find(p => p.id === productId) || {};
    const newProduct = {
        id: productId || 'PROD' + String(adminData.products.length + 1).padStart(3, '0'),
        name: document.getElementById('productName').value,
        brand: document.getElementById('productBrand').value || 'LUMIÈRE',
        category: document.getElementById('productCategory').value,
        price: parseInt(document.getElementById('productPrice').value),
        oldPrice: document.getElementById('productOldPrice').value ? parseInt(document.getElementById('productOldPrice').value) : null,
        stock: parseInt(document.getElementById('productStock').value),
        img: document.getElementById('productImage').value || 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=80',
        badge: document.getElementById('productBadge').value,
        rating: existingProduct.rating || 5,
        reviews: existingProduct.reviews || 0,
        description: document.getElementById('productDescription').value
    };

    if (productId) {
        const index = adminData.products.findIndex(p => p.id === productId);
        if (index !== -1) {
            adminData.products[index] = { ...adminData.products[index], ...newProduct };
        }
    } else {
        adminData.products.push(newProduct);
    }

    saveDataToStorage();
    closeModal('productModal');
    populateProductsTable();
    populateProductSelect();
    alert('Product saved successfully!');
}

function editProduct(productId) {
    const product = adminData.products.find(p => p.id === productId);
    if (product) {
        openModal('productModal');
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productBrand').value = product.brand || '';
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productOldPrice').value = product.oldPrice || '';
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productImage').value = product.img || product.image || '';
        document.getElementById('productBadge').value = product.badge || '';
        document.getElementById('productDescription').value = product.description;
        updateImagePreview('productImage', 'productImagePreview');
    }
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        adminData.products = adminData.products.filter(p => p.id !== productId);
        saveDataToStorage();
        populateProductsTable();
        populateProductSelect();
    }
}

function filterProducts() {
    const category = document.getElementById('productCategoryFilter').value;
    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = '';
    
    const filtered = category ? adminData.products.filter(p => p.category === category) : adminData.products;
    
    filtered.forEach(product => {
        const status = product.stock > 10 ? 'In Stock' : 'Low Stock';
        const statusClass = product.stock > 10 ? 'status-active' : 'status-pending';
        
        const row = `
            <tr>
                <td><div class="table-thumb" style="background-image:url('${product.img || product.image || ''}')"></div></td>
                <td>${product.name}</td>
                <td>${product.brand || 'LUMIÈRE'}</td>
                <td>${capitalize(product.category)}</td>
                <td>UGX ${product.price.toLocaleString()}</td>
                <td>${product.stock}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteProduct('${product.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// ===== EMPLOYEES MANAGEMENT =====
function populateEmployeesTable() {
    const tbody = document.getElementById('employeesTable');
    tbody.innerHTML = '';
    
    adminData.employees.forEach(employee => {
        const row = `
            <tr>
                <td><div class="table-thumb" style="background-image:url('${employee.photo || employee.img || ''}')"></div></td>
                <td>${employee.name}</td>
                <td>${employee.role}</td>
                <td>${employee.specialization}</td>
                <td><span class="status-badge status-${employee.status}">${capitalize(employee.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editEmployee('${employee.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteEmployee('${employee.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function saveEmployee(e) {
    e.preventDefault();
    
    const employeeId = document.getElementById('employeeId').value;
    const newEmployee = {
        id: employeeId || 'EMP' + String(adminData.employees.length + 1).padStart(3, '0'),
        name: document.getElementById('employeeName').value,
        email: document.getElementById('employeeEmail').value,
        phone: document.getElementById('employeePhone').value,
        role: document.getElementById('employeeRole').value,
        specialization: document.getElementById('employeeSpecialization').value,
        photo: document.getElementById('employeePhoto').value || 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&q=80',
        status: document.getElementById('employeeStatus').value
    };

    if (employeeId) {
        const index = adminData.employees.findIndex(e => e.id === employeeId);
        if (index !== -1) {
            adminData.employees[index] = { ...adminData.employees[index], ...newEmployee };
        }
    } else {
        adminData.employees.push(newEmployee);
    }

    saveDataToStorage();
    closeModal('employeeModal');
    populateEmployeesTable();
    alert('Employee saved successfully!');
}

function editEmployee(employeeId) {
    const employee = adminData.employees.find(e => e.id === employeeId);
    if (employee) {
        openModal('employeeModal');
        document.getElementById('employeeId').value = employee.id;
        document.getElementById('employeeName').value = employee.name;
        document.getElementById('employeePhoto').value = employee.photo || employee.img || '';
        document.getElementById('employeeEmail').value = employee.email;
        document.getElementById('employeePhone').value = employee.phone;
        document.getElementById('employeeRole').value = employee.role;
        document.getElementById('employeeSpecialization').value = employee.specialization;
        document.getElementById('employeeStatus').value = employee.status;
        updateImagePreview('employeePhoto', 'employeePhotoPreview');
    }
}

function deleteEmployee(employeeId) {
    if (confirm('Are you sure you want to delete this employee?')) {
        adminData.employees = adminData.employees.filter(e => e.id !== employeeId);
        saveDataToStorage();
        populateEmployeesTable();
    }
}

// ===== PREMIUM SERVICES MANAGEMENT =====
function populateServicesTable() {
    const tbody = document.getElementById('servicesTable');
    tbody.innerHTML = '';
    adminData.services.forEach(service => {
        tbody.innerHTML += `
            <tr>
                <td><div class="table-thumb" style="background-image:url('${service.img}')"></div></td>
                <td>${service.name}</td>
                <td>${service.price}</td>
                <td>${service.duration}</td>
                <td>${service.badge || '-'}</td>
                <td><span class="status-badge status-${service.status}">${capitalize(service.status)}</span></td>
                <td><div class="action-buttons"><button class="btn-edit" onclick="editService('${service.id}')">Edit</button><button class="btn-delete" onclick="deleteService('${service.id}')">Delete</button></div></td>
            </tr>`;
    });
}

function saveService(e) {
    e.preventDefault();
    const serviceId = document.getElementById('serviceId').value;
    const service = {
        id: serviceId || 'SERV' + String(adminData.services.length + 1).padStart(3, '0'),
        name: document.getElementById('serviceName').value,
        desc: document.getElementById('serviceDescription').value,
        price: document.getElementById('servicePrice').value,
        duration: document.getElementById('serviceDuration').value,
        badge: document.getElementById('serviceBadge').value,
        color: document.getElementById('serviceColor').value,
        img: document.getElementById('serviceImage').value || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',
        status: document.getElementById('serviceStatus').value
    };
    upsertById(adminData.services, service);
    saveDataToStorage();
    closeModal('serviceModal');
    populateServicesTable();
    alert('Service saved successfully!');
}

function editService(serviceId) {
    const service = adminData.services.find(s => s.id === serviceId);
    if (!service) return;
    openModal('serviceModal');
    document.getElementById('serviceId').value = service.id;
    document.getElementById('serviceName').value = service.name;
    document.getElementById('serviceDescription').value = service.desc;
    document.getElementById('servicePrice').value = service.price;
    document.getElementById('serviceDuration').value = service.duration;
    document.getElementById('serviceBadge').value = service.badge;
    document.getElementById('serviceColor').value = service.color || '#F5ECD7';
    document.getElementById('serviceImage').value = service.img;
    document.getElementById('serviceStatus').value = service.status;
    updateImagePreview('serviceImage', 'serviceImagePreview');
}

function deleteService(serviceId) {
    if (!confirm('Delete this service?')) return;
    adminData.services = adminData.services.filter(s => s.id !== serviceId);
    saveDataToStorage();
    populateServicesTable();
}

// ===== GALLERY MANAGEMENT =====
function populateGalleryTable() {
    const tbody = document.getElementById('galleryTable');
    tbody.innerHTML = '';
    adminData.gallery.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td><div class="table-thumb" style="background-image:url('${item.img}')"></div></td>
                <td>${item.title}</td>
                <td>${item.h}px</td>
                <td><span class="status-badge status-${item.status}">${capitalize(item.status)}</span></td>
                <td><div class="action-buttons"><button class="btn-edit" onclick="editGalleryItem('${item.id}')">Edit</button><button class="btn-delete" onclick="deleteGalleryItem('${item.id}')">Delete</button></div></td>
            </tr>`;
    });
}

function saveGalleryItem(e) {
    e.preventDefault();
    const galleryId = document.getElementById('galleryId').value;
    const item = {
        id: galleryId || 'GAL' + String(adminData.gallery.length + 1).padStart(3, '0'),
        title: document.getElementById('galleryTitle').value || 'Gallery image',
        img: document.getElementById('galleryImage').value || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80',
        h: parseInt(document.getElementById('galleryHeight').value) || 260,
        status: document.getElementById('galleryStatus').value
    };
    upsertById(adminData.gallery, item);
    saveDataToStorage();
    closeModal('galleryModal');
    populateGalleryTable();
    alert('Gallery image saved successfully!');
}

function editGalleryItem(galleryId) {
    const item = adminData.gallery.find(g => g.id === galleryId);
    if (!item) return;
    openModal('galleryModal');
    document.getElementById('galleryId').value = item.id;
    document.getElementById('galleryTitle').value = item.title;
    document.getElementById('galleryImage').value = item.img;
    document.getElementById('galleryHeight').value = item.h;
    document.getElementById('galleryStatus').value = item.status;
    updateImagePreview('galleryImage', 'galleryImagePreview');
}

function deleteGalleryItem(galleryId) {
    if (!confirm('Delete this gallery image?')) return;
    adminData.gallery = adminData.gallery.filter(g => g.id !== galleryId);
    saveDataToStorage();
    populateGalleryTable();
}

// ===== MEMBER PLAN MANAGEMENT =====
function populateLoyaltyTable() {
    const tbody = document.getElementById('loyaltyTable');
    tbody.innerHTML = '';
    adminData.loyaltyPlans.forEach(plan => {
        tbody.innerHTML += `
            <tr>
                <td>${plan.icon} ${plan.name}</td>
                <td>${plan.price}</td>
                <td>${plan.points}</td>
                <td>${plan.featured ? 'Yes' : 'No'}</td>
                <td><div class="action-buttons"><button class="btn-edit" onclick="editLoyaltyPlan('${plan.id}')">Edit</button><button class="btn-delete" onclick="deleteLoyaltyPlan('${plan.id}')">Delete</button></div></td>
            </tr>`;
    });
}

function saveLoyaltyPlan(e) {
    e.preventDefault();
    const loyaltyId = document.getElementById('loyaltyId').value;
    const plan = {
        id: loyaltyId || 'PLAN' + String(adminData.loyaltyPlans.length + 1).padStart(3, '0'),
        icon: document.getElementById('loyaltyIcon').value || '✦',
        name: document.getElementById('loyaltyName').value,
        price: document.getElementById('loyaltyPrice').value,
        points: document.getElementById('loyaltyPoints').value,
        perks: document.getElementById('loyaltyPerks').value.split('\n').map(p => p.trim()).filter(Boolean),
        featured: document.getElementById('loyaltyFeatured').value === 'true'
    };
    upsertById(adminData.loyaltyPlans, plan);
    saveDataToStorage();
    closeModal('loyaltyModal');
    populateLoyaltyTable();
    alert('Member plan saved successfully!');
}

function editLoyaltyPlan(loyaltyId) {
    const plan = adminData.loyaltyPlans.find(p => p.id === loyaltyId);
    if (!plan) return;
    openModal('loyaltyModal');
    document.getElementById('loyaltyId').value = plan.id;
    document.getElementById('loyaltyIcon').value = plan.icon;
    document.getElementById('loyaltyName').value = plan.name;
    document.getElementById('loyaltyPrice').value = plan.price;
    document.getElementById('loyaltyPoints').value = plan.points;
    document.getElementById('loyaltyPerks').value = plan.perks.join('\n');
    document.getElementById('loyaltyFeatured').value = String(!!plan.featured);
}

function deleteLoyaltyPlan(loyaltyId) {
    if (!confirm('Delete this member plan?')) return;
    adminData.loyaltyPlans = adminData.loyaltyPlans.filter(p => p.id !== loyaltyId);
    saveDataToStorage();
    populateLoyaltyTable();
}

// ===== DELIVERY CONTRACTS MANAGEMENT =====
function populateDeliveriesTable() {
    const tbody = document.getElementById('deliveriesTable');
    tbody.innerHTML = '';
    
    adminData.deliveryContracts.forEach(contract => {
        const row = `
            <tr>
                <td>${contract.companyName}</td>
                <td>${contract.contactPerson}</td>
                <td>${contract.phone}</td>
                <td>${contract.email}</td>
                <td>${contract.serviceArea}</td>
                <td><span class="status-badge status-${contract.status}">${capitalize(contract.status)}</span></td>
                <td>${contract.startDate}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editDelivery('${contract.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteDelivery('${contract.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function saveDelivery(e) {
    e.preventDefault();
    
    const deliveryId = document.getElementById('deliveryId').value;
    const newDelivery = {
        id: deliveryId || 'DEL' + String(adminData.deliveryContracts.length + 1).padStart(3, '0'),
        companyName: document.getElementById('deliveryCompanyName').value,
        contactPerson: document.getElementById('deliveryContactPerson').value,
        email: document.getElementById('deliveryEmail').value,
        phone: document.getElementById('deliveryPhone').value,
        serviceArea: document.getElementById('deliveryServiceArea').value,
        rate: parseInt(document.getElementById('deliveryRate').value),
        startDate: document.getElementById('deliveryStartDate').value,
        endDate: document.getElementById('deliveryEndDate').value,
        status: document.getElementById('deliveryStatus').value
    };

    if (deliveryId) {
        const index = adminData.deliveryContracts.findIndex(d => d.id === deliveryId);
        if (index !== -1) {
            adminData.deliveryContracts[index] = { ...adminData.deliveryContracts[index], ...newDelivery };
        }
    } else {
        adminData.deliveryContracts.push(newDelivery);
    }

    saveDataToStorage();
    closeModal('deliveryModal');
    populateDeliveriesTable();
    alert('Delivery contract saved successfully!');
}

function editDelivery(deliveryId) {
    const contract = adminData.deliveryContracts.find(d => d.id === deliveryId);
    if (contract) {
        document.getElementById('deliveryId').value = contract.id;
        document.getElementById('deliveryCompanyName').value = contract.companyName;
        document.getElementById('deliveryContactPerson').value = contract.contactPerson;
        document.getElementById('deliveryEmail').value = contract.email;
        document.getElementById('deliveryPhone').value = contract.phone;
        document.getElementById('deliveryServiceArea').value = contract.serviceArea;
        document.getElementById('deliveryRate').value = contract.rate;
        document.getElementById('deliveryStartDate').value = contract.startDate;
        document.getElementById('deliveryEndDate').value = contract.endDate;
        document.getElementById('deliveryStatus').value = contract.status;
        openModal('deliveryModal');
    }
}

function deleteDelivery(deliveryId) {
    if (confirm('Are you sure you want to delete this contract?')) {
        adminData.deliveryContracts = adminData.deliveryContracts.filter(d => d.id !== deliveryId);
        saveDataToStorage();
        populateDeliveriesTable();
    }
}

// ===== SETTINGS =====
function saveSettings() {
    const settings = {
        businessName: document.getElementById('businessName').value,
        businessEmail: document.getElementById('businessEmail').value,
        businessPhone: document.getElementById('businessPhone').value,
        currency: document.getElementById('currency').value
    };
    localStorage.setItem('lumierSettings', JSON.stringify(settings));
    alert('Settings saved successfully!');
}

function loadSettings() {
    const settings = localStorage.getItem('lumierSettings');
    if (settings) {
        const data = JSON.parse(settings);
        document.getElementById('businessName').value = data.businessName || '';
        document.getElementById('businessEmail').value = data.businessEmail || '';
        document.getElementById('businessPhone').value = data.businessPhone || '';
        document.getElementById('currency').value = data.currency || 'UGX';
    }
}

// ===== EXPORT DATA =====
function exportData() {
    const dataStr = JSON.stringify(adminData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lumiere_admin_data_' + new Date().toISOString().split('T')[0] + '.json';
    link.click();
    alert('Data exported successfully!');
}

// ===== MODAL FUNCTIONS =====
function openModal(modalId) {
    // Reset form if it exists
    const form = document.querySelector(`#${modalId} form`);
    if (form) form.reset();
    clearImagePreviews(modalId);
    
    // Clear IDs
    document.getElementById(modalId).querySelector('input[type="hidden"]').value = '';
    
    document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

function handleImageUpload(event, targetInputId, previewId) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function() {
        document.getElementById(targetInputId).value = reader.result;
        updateImagePreview(targetInputId, previewId);
    };
    reader.readAsDataURL(file);
}

function updateImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if (!input || !preview) return;

    if (input.value) {
        preview.style.backgroundImage = `url('${input.value}')`;
        preview.style.display = 'block';
    } else {
        preview.style.backgroundImage = '';
        preview.style.display = 'none';
    }
}

function clearImagePreviews(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.querySelectorAll('.image-preview').forEach(preview => {
        preview.style.backgroundImage = '';
        preview.style.display = 'none';
    });
}

// ===== SEARCH FUNCTIONALITY =====
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    // Search in all visible tables
    document.querySelectorAll('table tbody tr').forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// ===== UTILITY FUNCTIONS =====
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function upsertById(collection, item) {
    const index = collection.findIndex(existing => existing.id === item.id);
    if (index === -1) {
        collection.push(item);
    } else {
        collection[index] = { ...collection[index], ...item };
    }
}

// ===== LOAD SETTINGS ON PAGE LOAD =====
window.addEventListener('load', loadSettings);
