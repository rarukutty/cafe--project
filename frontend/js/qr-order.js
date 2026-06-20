const API_BASE = 'http://localhost:3000/api';

let products = [];
let categories = [];
let cart = [];
let tableId = null;
let tableNumber = null;
let appliedCoupon = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = window.location.pathname.split('/').pop();
    
    try {
        const tableResponse = await fetch(`${API_BASE}/tables/qr/${code}`);
        const table = await tableResponse.json();
        
        if (tableResponse.ok) {
            tableId = table.id;
            tableNumber = table.number;
            document.getElementById('tableInfo').textContent = `Table ${tableNumber}`;
        } else {
            document.getElementById('tableInfo').textContent = 'Invalid QR code';
        }
    } catch (error) {
        document.getElementById('tableInfo').textContent = 'Error loading table';
    }
    
    await loadData();
    renderProducts();
    renderCategories();
});

async function loadData() {
    try {
        const [productsRes, categoriesRes] = await Promise.all([
            fetch(`${API_BASE}/products`),
            fetch(`${API_BASE}/categories`)
        ]);
        
        products = await productsRes.json();
        categories = await categoriesRes.json();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

function renderProducts() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = products.map(product => `
        <div class="product-card card p-3 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] text-sm mb-1 truncate">${product.name}</h3>
            <p class="text-[#F97316] font-bold text-sm">₹${product.price}</p>
        </div>
    `).join('');
}

function renderCategories() {
    const tabsContainer = document.querySelector('.category-tab').parentElement;
    tabsContainer.innerHTML = `
        <button onclick="filterByCategory('')" class="category-tab px-4 py-2 rounded-xl bg-[#F97316] text-white font-semibold whitespace-nowrap text-sm">All</button>
        ${categories.map(cat => `
            <button onclick="filterByCategory('${cat.name}')" class="category-tab px-4 py-2 rounded-xl bg-white text-[#0F172A] font-semibold whitespace-nowrap text-sm hover:bg-[#F8FAFC]">${cat.name}</button>
        `).join('')}
    `;
}

function filterByCategory(category) {
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.classList.remove('bg-[#F97316]', 'text-white');
        tab.classList.add('bg-white', 'text-[#0F172A]');
    });
    event.target.classList.remove('bg-white', 'text-[#0F172A]');
    event.target.classList.add('bg-[#F97316]', 'text-white');
    
    const filtered = category ? products.filter(p => p.category === category) : products;
    const grid = document.getElementById('productGrid');
    grid.innerHTML = filtered.map(product => `
        <div class="product-card card p-3 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] text-sm mb-1 truncate">${product.name}</h3>
            <p class="text-[#F97316] font-bold">₹${product.price}</p>
        </div>
    `).join('');
}

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(search));
    const grid = document.getElementById('productGrid');
    grid.innerHTML = filtered.map(product => `
        <div class="product-card card p-3 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] text-sm mb-1 truncate">${product.name}</h3>
            <p class="text-[#F97316] font-bold">₹${product.price}</p>
        </div>
    `).join('');
}

function addToCart(productId) {
    if (!tableId) {
        alert('Invalid table');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            tax: product.tax,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCartButton();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    renderCart();
    updateCartButton();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.productId === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            renderCart();
        }
    }
    updateCartButton();
}

function updateCartButton() {
    const cartButton = document.getElementById('cartButton');
    const cartCount = document.getElementById('cartCount');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (totalItems > 0) {
        cartButton.classList.remove('hidden');
        cartCount.textContent = `${totalItems} item${totalItems > 1 ? 's' : ''}`;
    } else {
        cartButton.classList.add('hidden');
    }
}

function showCart() {
    document.getElementById('cartModal').classList.remove('hidden');
    renderCart();
}

function hideCart() {
    document.getElementById('cartModal').classList.add('hidden');
}

