const API_BASE = 'http://localhost:3000/api';

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboard();
    setInterval(loadDashboard, 5000); // Poll every 5 seconds
});

async function loadDashboard() {
    try {
        const [statsRes, salesTrendRes, tablesRes] = await Promise.all([
            fetch(`${API_BASE}/dashboard/stats`),
            fetch(`${API_BASE}/dashboard/sales-trend`),
            fetch(`${API_BASE}/tables`)
        ]);
        
        const stats = await statsRes.json();
        const salesTrend = await salesTrendRes.json();
        const tables = await tablesRes.json();
        
        renderStats(stats);
        renderSalesTrend(salesTrend);
        renderTopProducts(stats.topProducts);
        renderCategoryRevenue(stats.topCategories);
        renderRecentOrders(stats.recentOrders);
        renderActiveTables(tables);
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function renderStats(stats) {
    document.getElementById('totalOrders').textContent = stats.totalOrders;
    document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue.toFixed(0)}`;
    document.getElementById('avgOrderValue').textContent = `₹${stats.averageOrderValue.toFixed(0)}`;
}

function renderActiveTables(tables) {
    const activeTables = tables.filter(t => t.status === 'occupied').length;
    document.getElementById('activeTables').textContent = activeTables;
}

function renderSalesTrend(salesTrend) {
    const chart = document.getElementById('salesChart');
    
    if (salesTrend.length === 0) {
        chart.innerHTML = '<p class="text-[#64748B] text-center w-full">No data</p>';
        return;
    }
    
    const maxValue = Math.max(...salesTrend.map(d => d.revenue));
    
    chart.innerHTML = salesTrend.map(day => {
        const height = maxValue > 0 ? (day.revenue / maxValue) * 100 : 0;
        return `
            <div class="flex-1 flex flex-col items-center gap-2">
                <div class="w-full bg-[#F97316] rounded-t-lg transition-all" style="height: ${height}%"></div>
                <span class="text-xs text-[#64748B]">${new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
        `;
    }).join('');
}

function renderTopProducts(topProducts) {
    const container = document.getElementById('topProducts');
    
    if (topProducts.length === 0) {
        container.innerHTML = '<p class="text-[#64748B] text-center py-4">No data</p>';
        return;
    }
    
    const maxQuantity = Math.max(...topProducts.map(p => p.quantity));
    
    container.innerHTML = topProducts.map((product, index) => `
        <div class="flex items-center gap-4">
            <span class="w-6 h-6 rounded-full bg-[#F97316] text-white text-xs flex items-center justify-center font-semibold">${index + 1}</span>
            <div class="flex-1">
                <div class="flex justify-between mb-1">
                    <span class="font-semibold text-[#0F172A]">${product.name}</span>
                    <span class="text-[#64748B]">${product.quantity} sold</span>
                </div>
                <div class="w-full bg-[#E2E8F0] rounded-full h-2">
                    <div class="bg-[#F97316] h-2 rounded-full" style="width: ${(product.quantity / maxQuantity) * 100}%"></div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCategoryRevenue(topCategories) {
    const container = document.getElementById('categoryChart');
    
    if (topCategories.length === 0) {
        container.innerHTML = '<p class="text-[#64748B] text-center py-4">No data</p>';
        return;
    }
    
    const maxRevenue = Math.max(...topCategories.map(c => c.revenue));
    
    container.innerHTML = topCategories.map(category => `
        <div>
            <div class="flex justify-between mb-1">
                <span class="font-semibold text-[#0F172A]">${category.name}</span>
                <span class="text-[#64748B]">₹${category.revenue.toFixed(0)}</span>
            </div>
            <div class="w-full bg-[#E2E8F0] rounded-full h-2">
                <div class="bg-[#22C55E] h-2 rounded-full" style="width: ${(category.revenue / maxRevenue) * 100}%"></div>
            </div>
        </div>
    `).join('');
}

function renderRecentOrders(recentOrders) {
    const container = document.getElementById('recentOrders');
    
    if (recentOrders.length === 0) {
        container.innerHTML = '<p class="text-[#64748B] text-center py-4">No orders yet</p>';
        return;
    }
    
    container.innerHTML = recentOrders.map(order => `
        <div class="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-lg">
            <div>
                <p class="font-semibold text-[#0F172A]">#${order.id.substring(0, 8).toUpperCase()}</p>
                <p class="text-sm text-[#64748B]">Table ${order.tableId} • ${order.items.length} items</p>
            </div>
            <div class="text-right">
                <p class="font-bold text-[#0F172A]">₹${order.total.toFixed(0)}</p>
                <span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span>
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

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}
