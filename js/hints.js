// Hint system module

export class HintSystem {
  constructor(game) {
    this.game = game;

    // Hints per puzzle state
    this.hints = {
      // No puzzles solved
      start: [
        "Look around the room. Click on objects to examine them.",
        "The painting has strange symbols on it. Maybe they're important?",
        "Check under the rug and inside the plant."
      ],
      // After finding key parts
      keyParts: [
        "You have two key pieces. Can they be combined?",
        "Click one key part, then click the other to combine them.",
        "The assembled key might open the desk drawer."
      ],
      // For safe puzzle
      safe: [
        "The safe needs a 4-digit code. Look for numbers in the room.",
        "Clock shows 3, book page is 7, painting has 4 flowers, calendar shows 1.",
        "The code is 3-7-4-1."
      ],
      // For symbol puzzle
      symbols: [
        "The symbol box needs a sequence. Where have you seen symbols?",
        "The painting shows: Triangle, Circle, Square, Star.",
        "Press the symbols in that exact order."
      ],
      // Final stage
      final: [
        "You've solved all puzzles! Use the master key on the door.",
        "Click on the door to escape!",
        "Just click the door. You've won!"
      ]
    };

    this.hintIndex = 0;
    this.lastHintTime = 0;
    this.COOLDOWN = 30000; // 30 seconds
  }

  getCurrentHintCategory() {
    const state = this.game.state;

    if (state.solvedPuzzles.has('final')) {
      return 'final';
    }

    // Check if has key parts
    const hasKeyPart1 = state.inventory.some(i => i.id === 'keyPart1');
    const hasKeyPart2 = state.inventory.some(i => i.id === 'keyPart2');

    if (hasKeyPart1 && hasKeyPart2) {
      return 'keyParts';
    }

    // Check puzzle progress
    if (!state.solvedPuzzles.has('symbolLock')) {
      return 'symbols';
    }

    if (!state.solvedPuzzles.has('safe')) {
      return 'safe';
    }

    return 'start';
  }

  showHint() {
    // Check cooldown
    const now = Date.now();
    if (now - this.lastHintTime < this.COOLDOWN && this.lastHintTime > 0) {
      const remaining = Math.ceil((this.COOLDOWN - (now - this.lastHintTime)) / 1000);
      this.game.showMessage(`Please wait ${remaining} seconds before the next hint.`);
      return;
    }

    // Check hints remaining
    if (!this.game.useHint()) {
      this.game.showMessage("No hints remaining!");
      return;
    }

    const category = this.getCurrentHintCategory();
    const categoryHints = this.hints[category];

    // Get next hint in category
    const hint = categoryHints[this.hintIndex % categoryHints.length];
    this.hintIndex++;

    this.lastHintTime = now;
    this.game.showMessage(`Hint: ${hint}`);
  }

  reset() {
    this.hintIndex = 0;
    this.lastHintTime = 0;
  }
}
