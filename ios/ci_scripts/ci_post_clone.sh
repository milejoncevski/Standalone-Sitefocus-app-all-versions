#!/bin/sh
#
# ci_post_clone.sh
# Apple Xcode Cloud Custom Build Script
# Runs automatically in Apple's cloud environment immediately after cloning your Git repository.
#

set -e

echo "=========================================="
echo "Xcode Cloud: Initializing Build Environment"
echo "=========================================="

# 1. Install XcodeGen if not preinstalled on Apple runner
if ! command -v xcodegen &> /dev/null; then
    echo "Installing XcodeGen via Homebrew..."
    brew install xcodegen
fi

# 2. Generate the .xcodeproj file from project.yml
echo "Generating Xcode project from project.yml..."
if [ -f "project.yml" ]; then
    xcodegen generate
elif [ -f "ios/project.yml" ]; then
    cd ios
    xcodegen generate
fi

echo "=========================================="
echo "Xcode Cloud: Project Generation Succeeded!"
echo "=========================================="
