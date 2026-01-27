#!/usr/bin/env node

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Get all test files
const testDir = path.join(__dirname, 'test/unit');
const testFiles = [];

function findTestFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      findTestFiles(fullPath);
    } else if (file.endsWith('.test.js') || file.endsWith('.spec.js')) {
      testFiles.push(fullPath);
    }
  }
}

findTestFiles(testDir);

console.log(`Found ${testFiles.length} test files`);

// Run each test file with nyc --no-clean
let passed = 0;
let failed = 0;

for (const testFile of testFiles) {
  console.log(`\n--- Running: ${path.relative(__dirname, testFile)} ---`);
  
  try {
    const result = spawnSync('npx', [
      'nyc', '--no-clean', '--silent',
      'mocha', testFile, '--exit', '--timeout', '10000'
    ], {
      stdio: 'inherit',
      cwd: __dirname,
      timeout: 30000 // 30 second timeout per file
    });
    
    if (result.status === 0) {
      passed++;
    } else {
      failed++;
      console.log(`  (test failed or crashed, continuing...)`);
    }
  } catch (err) {
    failed++;
    console.log(`  Error: ${err.message}, continuing...`);
  }
}

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===`);
console.log('Coverage data saved to .nyc_output/');
process.exit(0);
