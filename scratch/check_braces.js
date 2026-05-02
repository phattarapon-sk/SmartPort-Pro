const fs = require('fs');
const content = fs.readFileSync('src/app/globals.css', 'utf8');
let depth = 0;
const lines = content.split('\n');
lines.forEach((line, i) => {
  const opens = (line.match(/{/g) || []).length;
  const closes = (line.match(/}/g) || []).length;
  depth += opens - closes;
  if (depth < 0) {
    console.log(`Mismatch at line ${i + 1}: depth ${depth}`);
    depth = 0;
  }
});
console.log(`Final depth: ${depth}`);
