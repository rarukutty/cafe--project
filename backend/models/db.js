const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../../database');

const readData = (file) => {
  try {
    const data = fs.readFileSync(path.join(dbPath, file), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeData = (file, data) => {
  fs.writeFileSync(path.join(dbPath, file), JSON.stringify(data, null, 2));
};

module.exports = { readData, writeData };
