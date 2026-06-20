const API_BASE = 'http://localhost:3000/api';

let products = [];
let categories = [];
let tables = [];
let cart = [];
let selectedTable = null;
let appliedCoupon = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    renderProducts();
    renderCategories();
    renderTables();
});

async function loadData() {
    try {
        const [productsRes, categoriesRes, tablesRes] = await Promise.all([
            fetch(`${API_BASE}/products`),
            fetch(`${API_BASE}/categories`),
            fetch(`${API_BASE}/tables`)
        ]);
        
        products = await productsRes.json();
        categories = await categoriesRes.json();
        tables = await tablesRes.json();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

function renderProducts() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = products.map(product => `
        <div class="product-card card p-4 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] mb-1">${product.name}</h3>
            <p class="text-[#F97316] font-bold">₹${product.price}</p>
        </div>
    `).join('');
}

function renderCategories() {
    const tabsContainer = document.querySelector('.category-tab').parentElement;
    tabsContainer.innerHTML = `
        <button onclick="filterByCategory('')" class="category-tab px-4 py-2 rounded-xl bg-[#F97316] text-white font-semibold whitespace-nowrap">All</button>
        ${categories.map(cat => `
            <button onclick="filterByCategory('${cat.name}')" class="category-tab px-4 py-2 rounded-xl bg-white text-[#0F172A] font-semibold whitespace-nowrap hover:bg-[#F8FAFC]">${cat.name}</button>
        `).join('')}
    `;
}

function renderTables() {
    const select = document.getElementById('tableSelect');
    select.innerHTML = '<option value="">Select Table</option>' + 
        tables.filter(t => t.status === 'free').map(t => 
            `<option value="${t.id}">Table ${t.number} (${t.seats} seats)</option>`
        ).join('');
    
    select.addEventListener('change', (e) => {
        selectedTable = e.target.value ? parseInt(e.target.value) : null;
    });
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
        <div class="product-card card p-4 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] mb-1">${product.name}</h3>
            <p class="text-[#F97316] font-bold">₹${product.price}</p>
        </div>
    `).join('');
}

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(search));
    const grid = document.getElementById('productGrid');
    grid.innerHTML = filtered.map(product => `
        <div class="product-card card p-4 cursor-pointer" onclick="addToCart(${product.id})">
            <div class="aspect-square bg-[#F8FAFC] rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23F8FAFC%22 width=%22100%22 height=%22100%22/><text fill=%22%2364748B%22 font-size=%2214%22 text-anchor=%22middle%22 x=%2250%22 y=%2255%22>${product.name}</text></svg>'">
            </div>
            <h3 class="font-semibold text-[#0F172A] mb-1">${product.name}</h3>
            <p class="text-[#F97316] font-bold">₹${product.price}</p>
        </div>
    `).join('');
}

function addToCart(productId) {
    if (!selectedTable) {
        alert('Please select a table first');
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
    
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    renderCart();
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

function showCashPayment() {
    if (cart.length === 0) {
        alert('Cart is empty');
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
    
    document.getElementById('paymentModalTitle').textContent = 'Cash Payment';
    document.getElementById('paymentModalContent').innerHTML = `
        <div class="space-y-4">
            <div class="text-center mb-4">
                <p class="text-3xl font-bold text-[#0F172A]">₹${total.toFixed(0)}</p>
                <p class="text-[#64748B] text-sm">Total Amount</p>
            </div>
            <div>
                <label class="block text-sm font-semibold text-[#0F172A] mb-2">Amount Received</label>
                <input type="number" id="amountReceived" class="input-field" placeholder="Enter amount" oninput="calculateChange(${total})">
            </div>
            <div class="bg-[#F8FAFC] p-4 rounded-xl">
                <div class="flex justify-between text-sm text-[#64748B]">
                    <span>Change Due</span>
                    <span id="changeDue" class="font-bold text-[#22C55E]">₹0</span>
                </div>
            </div>
            <button onclick="confirmCashPayment(${total})" class="w-full btn-primary py-3">Confirm Payment</button>
        </div>
    `;
    document.getElementById('paymentModal').classList.remove('hidden');
}

function calculateChange(total) {
    const amountReceived = parseFloat(document.getElementById('amountReceived').value) || 0;
    const change = amountReceived - total;
    document.getElementById('changeDue').textContent = `₹${Math.max(0, change).toFixed(0)}`;
}

async function confirmCashPayment(total) {
    const amountReceived = parseFloat(document.getElementById('amountReceived').value) || 0;
    
    if (amountReceived < total) {
        alert('Insufficient amount received');
        return;
    }
    
    await processPayment('cash');
    closePaymentModal();
}

function showCardPayment() {
    if (cart.length === 0) {
        alert('Cart is empty');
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
    
    document.getElementById('paymentModalTitle').textContent = 'Card Payment';
    document.getElementById('paymentModalContent').innerHTML = `
        <div class="space-y-4">
            <div class="text-center mb-4">
                <p class="text-3xl font-bold text-[#0F172A]">₹${total.toFixed(0)}</p>
                <p class="text-[#64748B] text-sm">Total Amount</p>
            </div>
            <div>
                <label class="block text-sm font-semibold text-[#0F172A] mb-2">Cardholder Name</label>
                <input type="text" id="cardholderName" class="input-field" placeholder="Enter cardholder name">
            </div>
            <div>
                <label class="block text-sm font-semibold text-[#0F172A] mb-2">Last 4 Digits</label>
                <input type="text" id="last4Digits" class="input-field" placeholder="****" maxlength="4">
            </div>
            <div>
                <label class="block text-sm font-semibold text-[#0F172A] mb-2">Transaction Reference</label>
                <input type="text" id="transactionRef" class="input-field" placeholder="Transaction ID">
            </div>
            <button onclick="confirmCardPayment(${total})" class="w-full btn-secondary py-3">Process Payment</button>
        </div>
    `;
    document.getElementById('paymentModal').classList.remove('hidden');
}

async function confirmCardPayment(total) {
    const cardholderName = document.getElementById('cardholderName').value;
    const last4Digits = document.getElementById('last4Digits').value;
    const transactionRef = document.getElementById('transactionRef').value;
    
    if (!cardholderName || !last4Digits || !transactionRef) {
        alert('Please fill all card details');
        return;
    }
    
    // Show processing state
    document.getElementById('paymentModalContent').innerHTML = `
        <div class="text-center py-8">
            <div class="w-16 h-16 border-4 border-[#F97316] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p class="text-[#64748B]">Processing payment...</p>
        </div>
    `;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await processPayment('card');
    closePaymentModal();
}

function showUPIQR() {
    if (cart.length === 0) {
        alert('Cart is empty');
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
    const upiId = 'cafe@ybl'; // Configurable UPI ID
    
    document.getElementById('paymentModalTitle').textContent = 'UPI Payment';
    document.getElementById('paymentModalContent').innerHTML = `
        <div class="text-center space-y-4">
            <p class="text-[#64748B] text-sm">Scan QR to pay via UPI</p>
            <div class="bg-white p-6 rounded-xl inline-block shadow-sm">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${upiId}&pn=CafePOS&am=${total}&cu=INR" alt="UPI QR" class="w-48 h-48">
            </div>
            <div>
                <p class="text-3xl font-bold text-[#0F172A]">₹${total.toFixed(0)}</p>
                <p class="text-[#64748B] text-sm">${upiId}</p>
            </div>
            <div id="upiWaitingState" class="bg-[#FEF3C7] p-4 rounded-xl">
                <p class="text-[#D97706] text-sm font-medium">⏳ Waiting for payment...</p>
            </div>
            <button onclick="confirmUPIPayment(${total})" class="w-full bg-[#22C55E] text-white py-3 rounded-xl font-semibold hover:bg-[#16A34A] transition shadow-sm">Payment Received</button>
        </div>
    `;
    document.getElementById('paymentModal').classList.remove('hidden');
}

async function confirmUPIPayment(total) {
    // Show processing state
    document.getElementById('paymentModalContent').innerHTML = `
        <div class="text-center py-8">
            <div class="w-16 h-16 border-4 border-[#22C55E] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p class="text-[#64748B]">Confirming payment...</p>
        </div>
    `;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    await processPayment('upi');
    closePaymentModal();
}

async function processPayment(method) {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    if (!selectedTable) {
        alert('Please select a table');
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
        tableId: selectedTable,
        items: cart,
        subtotal,
        tax,
        discount,
        coupon: appliedCoupon?.code || null,
        total,
        paymentMethod: method
    };
    
    try {
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        
        const createdOrder = await response.json();
        
        if (response.ok) {
            alert('Order placed successfully!');
            cart = [];
            appliedCoupon = null;
            document.getElementById('couponInput').value = '';
            document.getElementById('couponMessage').innerHTML = '';
            renderCart();
            renderTables();
        } else {
            alert('Failed to place order');
        }
    } catch (error) {
        alert('Failed to place order');
    }
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}
