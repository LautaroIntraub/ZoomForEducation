const fs = require("fs")
const path = require("path")

/**
 * Recursively copies files from source to destination
 * Skips empty directories and validates structure
 * @param {string} src - Source directory
 * @param {string} dest - Destination directory
 */
function copyRecursive(src, dest) {
  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true })
  }

  // Read source directory
  const entries = fs.readdirSync(src, { withFileTypes: true })

  let filesCopied = false

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)

    if (entry.isDirectory()) {
      const hasFiles = checkDirectoryHasFiles(srcPath)
      if (hasFiles) {
        copyRecursive(srcPath, destPath)
        filesCopied = true
      }
    } else {
      // Copy file
      fs.copyFileSync(srcPath, destPath)
      filesCopied = true
    }
  }

  if (!filesCopied && fs.existsSync(dest)) {
    fs.rmdirSync(dest)
  }

  return filesCopied
}

/**
 * Check if a directory contains any files (recursively)
 * @param {string} dir - Directory to check
 * @returns {boolean} - True if directory contains files
 */
function checkDirectoryHasFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)

    if (entry.isFile()) {
      return true
    } else if (entry.isDirectory()) {
      if (checkDirectoryHasFiles(fullPath)) {
        return true
      }
    }
  }

  return false
}

/**
 * Clean up directories with no files
 * @param {string} dir - Directory to clean
 */
function cleanEmptyDirectories(dir) {
  if (!fs.existsSync(dir)) return

  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      cleanEmptyDirectories(fullPath)

      // Remove directory if empty
      const remaining = fs.readdirSync(fullPath)
      if (remaining.length === 0) {
        fs.rmdirSync(fullPath)
        console.log(`  Removed empty directory: ${path.relative(dir, fullPath)}`)
      }
    }
  }
}

/**
 * Add placeholder files to directories to prevent Moodle 4.1.15 validation errors
 * @param {string} dir - Directory to process
 */
function addPlaceholderFiles(dir) {
  if (!fs.existsSync(dir)) return

  const entries = fs.readdirSync(dir, { withFileTypes: true })
  let hasFiles = false

  // Check if directory has any files
  for (const entry of entries) {
    if (entry.isFile()) {
      hasFiles = true
      break
    }
  }

  // If directory only has subdirectories, add a placeholder
  if (!hasFiles && entries.length > 0) {
    const placeholderPath = path.join(dir, ".moodle-placeholder")
    fs.writeFileSync(placeholderPath, "This file ensures Moodle 4.1.15 ZIP validation compatibility")
    console.log(`  Added placeholder to: ${path.relative(process.cwd(), dir)}`)
  }

  // Recursively process subdirectories
  for (const entry of entries) {
    if (entry.isDirectory()) {
      addPlaceholderFiles(path.join(dir, entry.name))
    }
  }
}

// Main execution
try {
  console.log("Starting Moodle plugin build...\n")

  const outDir = path.join(process.cwd(), "out")

  if (!fs.existsSync(outDir)) {
    console.error('❌ Error: out directory not found. Run "next build" first.')
    process.exit(1)
  }

  // Copy to mod_zoommeeting plugin
  const modPluginStaticDir = path.join(process.cwd(), "moodle-plugins", "mod_zoommeeting", "static")

  if (fs.existsSync(modPluginStaticDir)) {
    console.log("Cleaning existing static directory...")
    fs.rmSync(modPluginStaticDir, { recursive: true, force: true })
  }

  console.log("Copying static files to mod_zoommeeting...")
  copyRecursive(outDir, modPluginStaticDir)

  console.log("Cleaning empty directories...")
  cleanEmptyDirectories(modPluginStaticDir)

  console.log("Adding placeholder files for Moodle 4.1.15 compatibility...")
  addPlaceholderFiles(modPluginStaticDir)

  const indexPhpPath = path.join(modPluginStaticDir, "index.php")
  const indexPhpContent = `<?php
// PHP wrapper to serve zoom.html with required COOP/COEP headers
// This allows Cross-Origin Isolation without Apache configuration

// Send headers before any output
header('Cross-Origin-Embedder-Policy: require-corp');
header('Cross-Origin-Opener-Policy: same-origin');
header('Cross-Origin-Resource-Policy: cross-origin');
header('Access-Control-Allow-Origin: *');
header('Content-Type: text/html; charset=utf-8');

// Pass query string to the HTML
$queryString = $_SERVER['QUERY_STRING'] ?? '';

// Get the zoom.html content
$zoomHtmlPath = __DIR__ . '/zoom.html';

if (file_exists($zoomHtmlPath)) {
    $content = file_get_contents($zoomHtmlPath);
    
    // Inject query string into the page if needed
    if (!empty($queryString)) {
        $script = "<script>window.moodleQueryString = '" . addslashes($queryString) . "';</script>";
        $content = str_replace('</head>', $script . '</head>', $content);
    }
    
    echo $content;
} else {
    http_response_code(404);
    echo 'Zoom engine not found. Please rebuild the plugin.';
}
`
  fs.writeFileSync(indexPhpPath, indexPhpContent)
  console.log("✓ Created index.php wrapper with Cross-Origin Isolation headers")

  const zoomIndexPath = path.join(modPluginStaticDir, "zoom", "index.html")
  const zoomHtmlPath = path.join(modPluginStaticDir, "zoom.html")

  if (fs.existsSync(zoomIndexPath)) {
    fs.copyFileSync(zoomIndexPath, zoomHtmlPath)
    console.log("✓ Created zoom.html from zoom/index.html")
  } else {
    console.warn("⚠ Warning: zoom/index.html not found")
  }

  const htaccessPath = path.join(modPluginStaticDir, ".htaccess")
  const htaccessContent = `# Enable Cross-Origin Isolation for Zoom SDK
# Required for SharedArrayBuffer and advanced video features

<IfModule mod_headers.c>
  # Apply to ALL files in this directory
  Header set Cross-Origin-Embedder-Policy "require-corp"
  Header set Cross-Origin-Opener-Policy "same-origin"
  Header set Cross-Origin-Resource-Policy "cross-origin"
  
  # Allow CORS for required resources
  Header set Access-Control-Allow-Origin "*"
  Header set Access-Control-Allow-Methods "GET, POST, OPTIONS"
  Header set Access-Control-Allow-Headers "Content-Type"
</IfModule>
`
  fs.writeFileSync(htaccessPath, htaccessContent)
  console.log("✓ Created .htaccess with Cross-Origin Isolation headers")

  console.log("\n✓ Build completed successfully!")
  console.log("\nFiles copied to: moodle-plugins/mod_zoommeeting/static/")
  console.log("\nNext steps:")
  console.log("1. Copy plugin to your Moodle installation:")
  console.log("   cp -r moodle-plugins/mod_zoommeeting /path/to/moodle/mod/")
  console.log("   cp -r moodle-plugins/local_zoomsdk /path/to/moodle/local/")
  console.log("2. Visit http://localhost/admin/ to upgrade Moodle")
  console.log("3. Ensure Apache mod_headers is enabled for Cross-Origin Isolation")
  console.log("\nOr create a ZIP for installation:")
  console.log("   cd moodle-plugins && zip -r zoommeeting.zip mod_zoommeeting && zip -r zoomsdk.zip local_zoomsdk")
} catch (error) {
  console.error("Error during build:", error)
  process.exit(1)
}
