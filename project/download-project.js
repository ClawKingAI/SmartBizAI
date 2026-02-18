// Script to download the current project as a ZIP file
const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');

async function downloadProject() {
  const zip = new JSZip();
  
  // Add all project files to the ZIP
  const addFilesToZip = (dirPath, zipFolder) => {
    const files = fs.readdirSync(dirPath);
    
    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        // Skip node_modules and other build directories
        if (!['node_modules', 'dist', '.git', '.bolt'].includes(file)) {
          const newZipFolder = zipFolder.folder(file);
          addFilesToZip(filePath, newZipFolder);
        }
      } else {
        const content = fs.readFileSync(filePath);
        zipFolder.file(file, content);
      }
    });
  };
  
  addFilesToZip('/home/project', zip);
  
  // Generate ZIP file
  const content = await zip.generateAsync({ type: 'nodebuffer' });
  fs.writeFileSync('/home/project/smart-business-assistant-project.zip', content);
  
  console.log('Project downloaded as smart-business-assistant-project.zip');
}

downloadProject().catch(console.error);