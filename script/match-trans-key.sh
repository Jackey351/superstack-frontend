#!/bin/bash

# Script to find t('...') patterns in files
# Usage: ./match-t-calls.sh [directory]

TARGET_DIR=${1:-.}

echo "Searching for t('.*') patterns in: $TARGET_DIR"
echo "================================================"

# Find all JavaScript/TypeScript/Vue files and search for t('...') patterns
find "$TARGET_DIR" -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.vue" \) \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*" \
  -not -path "*/.next/*" \
  -not -path "*/public/*" \
  -exec grep -Hn "\bt('[^']*')" {} \;

echo ""
echo "Summary:"
echo "========"

# Extract content inside single quotes and save to file
OUTPUT_FILE="trans-strings.txt"
echo "Extracting strings from t() calls to: $OUTPUT_FILE"

find "$TARGET_DIR" -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.vue" \) \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*" \
  -not -path "*/.next/*" \
  -not -path "*/public/*" \
  -exec grep -ho "\bt('[^']*')" {} \; | sed "s/t('\([^']*\)')/\1/" | sort | uniq > "$OUTPUT_FILE"

# Count total matches
TOTAL_MATCHES=$(find "$TARGET_DIR" -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.vue" \) \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*" \
  -exec grep -H "\bt('[^']*')" {} \; | wc -l)

# Count files with matches
FILES_WITH_MATCHES=$(find "$TARGET_DIR" -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.vue" \) \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*" \
  -exec grep -l "\bt('[^']*')" {} \; | wc -l)

UNIQUE_STRINGS=$(wc -l < "$OUTPUT_FILE")

echo "Total t() calls found: $TOTAL_MATCHES"
echo "Files with matches: $FILES_WITH_MATCHES"
echo "Unique strings extracted: $UNIQUE_STRINGS"
echo "Strings saved to: $OUTPUT_FILE"