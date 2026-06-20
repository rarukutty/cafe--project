const API_BASE = 'http://localhost:3000/api';

let order = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    const orderId = window.location.pathname.split('/').pop();
    
    if (orderId) {
        await loadOrder(orderId);
        setInterval(() => loadOrder(orderId), 2000); // Poll every 2 seconds
    }
});

async function loadOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}`);
        order = await response.json();
        
        if (response.ok) {
            renderOrder();
        } else {
            document.getElementById('orderId').textContent = 'Order not found';
        }
    } catch (error) {
        console.error('Error loading order:', error);
    }
}

function renderOrder() {
    document.getElementById('orderId').textContent = `Order #${order.id.substring(0, 8).toUpperCase()}`;
    
    // Status
    const statusCard = document.getElementById('statusCard');
    const statusIcon = document.getElementById('statusIcon');
    const statusText = document.getElementById('statusText');
    const statusDescription = document.getElementById('statusDescription');
    
    switch (order.status) {
        case 'pending':
            statusIcon.className = 'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#F59E0B]/10';
            statusIcon.innerHTML = '<svg class="w-10 h-10 text-[#F59E0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
            statusText.textContent = 'Pending';
            statusDescription.textContent = 'Your order is being processed';
            break;
        case 'preparing':
            statusIcon.className = 'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#3B82F6]/10';
            statusIcon.innerHTML = '<svg class="w-10 h-10 text-[#3B82F6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>';
            statusText.textContent = 'Preparing';
            statusDescription.textContent = 'Your order is being prepared';
            break;
        case 'completed':
            statusIcon.className = 'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#22C55E]/10';
            statusIcon.innerHTML = '<svg class="w-10 h-10 text-[#22C55E]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';
            statusText.textContent = 'Completed';
            statusDescription.textContent = 'Your order is ready';
            break;
        default:
            statusIcon.className = 'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#64748B]/10';
            statusIcon.innerHTML = '<svg class="w-10 h-10 text-[#64748B]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';
            statusText.textContent = 'Unknown';
            statusDescription.textContent = 'Status unknown';
    }
    
    // Items
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = order.items.map(item => `
        <div class="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-lg ${item.completed ? 'opacity-50 line-through' : ''}">
            <div class="flex items-center gap-3">
                <img src="${item.image}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 50 50%22><rect fill=%22%23E2E8F0%22 width=%2250%22 height=%2250%22/></svg>'">
                <div>
                    <h4 class="font-semibold text-[#0F172A]">${item.name}</h4>
                    <p class="text-[#64748B] text-sm">₹${item.price} x ${item.quantity}</p>
                </div>
            </div>
            <span class="font-bold text-[#0F172A]">₹${item.price * item.quantity}</span>
        </div>
    `).join('');
    
    // Summary
    document.getElementById('subtotal').textContent = `₹${order.subtotal.toFixed(0)}`;
    document.getElementById('tax').textContent = `₹${order.tax.toFixed(0)}`;
    document.getElementById('total').textContent = `₹${order.total.toFixed(0)}`;
    
    if (order.discount > 0) {
        document.getElementById('discountRow').style.display = 'flex';
        document.getElementById('discount').textContent = `-₹${order.discount.toFixed(0)}`;
    }
    
    // Payment
    const paymentSection = document.getElementById('paymentSection');
    const thankYouSection = document.getElementById('thankYouSection');
    
    if (order.status === 'completed' && order.paymentStatus === 'paid') {
        paymentSection.classList.add('hidden');
        thankYouSection.classList.remove('hidden');
    } else if (order.status === 'completed' && order.paymentStatus !== 'paid') {
        paymentSection.classList.remove('hidden');
        thankYouSection.classList.add('hidden');
        
        document.getElementById('paymentQR').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=cafe@upi&pn=Cafe&am=${order.total}&cu=INR`;
        document.getElementById('paymentAmount').textContent = `₹${order.total.toFixed(0)}`;
    } else {
        paymentSection.classList.add('hidden');
        thankYouSection.classList.add('hidden');
    }
}
