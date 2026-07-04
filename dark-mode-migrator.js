const fs = require('fs');
const path = require('path');

const replacements = {
  'bg-white': 'bg-white dark:bg-[#1A1A1A]',
  'bg-gray-50': 'bg-gray-50 dark:bg-[#111111]',
  'bg-[#F5F5F5]': 'bg-[#F5F5F5] dark:bg-[#111111]',
  'bg-[#FAFAF8]': 'bg-[#FAFAF8] dark:bg-[#111111]',
  'bg-[#F3F4F6]': 'bg-[#F3F4F6] dark:bg-[#2D2D2D]',
  'text-gray-900': 'text-gray-900 dark:text-white',
  'text-gray-800': 'text-gray-800 dark:text-gray-200',
  'text-[#1A1A1A]': 'text-[#1A1A1A] dark:text-white',
  'text-gray-700': 'text-gray-700 dark:text-gray-300',
  'text-[#4B5563]': 'text-[#4B5563] dark:text-gray-300',
  'text-gray-600': 'text-gray-600 dark:text-gray-400',
  'text-[#6B7280]': 'text-[#6B7280] dark:text-gray-400',
  'text-gray-500': 'text-gray-500 dark:text-gray-400',
  'border-gray-100': 'border-gray-100 dark:border-gray-800',
  'border-gray-200': 'border-gray-200 dark:border-[#2D2D2D]',
  'border-gray-300': 'border-gray-300 dark:border-[#2D2D2D]',
  'border-[#E5E7EB]': 'border-[#E5E7EB] dark:border-[#2D2D2D]',
  'border-[#F3F4F6]': 'border-[#F3F4F6] dark:border-[#2D2D2D]',
  'bg-gray-100': 'bg-gray-100 dark:bg-[#2D2D2D]',
  'bg-gray-200': 'bg-gray-200 dark:bg-gray-800',
};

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
      
      // We must avoid double replacing.
      // E.g., if we replace bg-white with bg-white dark:bg-[#1A1A1A], 
      // running it again would make it bg-white dark:bg-[#1A1A1A] dark:bg-[#1A1A1A].
      // Simple regex: find the string, only if it's NOT followed by ' dark:'
      for (const [search, replace] of Object.entries(replacements)) {
        // match exact class names using word boundaries, except for brackets
        const escapedSearch = search.replace(/[\[\]#]/g, '\\$&');
        // regex: match class, ensuring it's not followed by ' dark:'
        const regex = new RegExp(`(?<!dark:)${escapedSearch}(?!\\s+dark:)`, 'g');
        content = content.replace(regex, replace);
      }
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./app');
processDirectory('./components');
console.log('Done!');
