const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'components/admin');
const files = fs.readdirSync(dir).filter(f => f.endsWith('Content.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace bad wrapper
  // e.g. className="p-6 md:p-8 h-screen overflow-y-auto bg-gray-50 dark:bg-[#111111]/50 dark:bg-gray-900 transition-colors duration-300"
  // or with text-gray-900 dark:text-white
  content = content.replace(
    /className="p-6 md:p-8 h-screen overflow-y-auto bg-gray-50 dark:bg-\[#111111\]\/50 dark:bg-gray-900([^"]*)"/g,
    'className="space-y-6"'
  );

  // Remove inner <div className="max-w-7xl mx-auto space-y-8"> and closing tag if we want?
  // Let's just leave inner divs, it's safer. But let's check if the regex matched.

  fs.writeFileSync(filePath, content);
  console.log(`Processed ${file}`);
});
