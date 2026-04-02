const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'components');
const uiDir = path.join(componentsDir, 'ui');
const pagesDir = path.join(__dirname, 'src', 'pages');

// Get all files in ui directory
const uiFiles = fs.readdirSync(uiDir).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

// Get all files in components and pages to search for imports
const getAllFiles = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      if (file !== uiDir) {
        results = results.concat(getAllFiles(file));
      }
    } else { 
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
};

const searchFiles = [...getAllFiles(componentsDir), ...getAllFiles(pagesDir)];
const fileContents = searchFiles.map(f => fs.readFileSync(f, 'utf8'));

const unused = [];

uiFiles.forEach(uiFile => {
  const componentName = uiFile.replace('.tsx', '').replace('.ts', '');
  let isUsed = false;
  
  // Very rough check: look for the string
  fileContents.forEach(content => {
    if (content.includes(`/${componentName}`) || content.includes(`"${componentName}"`) || content.includes(`'${componentName}'`)) {
      isUsed = true;
    }
  });

  if (!isUsed) {
    unused.push(uiFile);
  }
});

console.log(JSON.stringify(unused, null, 2));
