const API_BASE = 'http://localhost:3000/api';

let orders = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    setInterval(loadOrders, 2000); // Poll every 2 seconds
});

async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders`);
        orders = await response.json();
        renderOrders();
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function filterOrders(status) {
    currentFilter = status;
    
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('bg-[#F97316]', 'text-white');
        tab.classList.add('bg-[#1E293B]', 'text-[#94A3B8]');
    });
    event.target.classList.remove('bg-[#1E293B]', 'text-[#94A3B8]');
    event.target.classList.add('bg-[#F97316]', 'text-white');
    
    renderOrders();
}

function renderOrders() {
    const grid = document.getElementById('ordersGrid');
    
    let filteredOrders = orders;
    if (currentFilter !== 'all') {
        filteredOrders = orders.filter(o => o.status === currentFilter);
    }
    
    // Sort by status (pending first) and time
    filteredOrders.sort((a, b) => {
        const statusOrder = { pending: 0, preparing: 1, completed: 2 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
            return statusOrder[a.status] - statusOrder[b.status];
        }
        return new Date(a.createdAt) - new Date(b.createdAt);
    });
    
    if (filteredOrders.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-center text-[#94A3B8] py-12"><p class="text-lg">No orders</p></div>';
        return;
    }
    
    grid.innerHTML = filteredOrders.map(order => `
        <div class="kitchen-ticket bg-[#1E293B] p-4 rounded-xl border border-[#334155] ${order.status === 'completed' ? 'opacity-50' : ''}" data-order-id="${order.id}">
            <div class="flex items-center justify-between mb-4">
                <div>
                    <span class="text-xl font-bold text-white">#${order.id.substring(0, 8).toUpperCase()}</span>
                    <span class="ml-2 text-[#94A3B8] text-sm">Table ${order.tableId}</span>
                </div>
                <span class="badge ${getStatusBadgeClass(order.status)} text-xs">${order.status}</span>
            </div>
            
            <div class="space-y-2 mb-4">
                ${order.items.map(item => `
                    <div class="order-item flex items-center justify-between p-2 bg-[#0F172A] rounded-lg ${item.completed ? 'opacity-50 line-through' : ''}" data-item-id="${item.productId}">
                        <div class="flex items-center gap-2">
                            <span class="font-semibold text-white text-sm">${item.quantity}x</span>
                            <span class="text-[#94A3B8] text-sm">${item.name}</span>
                        </div>
                        <button onclick="toggleItemComplete('${order.id}', ${item.productId})" class="w-6 h-6 rounded border-2 ${item.completed ? 'bg-[#22C55E] border-[#22C55E]' : 'border-[#475569]'} hover:border-[#22C55E] transition"></button>
                    </div>
                `).join('')}
            </div>
            
            <div class="flex gap-2">
                ${order.status === 'pending' ? `
                    <button onclick="updateOrderStatus('${order.id}', 'preparing')" class="flex-1 bg-[#F97316] text-white py-2 rounded-lg font-semibold text-sm hover:bg-[#EA580C] transition">Start Preparing</button>
                ` : ''}
                ${order.status === 'preparing' ? `
                    <button onclick="updateOrderStatus('${order.id}', 'completed')" class="flex-1 bg-[#22C55E] text-white py-2 rounded-lg font-semibold text-sm hover:bg-[#16A34A] transition">Complete</button>
                ` : ''}
            </div>
            
            <div class="mt-3 pt-3 border-t border-[#334155] text-xs text-[#64748B]">
                ${new Date(order.createdAt).toLocaleTimeString()}
            </div>
        </div>
    `).join('');
}

function getStatusBadgeClass(status) {
    switch (status) {
        case 'pending': return 'badge-warning';
        case 'preparing': return 'badge-info';
        case 'completed': return 'badge-success';
        default: return 'badge-info';
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            loadOrders();
        }
    } catch (error) {
        console.error('Error updating order status:', error);
    }
}

async function toggleItemComplete(orderId, productId) {
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}`);
        const order = await response.json();
        
        const item = order.items.find(i => i.productId === productId);
        if (item) {
            item.completed = !item.completed;
            
            const updateResponse = await fetch(`${API_BASE}/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(order)
            });
            
            if (updateResponse.ok) {
                loadOrders();
            }
        }
    } catch (error) {
        console.error('Error toggling item:', error);
    }
}
