const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../models/db');

router.get('/', (req, res) => {
  const products = readData('products.json');
  res.json(products);
});

router.get('/:id', (req, res) => {
  const products = readData('products.json');
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

router.post('/', (req, res) => {
  const products = readData('products.json');
  const newProduct = {
    id: products.length + 1,
    ...req.body
  };
  products.push(newProduct);
  writeData('products.json', products);
  res.json(newProduct);
});

router.put('/:id', (req, res) => {
  const products = readData('products.json');
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  products[index] = { ...products[index], ...req.body };
  writeData('products.json', products);
  res.json(products[index]);
});

router.delete('/:id', (req, res) => {
  const products = readData('products.json');
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  products.splice(index, 1);
  writeData('products.json', products);
  res.json({ message: 'Product deleted' });
});

module.exports = router;
