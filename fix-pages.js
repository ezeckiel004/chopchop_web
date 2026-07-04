const fs = require('fs');
const path = require('path');

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      content = content.replace(/<main\s+style={{[^}]*background:\s*["']#FAFAF8["'][^}]*}}\s*>/g, '<main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">');
      content = content.replace(/<main\s+style={{[^}]*background:\s*["']white["'][^}]*}}\s*>/g, '<main className="min-h-screen bg-white dark:bg-[#1A1A1A]">');
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./app');
console.log('Done fixing pages!');
