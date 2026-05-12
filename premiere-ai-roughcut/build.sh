# Build Script for Premiere AI Rough Cut Extension
# This script prepares the extension for installation

#!/bin/bash

echo "========================================"
echo "  Premiere AI Rough Cut - Build Script"
echo "========================================"
echo ""

# Configuration
EXTENSION_NAME="premiere-ai-roughcut"
VERSION="1.0.0"
BUILD_DIR="./build"
PANEL_UI_DIR="./panel-ui"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${YELLOW}ℹ${NC} $1"
}

# Check if running in correct directory
if [ ! -f "./package.json" ]; then
    print_error "Error: package.json not found. Please run this script from the project root."
    exit 1
fi

print_info "Building extension version $VERSION..."
echo ""

# Create build directory
print_info "Creating build directory..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"
mkdir -p "$BUILD_DIR/panel-ui"
print_success "Build directory created"

# Copy panel-ui files
print_info "Copying panel UI files..."
cp -r "$PANEL_UI_DIR"/* "$BUILD_DIR/panel-ui/"
print_success "Panel UI files copied"

# Validate manifest.xml
print_info "Validating manifest.xml..."
if [ -f "$BUILD_DIR/panel-ui/manifest.xml" ]; then
    if grep -q "ExtensionBundleId=\"com.premiereai.roughcut\"" "$BUILD_DIR/panel-ui/manifest.xml"; then
        print_success "Manifest.xml is valid"
    else
        print_error "Manifest.xml validation failed"
        exit 1
    fi
else
    print_error "manifest.xml not found"
    exit 1
fi

# Validate hostscript.jsx
print_info "Validating hostscript.jsx..."
if [ -f "$BUILD_DIR/panel-ui/hostscript.jsx" ]; then
    if grep -q "#target premierepro" "$BUILD_DIR/panel-ui/hostscript.jsx"; then
        print_success "hostscript.jsx is valid"
    else
        print_error "hostscript.jsx validation failed"
        exit 1
    fi
else
    print_error "hostscript.jsx not found"
    exit 1
fi

# Check required files
print_info "Checking required files..."
REQUIRED_FILES=(
    "panel-ui/src/index.html"
    "panel-ui/src/styles.css"
    "panel-ui/src/main.js"
    "panel-ui/CSInterface.js"
    "premiere-bridge/src/bridge.js"
    "ai-orchestrator/src/orchestrator.js"
    "ai-orchestrator/src/providers/BaseProvider.js"
    "ai-orchestrator/src/providers/GeminiProvider.js"
    "ai-orchestrator/src/providers/OpenAIProvider.js"
    "ai-orchestrator/src/providers/GrokProvider.js"
    "ai-orchestrator/src/providers/QwenProvider.js"
    "roughcut-engine/src/optimizer.js"
    "storage-logs/data/presets.json"
    "storage-logs/src/preset-manager.js"
)

MISSING_FILES=()
for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        MISSING_FILES+=("$file")
    fi
done

if [ ${#MISSING_FILES[@]} -eq 0 ]; then
    print_success "All required files present"
else
    print_error "Missing files:"
    for file in "${MISSING_FILES[@]}"; do
        echo "   - $file"
    done
    exit 1
fi

# Create .zxp configuration file (for ZXP packaging)
print_info "Creating .zxp configuration..."
cat > "$BUILD_DIR/extension.config" << EOF
{
    "name": "$EXTENSION_NAME",
    "version": "$VERSION",
    "author": "Premiere AI Team",
    "description": "AI-powered rough cut editing for Premiere Pro"
}
EOF
print_success ".zxp configuration created"

# Create installation instructions
print_info "Creating installation guide..."
cat > "$BUILD_DIR/INSTALL.md" << EOF
# Premiere AI Rough Cut - Installation Guide

## Quick Install (Development Mode)

### Windows
Copy the \`panel-ui\` folder to:
\`\`\`
C:\\Users\\<YourUsername>\\AppData\\Roaming\\Adobe\\CEP\\extensions\\
\`\`\`

### macOS
Copy the \`panel-ui\` folder to:
\`\`\`
~/Library/Application Support/Adobe/CEP/extensions/
\`\`\`

### Enable Unsigned Extensions

#### Windows (Registry)
Create registry key:
\`\`\`
HKEY_CURRENT_USER\\Software\\Adobe\\CSXS.11
PlayerDebugMode = "1" (String)
\`\`\`

#### macOS (Terminal)
Run this command:
\`\`\`bash
defaults write com.adobe.CSXS.11 PlayerDebugMode 1
\`\`\`

## After Installation

1. Restart Premiere Pro
2. Go to **Window** > **Extensions** > **AI Rough Cut**
3. Enter your API key for your preferred AI provider
4. Select a sequence and start analyzing!

## Supported AI Providers

- Google Gemini (gemini-1.5-pro, gemini-2.0-flash)
- OpenAI (gpt-4o, gpt-4-turbo)
- xAI Grok (grok-2, grok-2-vision)
- Alibaba Qwen (qwen-max, qwen-plus)

## Troubleshooting

### Panel doesn't appear
- Make sure PlayerDebugMode is enabled
- Restart Premiere Pro after enabling debug mode
- Check that the folder name is exactly "panel-ui"

### API connection fails
- Verify your API key is correct
- Check your internet connection
- Try a different AI provider

## Support

For issues and feature requests, please check the README.md file.
EOF
print_success "Installation guide created"

# Create test script
print_info "Creating test script..."
cat > "$BUILD_DIR/test-extension.js" << 'EOF'
// Test script for standalone testing
const fs = require('fs');
const path = require('path');

console.log('Testing Premiere AI Rough Cut Extension...\n');

// Test 1: Check all required files exist
const requiredFiles = [
    'panel-ui/src/index.html',
    'panel-ui/src/styles.css',
    'panel-ui/src/main.js',
    'panel-ui/CSInterface.js',
    'panel-ui/hostscript.jsx',
    'panel-ui/manifest.xml'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
    const exists = fs.existsSync(path.join(__dirname, file));
    console.log(`${exists ? '✓' : '✗'} ${file}`);
    if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
    console.error('\n❌ Some required files are missing!');
    process.exit(1);
}

// Test 2: Validate manifest.xml
const manifestPath = path.join(__dirname, 'panel-ui/manifest.xml');
const manifestContent = fs.readFileSync(manifestPath, 'utf8');
const hasBundleId = manifestContent.includes('ExtensionBundleId="com.premiereai.roughcut"');
const hasHost = manifestContent.includes('<Host Name="PPRO"');

console.log(`\n${hasBundleId ? '✓' : '✗'} Manifest has correct Bundle ID`);
console.log(`${hasHost ? '✓' : '✗'} Manifest has Premiere Pro host`);

if (!hasBundleId || !hasHost) {
    console.error('\n❌ Manifest validation failed!');
    process.exit(1);
}

// Test 3: Check presets.json
const presetsPath = path.join(__dirname, '../storage-logs/data/presets.json');
if (fs.existsSync(presetsPath)) {
    const presets = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
    const categoryCount = presets.categories?.length || 0;
    let totalPresets = 0;
    presets.categories?.forEach(cat => {
        totalPresets += cat.presets?.length || 0;
    });
    console.log(`\n✓ Presets loaded: ${categoryCount} categories, ${totalPresets} presets`);
} else {
    console.log('\n⚠ Presets file not found (optional)');
}

console.log('\n✅ All tests passed! Extension is ready for installation.');
EOF
print_success "Test script created"

# Run tests
echo ""
print_info "Running validation tests..."
node "$BUILD_DIR/test-extension.js"

# Summary
echo ""
echo "========================================"
print_success "Build completed successfully!"
echo "========================================"
echo ""
echo "Build output: $BUILD_DIR/"
echo ""
echo "Next steps:"
echo "1. Review INSTALL.md for installation instructions"
echo "2. Copy panel-ui to your CEP extensions directory"
echo "3. Enable PlayerDebugMode for your OS"
echo "4. Restart Premiere Pro"
echo "5. Open Window > Extensions > AI Rough Cut"
echo ""
