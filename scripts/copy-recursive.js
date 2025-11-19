const fs = require('fs');
const path = require('path');

/**
 * Recursively copies files from source to destination
 * @param {string} src - Source directory
 * @param {string} dest - Destination directory
 */
function copyRecursive(src, dest) {
  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  // Read source directory
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      // Recursively copy subdirectories
      copyRecursive(srcPath, destPath);
    } else {
      // Copy file
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Main execution
try {
  console.log('Starting Moodle plugin build...\n');

  const outDir = path.join(process.cwd(), 'out');
  
  if (!fs.existsSync(outDir)) {
    console.error('❌ Error: out directory not found. Run "next build" first.');
    process.exit(1);
  }

  // Copy to mod_zoommeeting plugin
  const modPluginStaticDir = path.join(
    process.cwd(),
    'moodle-plugins',
    'mod_zoommeeting',
    'static'
  );
  
  console.log('Copying static files to mod_zoommeeting...');
  copyRecursive(outDir, modPluginStaticDir);

  const zoomIndexPath = path.join(modPluginStaticDir, 'zoom', 'index.html');
  const zoomHtmlPath = path.join(modPluginStaticDir, 'zoom.html');
  
  if (fs.existsSync(zoomIndexPath)) {
    fs.copyFileSync(zoomIndexPath, zoomHtmlPath);
    console.log('✓ Created zoom.html from zoom/index.html');
  } else {
    console.warn('⚠ Warning: zoom/index.html not found');
  }

  console.log('\n✓ Build completed successfully!');
  console.log('\nFiles copied to: moodle-plugins/mod_zoommeeting/static/');
  console.log('\nNext steps:');
  console.log('1. Copy plugin to your Moodle installation:');
  console.log('   cp -r moodle-plugins/mod_zoommeeting /Applications/MAMP/htdocs/moodle/mod/');
  console.log('   cp -r moodle-plugins/local_zoomsdk /Applications/MAMP/htdocs/moodle/local/');
  console.log('2. Visit http://localhost/admin/ to upgrade Moodle');
  
} catch (error) {
  console.error('Error during build:', error);
  process.exit(1);
}
