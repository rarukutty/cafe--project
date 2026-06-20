const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../models/db');

router.get('/', (req, res) => {
  const tables = readData('tables.json');
  res.json(tables);
});

router.get('/:id', (req, res) => {
  const tables = readData('tables.json');
  const table = tables.find(t => t.id === parseInt(req.params.id));
  if (!table) {
    return res.status(404).json({ error: 'Table not found' });
  }
  res.json(table);
});

router.get('/qr/:code', (req, res) => {
  const tables = readData('tables.json');
  const table = tables.find(t => t.qrCode === req.params.code);
  if (!table) {
    return res.status(404).json({ error: 'Table not found' });
  }
  res.json(table);
});

router.post('/', (req, res) => {
  const tables = readData('tables.json');
  const newTable = {
    id: tables.length + 1,
    qrCode: uuidv4().substring(0, 8).toUpperCase(),
    ...req.body
  };
  tables.push(newTable);
  writeData('tables.json', tables);
  res.json(newTable);
});

router.put('/:id', (req, res) => {
  const tables = readData('tables.json');
  const index = tables.findIndex(t => t.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Table not found' });
  }
  tables[index] = { ...tables[index], ...req.body };
  writeData('tables.json', tables);
  res.json(tables[index]);
});

router.delete('/:id', (req, res) => {
  const tables = readData('tables.json');
  const index = tables.findIndex(t => t.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Table not found' });
  }
  tables.splice(index, 1);
  writeData('tables.json', tables);
  res.json({ message: 'Table deleted' });
});

module.exports = router;