function renderCart() {
    const cartContainer = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<div class="text-center text-[#64748B] py-8"><p>No items in cart</p></div>';
        updateSummary();
        return;
    }
    
    cartContainer.innerHTML = cart.map(item => `
        <div class="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-xl">
            <img src="${item.image}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 50 50%22><rect fill=%22%23E2E8F0%22 width=%2250%22 height=%2250%22/></svg>'">
            <div class="flex-1">
                <h4 class="font-semibold text-[#0F172A] text-sm">${item.name}</h4>
                <p class="text-[#F97316] font-bold text-sm">₹${item.price}</p>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="updateQuantity(${item.productId}, -1)" class="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] font-semibold hover:bg-[#F8FAFC]">-</button>
                <span class="w-8 text-center font-semibold">${item.quantity}</span>
                <button onclick="updateQuantity(${item.productId}, 1)" class="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] font-semibold hover:bg-[#F8FAFC]">+</button>
            </div>
        </div>
    `).join('');
    
    updateSummary();
}

function updateSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = cart.reduce((sum, item) => sum + (item.tax * item.quantity), 0);
    let discount = 0;
    
    if (appliedCoupon) {
        if (appliedCoupon.type === 'percentage') {
            discount = subtotal * (appliedCoupon.value / 100);
        } else {
            discount = appliedCoupon.value;
        }
    }
    
    const total = subtotal + tax - discount;
    
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(0)}`;
    document.getElementById('tax').textContent = `₹${tax.toFixed(0)}`;
    document.getElementById('total').textContent = `₹${total.toFixed(0)}`;
    
    if (discount > 0) {
        document.getElementById('discountRow').style.display = 'flex';
        document.getElementById('discount').textContent = `-₹${discount.toFixed(0)}`;
    } else {
        document.getElementById('discountRow').style.display = 'none';
    }
}

async function applyCoupon() {
    const code = document.getElementById('couponInput').value.toUpperCase();
    
    try {
        const response = await fetch(`${API_BASE}/coupons/validate/${code}`);
        const coupon = await response.json();
        
        if (response.ok) {
            appliedCoupon = coupon;
            document.getElementById('couponMessage').innerHTML = `<span class="text-[#22C55E]">Coupon applied: ${coupon.value}${coupon.type === 'percentage' ? '%' : '₹'} off</span>`;
            updateSummary();
        } else {
            appliedCoupon = null;
            document.getElementById('couponMessage').innerHTML = `<span class="text-[#EF4444]">Invalid coupon</span>`;
            updateSummary();
        }
    } catch (error) {
        appliedCoupon = null;
        document.getElementById('couponMessage').innerHTML = `<span class="text-[#EF4444]">Invalid coupon</span>`;
    }
}

async function placeOrder() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    if (!tableId) {
        alert('Invalid table');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = cart.reduce((sum, item) => sum + (item.tax * item.quantity), 0);
    let discount = 0;
    
    if (appliedCoupon) {
        if (appliedCoupon.type === 'percentage') {
            discount = subtotal * (appliedCoupon.value / 100);
        } else {
            discount = appliedCoupon.value;
        }
    }
    
    const total = subtotal + tax - discount;
    
    const order = {
        tableId,
        items: cart,
        subtotal,
        tax,
        discount,
        coupon: appliedCoupon?.code || null,
        total,
        paymentMethod: null
    };
    
    try {
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        
        const createdOrder = await response.json();
        
        if (response.ok) {
            cart = [];
            appliedCoupon = null;
            document.getElementById('couponInput').value = '';
            document.getElementById('couponMessage').innerHTML = '';
            hideCart();
            updateCartButton();
            
            document.getElementById('orderIdDisplay').textContent = `Order #${createdOrder.id.substring(0, 8).toUpperCase()}`;
            document.getElementById('successModal').classList.remove('hidden');
        } else {
            alert('Failed to place order');
        }
    } catch (error) {
        alert('Failed to place order');
    }
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.add('hidden');
}
