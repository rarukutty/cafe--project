const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../models/db');

router.get('/', (req, res) => {
  const coupons = readData('coupons.json');
  res.json(coupons);
});

router.get('/validate/:code', (req, res) => {
  const coupons = readData('coupons.json');
  const coupon = coupons.find(c => c.code === req.params.code && c.active);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid coupon' });
  }
  res.json(coupon);
});

router.post('/', (req, res) => {
  const coupons = readData('coupons.json');
  const newCoupon = {
    id: coupons.length + 1,
    ...req.body,
    active: true
  };
  coupons.push(newCoupon);
  writeData('coupons.json', coupons);
  res.json(newCoupon);
});

router.put('/:id', (req, res) => {
  const coupons = readData('coupons.json');
  const index = coupons.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Coupon not found' });
  }
  coupons[index] = { ...coupons[index], ...req.body };
  writeData('coupons.json', coupons);
  res.json(coupons[index]);
});

router.delete('/:id', (req, res) => {
  const coupons = readData('coupons.json');
  const index = coupons.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Coupon not found' });
  }
  coupons.splice(index, 1);
  writeData('coupons.json', coupons);
  res.json({ message: 'Coupon deleted' });
});

module.exports = router;
