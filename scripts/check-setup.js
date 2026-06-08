const fs = require('fs');
const path = require('path');

const requiredDirs = ['data/ocean', 'data/prospeo', 'output', 'src/services'];
console.log('Checking project setup...\n');

for (const dir of requiredDirs) {
  const exists = fs.existsSync(path.join(process.cwd(), dir));
  console.log(`${exists ? 'OK' : 'MISSING'} ${dir}`);
}

console.log('\nTip: put Ocean Excel files in data/ocean and Prospeo txt files in data/prospeo.');
