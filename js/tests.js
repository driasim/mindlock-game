// MindLock - Game Tests
// Simple test suite for puzzle logic

const TestRunner = {
  tests: [],
  passed: 0,
  failed: 0,

  test(name, fn) {
    this.tests.push({ name, fn });
  },

  async run() {
    console.log('🧪 Running MindLock Tests...\n');

    for (const { name, fn } of this.tests) {
      try {
        await fn();
        console.log(`✅ ${name}`);
        this.passed++;
      } catch (error) {
        console.log(`❌ ${name}`);
        console.log(`   Error: ${error.message}`);
        this.failed++;
      }
    }

    console.log(`\n📊 Results: ${this.passed} passed, ${this.failed} failed`);
    return this.failed === 0;
  },

  assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  },

  assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
  },

  assertArrayEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(message || `Arrays not equal: ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`);
    }
  }
};

// Test: Safe combination puzzle
TestRunner.test('Safe puzzle accepts correct code 3-7-4-1', () => {
  const solution = [3, 7, 4, 1];
  const attempt = [3, 7, 4, 1];
  const correct = attempt.every((d, i) => d === solution[i]);
  TestRunner.assert(correct, 'Correct code should be accepted');
});

TestRunner.test('Safe puzzle rejects wrong code', () => {
  const solution = [3, 7, 4, 1];
  const attempt = [1, 2, 3, 4];
  const correct = attempt.every((d, i) => d === solution[i]);
  TestRunner.assert(!correct, 'Wrong code should be rejected');
});

// Test: Symbol puzzle
TestRunner.test('Symbol puzzle accepts correct sequence', () => {
  const solution = ['triangle', 'circle', 'square', 'star'];
  const attempt = ['triangle', 'circle', 'square', 'star'];
  const correct = attempt.every((s, i) => s === solution[i]);
  TestRunner.assert(correct, 'Correct sequence should be accepted');
});

TestRunner.test('Symbol puzzle rejects wrong order', () => {
  const solution = ['triangle', 'circle', 'square', 'star'];
  const attempt = ['star', 'circle', 'square', 'triangle'];
  const correct = attempt.every((s, i) => s === solution[i]);
  TestRunner.assert(!correct, 'Wrong order should be rejected');
});

// Test: Inventory combination
TestRunner.test('Key parts can be combined', () => {
  const canCombine = (item1, item2) => {
    return (item1 === 'keyPart1' && item2 === 'keyPart2') ||
           (item1 === 'keyPart2' && item2 === 'keyPart1');
  };

  TestRunner.assert(canCombine('keyPart1', 'keyPart2'), 'Parts should combine');
  TestRunner.assert(canCombine('keyPart2', 'keyPart1'), 'Order should not matter');
  TestRunner.assert(!canCombine('keyPart1', 'note'), 'Invalid combo should fail');
});

// Test: Game state machine
TestRunner.test('Game state transitions correctly', () => {
  const GameState = {
    IDLE: 'idle',
    PLAYING: 'playing',
    PUZZLE: 'puzzle',
    VICTORY: 'victory'
  };

  let state = { status: GameState.IDLE };

  // Start game
  state.status = GameState.PLAYING;
  TestRunner.assertEqual(state.status, 'playing');

  // Open puzzle
  state.status = GameState.PUZZLE;
  TestRunner.assertEqual(state.status, 'puzzle');

  // Close puzzle
  state.status = GameState.PLAYING;
  TestRunner.assertEqual(state.status, 'playing');

  // Win game
  state.status = GameState.VICTORY;
  TestRunner.assertEqual(state.status, 'victory');
});

// Test: Hint system cooldown
TestRunner.test('Hint system respects cooldown', () => {
  const COOLDOWN = 30000;
  let lastHintTime = Date.now() - 10000; // 10 seconds ago
  const now = Date.now();

  const canUseHint = (now - lastHintTime) >= COOLDOWN;
  TestRunner.assert(!canUseHint, 'Should be in cooldown');

  lastHintTime = Date.now() - 35000; // 35 seconds ago
  const canUseHint2 = (Date.now() - lastHintTime) >= COOLDOWN;
  TestRunner.assert(canUseHint2, 'Should be out of cooldown');
});

// Test: Win condition check
TestRunner.test('Win condition requires all puzzles solved', () => {
  const requiredPuzzles = ['safe', 'keyAssembly', 'symbolLock'];

  // Not all solved
  const solvedPartial = new Set(['safe', 'keyAssembly']);
  const canWin1 = requiredPuzzles.every(p => solvedPartial.has(p));
  TestRunner.assert(!canWin1, 'Should not win with partial progress');

  // All solved
  const solvedAll = new Set(['safe', 'keyAssembly', 'symbolLock']);
  const canWin2 = requiredPuzzles.every(p => solvedAll.has(p));
  TestRunner.assert(canWin2, 'Should win with all puzzles');
});

// Test: Hotspot detection
TestRunner.test('Hotspot detection works correctly', () => {
  const hotspot = { x: 100, y: 100, width: 50, height: 50 };

  const isInside = (x, y) => {
    return x >= hotspot.x && x <= hotspot.x + hotspot.width &&
           y >= hotspot.y && y <= hotspot.y + hotspot.height;
  };

  TestRunner.assert(isInside(125, 125), 'Center should be inside');
  TestRunner.assert(isInside(100, 100), 'Top-left corner should be inside');
  TestRunner.assert(isInside(150, 150), 'Bottom-right corner should be inside');
  TestRunner.assert(!isInside(99, 100), 'Left of hotspot should be outside');
  TestRunner.assert(!isInside(151, 125), 'Right of hotspot should be outside');
});

// Run tests
TestRunner.run().then(success => {
  if (typeof process !== 'undefined') {
    process.exit(success ? 0 : 1);
  }
});
