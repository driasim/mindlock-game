// Puzzle management module

export class PuzzleManager {
  constructor(game) {
    this.game = game;
    this.modal = document.getElementById('puzzle-modal');
    this.content = document.getElementById('puzzle-content');

    // Puzzle definitions
    this.puzzles = {
      safe: {
        name: 'Safe Combination',
        solution: [3, 7, 4, 1], // Clock, Book, Painting flowers, Calendar
        render: () => this.renderComboLock()
      },
      symbolLock: {
        name: 'Symbol Lock',
        solution: ['triangle', 'circle', 'square', 'star'], // From painting
        render: () => this.renderSymbolLock()
      }
    };

    this.currentPuzzle = null;
  }

  show(puzzleId) {
    const puzzle = this.puzzles[puzzleId];
    if (!puzzle) {
      console.error(`Puzzle not found: ${puzzleId}`);
      return;
    }

    this.currentPuzzle = { id: puzzleId, ...puzzle };
    this.content.innerHTML = '';
    puzzle.render();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
    this.currentPuzzle = null;
  }

  // Combination Lock Puzzle
  renderComboLock() {
    const digits = [0, 0, 0, 0];

    const container = document.createElement('div');
    container.innerHTML = `
      <h2>Safe - Enter Combination</h2>
      <p style="color: #888; margin: 10px 0;">Look around the room for clues...</p>
      <div class="combo-lock" id="combo-digits"></div>
      <button id="combo-submit" style="margin-top: 20px; padding: 10px 30px; background: var(--accent); border: none; color: white; cursor: pointer;">
        Try Combination
      </button>
      <p id="combo-feedback" style="margin-top: 10px; color: #ff6b6b;"></p>
    `;

    this.content.appendChild(container);

    const digitsContainer = container.querySelector('#combo-digits');

    // Create 4 digit wheels
    for (let i = 0; i < 4; i++) {
      const digitEl = document.createElement('div');
      digitEl.className = 'combo-digit';
      digitEl.innerHTML = `
        <button class="digit-up" aria-label="Increase digit ${i + 1}">▲</button>
        <span class="digit-value">0</span>
        <button class="digit-down" aria-label="Decrease digit ${i + 1}">▼</button>
      `;

      const valueEl = digitEl.querySelector('.digit-value');

      digitEl.querySelector('.digit-up').addEventListener('click', () => {
        digits[i] = (digits[i] + 1) % 10;
        valueEl.textContent = digits[i];
      });

      digitEl.querySelector('.digit-down').addEventListener('click', () => {
        digits[i] = (digits[i] - 1 + 10) % 10;
        valueEl.textContent = digits[i];
      });

      digitsContainer.appendChild(digitEl);
    }

    // Submit button
    container.querySelector('#combo-submit').addEventListener('click', () => {
      const solution = this.puzzles.safe.solution;
      const correct = digits.every((d, i) => d === solution[i]);

      if (correct) {
        this.game.solvePuzzle('safe', {
          item: { id: 'masterKey', name: 'Master Key', icon: 'masterKey' }
        });
      } else {
        container.querySelector('#combo-feedback').textContent = 'Wrong combination. Try again.';
      }
    });
  }

  // Symbol Lock Puzzle
  renderSymbolLock() {
    const sequence = [];
    const solution = this.puzzles.symbolLock.solution;
    const symbols = [
      { id: 'triangle', char: '△' },
      { id: 'circle', char: '○' },
      { id: 'square', char: '□' },
      { id: 'star', char: '☆' }
    ];

    const container = document.createElement('div');
    container.innerHTML = `
      <h2>Symbol Box</h2>
      <p style="color: #888; margin: 10px 0;">Press symbols in the correct order...</p>
      <div id="symbol-sequence" style="height: 40px; margin: 15px 0; font-size: 24px; letter-spacing: 10px;"></div>
      <div id="symbol-buttons" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; max-width: 200px; margin: 0 auto;"></div>
      <button id="symbol-reset" style="margin-top: 20px; padding: 8px 20px; background: #555; border: none; color: white; cursor: pointer;">
        Reset
      </button>
      <p id="symbol-feedback" style="margin-top: 10px; color: #ff6b6b;"></p>
    `;

    this.content.appendChild(container);

    const sequenceEl = container.querySelector('#symbol-sequence');
    const buttonsEl = container.querySelector('#symbol-buttons');
    const feedbackEl = container.querySelector('#symbol-feedback');

    // Create symbol buttons
    symbols.forEach(sym => {
      const btn = document.createElement('button');
      btn.textContent = sym.char;
      btn.style.cssText = 'font-size: 30px; padding: 15px; background: var(--bg-dark); border: 2px solid var(--accent-secondary); color: white; cursor: pointer;';
      btn.addEventListener('click', () => {
        sequence.push(sym.id);
        sequenceEl.textContent = sequence.map(s => symbols.find(x => x.id === s).char).join(' ');

        // Check when 4 symbols entered
        if (sequence.length === 4) {
          const correct = sequence.every((s, i) => s === solution[i]);
          if (correct) {
            this.game.solvePuzzle('symbolLock', {
              message: 'The box opens! Inside is a note: "The safe code is hidden around the room."'
            });
          } else {
            feedbackEl.textContent = 'Wrong sequence!';
            sequence.length = 0;
            sequenceEl.textContent = '';
          }
        }
      });
      buttonsEl.appendChild(btn);
    });

    // Reset button
    container.querySelector('#symbol-reset').addEventListener('click', () => {
      sequence.length = 0;
      sequenceEl.textContent = '';
      feedbackEl.textContent = '';
    });
  }
}
