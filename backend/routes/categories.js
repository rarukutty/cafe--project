const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../models/db');

router.get('/', (req, res) => {
  const categories = readData('categories.json');
  res.json(categories);
});

router.post('/', (req, res) => {
  const categories = readData('categories.json');
  const newCategory = {
    id: categories.length + 1,
    ...req.body
  };
  categories.push(newCategory);
  writeData('categories.json', categories);
  res.json(newCategory);
});

router.put('/:id', (req, res) => {
  const categories = readData('categories.json');
  const index = categories.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  categories[index] = { ...categories[index], ...req.body };
  writeData('categories.json', categories);
  res.json(categories[index]);
});

router.delete('/:id', (req, res) => {
  const categories = readData('categories.json');
  const index = categories.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  categories.splice(index, 1);
  writeData('categories.json', categories);
  res.json({ message: 'Category deleted' });
});

module.exports = router;
