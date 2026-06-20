const express = require('express');
const router = express.Router();
const { readData } = require('../models/db');

router.get('/stats', (req, res) => {
  const orders = readData('orders.json');
  const products = readData('products.json');
  const categories = readData('categories.json');
  
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  // Top products
  const productSales = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
    });
  });
  
  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, quantity]) => ({ name, quantity }));
  
  // Top categories
  const categoryRevenue = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        categoryRevenue[product.category] = (categoryRevenue[product.category] || 0) + (item.price * item.quantity);
      }
    });
  });
  
  const topCategories = Object.entries(categoryRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, revenue]) => ({ name, revenue }));
  
  // Recent orders
  const recentOrders = orders
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);
  
  res.json({
    totalOrders,
    totalRevenue,
    averageOrderValue,
    topProducts,
    topCategories,
    recentOrders
  });
});

router.get('/sales-trend', (req, res) => {
  const orders = readData('orders.json');
  
  const dailySales = {};
  orders.forEach(order => {
    const date = new Date(order.createdAt).toISOString().split('T')[0];
    dailySales[date] = (dailySales[date] || 0) + (order.total || 0);
  });
  
  const trend = Object.entries(dailySales)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(([date, revenue]) => ({ date, revenue }));
  
  res.json(trend);
});

module.exports = router;
