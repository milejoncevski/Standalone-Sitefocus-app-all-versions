#!/bin/sh
#
# ci_post_clone.sh
# Apple Xcode Cloud Custom Build Script
#

set -e

if ! command -v xcodegen >/dev/null 2>&1; then
    brew install xcodegen
fi

if [ -f "project.yml" ]; then
    xcodegen generate
elif [ -f "ios/project.yml" ]; then
    cd ios
    xcodegen generate
fi
