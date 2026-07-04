const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // We want to replace Tailwind's bluish dark grays with our neutral dark theme colors
      let newContent = content
        .replace(/dark:bg-gray-900/g, 'dark:bg-[#111111]')
        .replace(/dark:bg-gray-800/g, 'dark:bg-[#1A1A1A]')
        .replace(/dark:bg-gray-700/g, 'dark:bg-[#2D2D2D]')
        .replace(/dark:border-gray-800/g, 'dark:border-[#2D2D2D]')
        .replace(/dark:border-gray-700/g, 'dark:border-[#2D2D2D]');

      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

replaceInDir(path.join(__dirname, 'components'));
