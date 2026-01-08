// MindLock - Escape Room Game
// Main game module

import { Room } from './room.js';
import { Inventory } from './inventory.js';
import { PuzzleManager } from './puzzles.js';
import { HintSystem } from './hints.js';

// Game State (discriminated union pattern from H70 frontend skill)
const GameState = {
  IDLE: 'idle',
  PLAYING: 'playing',
  PUZZLE: 'puzzle',
  VICTORY: 'victory'
};

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');

    // State machine - prevents impossible states
    this.state = {
      status: GameState.IDLE,
      inventory: [],
      solvedPuzzles: new Set(),
      hintsRemaining: 3,
      hintsUsed: 0,
      startTime: null,
      selectedItem: null
    };

    // Modules
    this.room = new Room(this.ctx, this.canvas);
    this.inventory = new Inventory(this.state);
    this.puzzles = new PuzzleManager(this);
    this.hints = new HintSystem(this);

    // DOM elements
    this.timerEl = document.getElementById('timer');
    this.hintsRemainingEl = document.getElementById('hints-remaining');
    this.victoryScreen = document.getElementById('victory-screen');
    this.messageBox = document.getElementById('message-box');

    this.init();
  }

  init() {
    this.bindEvents();
    this.state.status = GameState.PLAYING;
    this.state.startTime = Date.now();
    this.startGameLoop();
    console.log('MindLock initialized - H70 patterns applied');
  }

  bindEvents() {
    // Canvas click - using proper event cleanup pattern
    this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this.canvas.addEventListener('mousemove', this.handleCanvasHover.bind(this));

    // UI buttons
    document.getElementById('hint-button').addEventListener('click', () => {
      this.hints.showHint();
    });

    document.getElementById('message-close').addEventListener('click', () => {
      this.hideMessage();
    });

    document.getElementById('puzzle-close').addEventListener('click', () => {
      this.closePuzzle();
    });

    document.getElementById('play-again').addEventListener('click', () => {
      this.restart();
    });

    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closePuzzle();
        this.hideMessage();
      }
    });
  }

  handleCanvasClick(e) {
    if (this.state.status !== GameState.PLAYING) return;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const hotspot = this.room.getHotspotAt(x, y);

    if (hotspot) {
      this.interactWithHotspot(hotspot);
    }
  }

  handleCanvasHover(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const hotspot = this.room.getHotspotAt(x, y);
    this.canvas.style.cursor = hotspot ? 'pointer' : 'default';
  }

  interactWithHotspot(hotspot) {
    // Check if using item from inventory
    if (this.state.selectedItem) {
      const result = hotspot.useItem(this.state.selectedItem);
      if (result.success) {
        this.inventory.removeItem(this.state.selectedItem);
        this.state.selectedItem = null;
        this.showMessage(result.message);

        if (result.puzzleSolved) {
          this.state.solvedPuzzles.add(result.puzzleId);
          this.checkWinCondition();
        }
      } else {
        this.showMessage(result.message || "That doesn't work here.");
      }
      return;
    }

    // Normal interaction
    switch (hotspot.type) {
      case 'collectible':
        this.inventory.addItem(hotspot.item);
        hotspot.collected = true;
        this.showMessage(`Picked up: ${hotspot.item.name}`);
        break;

      case 'puzzle':
        if (hotspot.requiresPuzzle && !this.state.solvedPuzzles.has(hotspot.requiresPuzzle)) {
          this.showMessage("It's locked. I need to solve something else first.");
          return;
        }
        this.openPuzzle(hotspot.puzzleId);
        break;

      case 'examinable':
        this.showMessage(hotspot.description);
        break;

      case 'door':
        if (this.state.solvedPuzzles.has('final')) {
          this.victory();
        } else {
          this.showMessage("The door is locked. I need to find a way out.");
        }
        break;
    }
  }

  openPuzzle(puzzleId) {
    this.state.status = GameState.PUZZLE;
    this.puzzles.show(puzzleId);
  }

  closePuzzle() {
    this.state.status = GameState.PLAYING;
    document.getElementById('puzzle-modal').classList.add('hidden');
  }

  solvePuzzle(puzzleId, reward) {
    this.state.solvedPuzzles.add(puzzleId);
    this.closePuzzle();

    if (reward) {
      if (reward.item) {
        this.inventory.addItem(reward.item);
        this.showMessage(`Puzzle solved! Found: ${reward.item.name}`);
      } else if (reward.message) {
        this.showMessage(reward.message);
      }
    }

    this.checkWinCondition();
  }

  checkWinCondition() {
    const requiredPuzzles = ['safe', 'keyAssembly', 'symbolLock'];
    const allSolved = requiredPuzzles.every(p => this.state.solvedPuzzles.has(p));

    if (allSolved) {
      this.state.solvedPuzzles.add('final');
      this.showMessage("Click the door to escape!");
    }
  }

  victory() {
    this.state.status = GameState.VICTORY;

    const elapsed = Math.floor((Date.now() - this.state.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    document.getElementById('final-time').textContent =
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('hints-used').textContent = this.state.hintsUsed;

    this.victoryScreen.classList.remove('hidden');
  }

  showMessage(text) {
    document.getElementById('message-text').textContent = text;
    this.messageBox.classList.remove('hidden');
  }

  hideMessage() {
    this.messageBox.classList.add('hidden');
  }

  useHint() {
    if (this.state.hintsRemaining > 0) {
      this.state.hintsRemaining--;
      this.state.hintsUsed++;
      this.hintsRemainingEl.textContent = this.state.hintsRemaining;
      return true;
    }
    return false;
  }

  restart() {
    this.state = {
      status: GameState.PLAYING,
      inventory: [],
      solvedPuzzles: new Set(),
      hintsRemaining: 3,
      hintsUsed: 0,
      startTime: Date.now(),
      selectedItem: null
    };

    this.hintsRemainingEl.textContent = '3';
    this.victoryScreen.classList.add('hidden');
    this.inventory.clear();
    this.room.reset();
  }

  startGameLoop() {
    const loop = () => {
      this.update();
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update() {
    if (this.state.status === GameState.PLAYING) {
      // Update timer
      const elapsed = Math.floor((Date.now() - this.state.startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      this.timerEl.textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
  }

  render() {
    // Clear canvas
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw room
    this.room.render();
  }
}

// Initialize game when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
