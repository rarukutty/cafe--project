const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../models/db');

router.get('/', (req, res) => {
  const orders = readData('orders.json');
  res.json(orders);
});

router.get('/:id', (req, res) => {
  const orders = readData('orders.json');
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

router.get('/table/:tableId', (req, res) => {
  const orders = readData('orders.json');
  const tableOrders = orders.filter(o => o.tableId === parseInt(req.params.tableId) && o.status !== 'completed');
  res.json(tableOrders);
});

router.post('/', (req, res) => {
  const orders = readData('orders.json');
  const newOrder = {
    id: uuidv4(),
    status: 'pending',
    items: req.body.items,
    tableId: req.body.tableId,
    total: req.body.total,
    subtotal: req.body.subtotal,
    tax: req.body.tax,
    discount: req.body.discount || 0,
    coupon: req.body.coupon || null,
    paymentMethod: req.body.paymentMethod || null,
    paymentStatus: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  orders.push(newOrder);
  writeData('orders.json', orders);
  
  // Update table status
  const tables = readData('tables.json');
  const tableIndex = tables.findIndex(t => t.id === parseInt(req.body.tableId));
  if (tableIndex !== -1) {
    tables[tableIndex].status = 'occupied';
    writeData('tables.json', tables);
  }
  
  res.json(newOrder);
});

router.put('/:id', (req, res) => {
  const orders = readData('orders.json');
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  orders[index] = { ...orders[index], ...req.body, updatedAt: new Date().toISOString() };
  writeData('orders.json', orders);
  res.json(orders[index]);
});

router.put('/:id/status', (req, res) => {
  const orders = readData('orders.json');
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  orders[index].status = req.body.status;
  orders[index].updatedAt = new Date().toISOString();
  
  if (req.body.status === 'completed') {
    const tables = readData('tables.json');
    const tableIndex = tables.findIndex(t => t.id === orders[index].tableId);
    if (tableIndex !== -1) {
      tables[tableIndex].status = 'free';
      writeData('tables.json', tables);
    }
  }
  
  writeData('orders.json', orders);
  res.json(orders[index]);
});

router.put('/:id/payment', (req, res) => {
  const orders = readData('orders.json');
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  orders[index].paymentMethod = req.body.paymentMethod;
  orders[index].paymentStatus = 'paid';
  orders[index].updatedAt = new Date().toISOString();
  writeData('orders.json', orders);
  res.json(orders[index]);
});

router.delete('/:id', (req, res) => {
  const orders = readData('orders.json');
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  orders.splice(index, 1);
  writeData('orders.json', orders);
  res.json({ message: 'Order deleted' });
});

module.exports = router;
