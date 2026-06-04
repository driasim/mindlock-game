#!/usr/bin/env node

/**
 * check-assets.js — Mindlock Game asset validation script
 *
 * Usage:
 *   node scripts/check-assets.js --verbose
 *   node scripts/check-assets.js --json
 *   node scripts/check-assets.js --no-color
 *   node scripts/check-assets.js --check-deps
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);

const FLAGS = {
  verbose: args.includes('--verbose'),
  json: args.includes('--json'),
  noColor: args.includes('--no-color'),
  checkDeps: args.includes('--check-deps'),
};

const NO_COLOR = FLAGS.noColor;

const c = NO_COLOR
  ? { reset: '', bold: '', green: '', yellow: '', red: '', cyan: '' }
  : {
      reset: '\x1b[0m',
      bold: '\x1b[1m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      red: '\x1b[31m',
      cyan: '\x1b[36m',
    };

const errors = [];
const warnings = [];

function log(msg) {
  console.log(msg);
}
function info(msg) {
  if (FLAGS.verbose) log(`${c.cyan}[INFO]${c.reset} ${msg}`);
}
function ok(msg) {
  log(`${c.green}✓${c.reset} ${msg}`);
}
function warn(msg) {
  warnings.push(msg);
  log(`${c.yellow}⚠${c.reset} ${msg}`);
}
function err(msg) {
  errors.push(msg);
  log(`${c.red}✗${c.reset} ${msg}`);
}

function checkDir(dirPath, label) {
  const fullPath = path.join(__dirname, '..', dirPath);
  if (!fs.existsSync(fullPath)) {
    err(`Missing directory: ${label} (${dirPath})`);
    return false;
  }
  info(`Found directory: ${label} (${dirPath})`);
  return true;
}

function checkFile(filePath, label) {
  const fullPath = path.join(__dirname, '..', filePath);
  if (!fs.existsSync(fullPath)) {
    err(`Missing file: ${label} (${filePath})`);
    return false;
  }
  info(`Found file: ${label} (${filePath})`);
  return true;
}

function output(results) {
  if (FLAGS.json) {
    console.log(JSON.stringify(results, null, 2));
  }
}

async function main() {
  if (!NO_COLOR) {
    log(`${c.bold}Mindlock Game — Asset Check${c.reset}\n`);
  } else {
    log('Mindlock Game — Asset Check\n');
  }

  const results = {
    passed: true,
    totalAssets: 0,
    errors: 0,
    warnings: 0,
    missingAssets: [],
    warningList: [],
  };

  checkDir('public', 'Public assets');
  checkDir('public/images', 'Images');
  checkDir('public/audio', 'Audio');
  checkDir('public/data', 'Data files');
  checkFile('index.html', 'Entry HTML');
  checkFile('package.json', 'Package manifest');

  const publicDir = path.join(__dirname, '..', 'public');
  if (fs.existsSync(publicDir)) {
    function scanDir(dir, prefix) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.isDirectory()) { scanDir(fullPath, relPath); }
        else { results.totalAssets++; if (FLAGS.verbose) info(`  Asset: ${relPath}`); }
      }
    }
    scanDir(publicDir, 'public');
  }

  if (FLAGS.checkDeps) {
    if (!NO_COLOR) info('\n--- Checking Asset Dependencies ---');
    else console.log('\n--- Checking Asset Dependencies ---');
    const codeFiles = ['.js', '.html', '.css', '.json'];
    const srcFiles = fs.readdirSync(path.join(__dirname, '..'))
      .filter(f => codeFiles.includes(path.extname(f)));
    for (const file of srcFiles) {
      const content = fs.readFileSync(path.join(__dirname, '..', file), 'utf-8');
      const assetRefs = content.match(/(?:src|href)=["']([^"']+)["']/g);
      if (assetRefs && FLAGS.verbose) { info(`  ${file}: ${assetRefs.length} asset references`); }
    }
  }

  if (!NO_COLOR) log('');
  if (errors.length === 0 && warnings.length === 0) { ok('All assets checked successfully'); }

  results.passed = errors.length === 0;
  results.errors = errors.length;
  results.warnings = warnings.length;
  results.missingAssets = [...errors];
  results.warningList = [...warnings];
  output(results);

  process.exit(errors.length > 0 ? 1 : 0);
}

main().catch(e => {
  const prefix = NO_COLOR ? '[FATAL]' : `${c.red}FATAL:${c.reset}`;
  console.error(prefix, e.message);
  process.exit(1);
});
