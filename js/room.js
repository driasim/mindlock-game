// Room rendering and hotspot management

export class Room {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
    this.hotspots = this.createHotspots();
    this.backgroundLoaded = false;

    // Draw placeholder room
    this.drawRoom();
  }

  createHotspots() {
    return [
      {
        id: 'safe',
        type: 'puzzle',
        puzzleId: 'safe',
        x: 900, y: 200, width: 120, height: 150,
        description: 'A wall safe with a 4-digit combination lock.',
        collected: false,
        useItem: () => ({ success: false, message: "The safe needs a combination, not an item." })
      },
      {
        id: 'desk',
        type: 'puzzle',
        puzzleId: 'keyAssembly',
        requiresPuzzle: null,
        x: 100, y: 400, width: 200, height: 150,
        description: 'An old wooden desk with a locked drawer.',
        collected: false,
        useItem: (item) => {
          if (item.id === 'key') {
            return { success: true, message: "The drawer opens!", puzzleSolved: true, puzzleId: 'keyAssembly' };
          }
          return { success: false, message: "That doesn't fit." };
        }
      },
      {
        id: 'painting',
        type: 'examinable',
        x: 500, y: 100, width: 200, height: 250,
        description: 'A strange painting with symbols: Triangle, Circle, Square, Star.',
        collected: false,
        useItem: () => ({ success: false })
      },
      {
        id: 'clock',
        type: 'examinable',
        x: 750, y: 80, width: 80, height: 80,
        description: 'The clock is stopped at 3:00.',
        collected: false,
        useItem: () => ({ success: false })
      },
      {
        id: 'book',
        type: 'examinable',
        x: 350, y: 450, width: 60, height: 80,
        description: 'An open book. The page number is 7.',
        collected: false,
        useItem: () => ({ success: false })
      },
      {
        id: 'plant',
        type: 'collectible',
        x: 50, y: 300, width: 80, height: 120,
        description: 'A potted plant.',
        item: { id: 'keyPart1', name: 'Broken Key (Part 1)', icon: 'key1' },
        collected: false,
        useItem: () => ({ success: false })
      },
      {
        id: 'rug',
        type: 'collectible',
        x: 400, y: 550, width: 300, height: 100,
        description: 'A dusty rug on the floor.',
        item: { id: 'keyPart2', name: 'Broken Key (Part 2)', icon: 'key2' },
        collected: false,
        useItem: () => ({ success: false })
      },
      {
        id: 'symbolBox',
        type: 'puzzle',
        puzzleId: 'symbolLock',
        x: 1050, y: 400, width: 100, height: 100,
        description: 'A box with symbol buttons on it.',
        collected: false,
        useItem: () => ({ success: false, message: "The box has buttons, not a keyhole." })
      },
      {
        id: 'door',
        type: 'door',
        x: 550, y: 150, width: 180, height: 400,
        description: 'The exit door. It is locked.',
        collected: false,
        useItem: (item) => {
          if (item.id === 'masterKey') {
            return { success: true, message: "The door unlocks!", puzzleSolved: true, puzzleId: 'final' };
          }
          return { success: false, message: "This key doesn't fit." };
        }
      },
      {
        id: 'calendar',
        type: 'examinable',
        x: 200, y: 150, width: 80, height: 100,
        description: 'A calendar showing January 1st.',
        collected: false,
        useItem: () => ({ success: false })
      }
    ];
  }

  getHotspotAt(x, y) {
    return this.hotspots.find(h => {
      if (h.collected && h.type === 'collectible') return false;
      return x >= h.x && x <= h.x + h.width &&
             y >= h.y && y <= h.y + h.height;
    });
  }

  drawRoom() {
    const ctx = this.ctx;

    // Floor
    ctx.fillStyle = '#3d2914';
    ctx.fillRect(0, 500, 1280, 220);

    // Walls
    ctx.fillStyle = '#4a3c31';
    ctx.fillRect(0, 0, 1280, 500);

    // Wall texture lines
    ctx.strokeStyle = '#3d2f25';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 100 + 50);
      ctx.lineTo(1280, i * 100 + 50);
      ctx.stroke();
    }
  }

  render() {
    this.drawRoom();
    this.drawHotspots();
  }

  drawHotspots() {
    const ctx = this.ctx;

    this.hotspots.forEach(h => {
      if (h.collected && h.type === 'collectible') return;

      // Draw based on type
      switch (h.id) {
        case 'safe':
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#888';
          ctx.fillRect(h.x + 30, h.y + 60, 60, 30);
          break;

        case 'desk':
          ctx.fillStyle = '#5c3d2e';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#4a3021';
          ctx.fillRect(h.x + 10, h.y + 50, 80, 40);
          break;

        case 'painting':
          ctx.fillStyle = '#8b7355';
          ctx.fillRect(h.x - 10, h.y - 10, h.width + 20, h.height + 20);
          ctx.fillStyle = '#1a237e';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          // Symbols
          ctx.fillStyle = '#ffd700';
          ctx.font = '30px Arial';
          ctx.fillText('△ ○ □ ☆', h.x + 20, h.y + 130);
          break;

        case 'clock':
          ctx.beginPath();
          ctx.arc(h.x + 40, h.y + 40, 40, 0, Math.PI * 2);
          ctx.fillStyle = '#fff';
          ctx.fill();
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 3;
          ctx.stroke();
          // Hands showing 3:00
          ctx.beginPath();
          ctx.moveTo(h.x + 40, h.y + 40);
          ctx.lineTo(h.x + 70, h.y + 40);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(h.x + 40, h.y + 40);
          ctx.lineTo(h.x + 40, h.y + 15);
          ctx.stroke();
          break;

        case 'book':
          ctx.fillStyle = '#8b4513';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#f5f5dc';
          ctx.fillRect(h.x + 5, h.y + 5, h.width - 10, h.height - 10);
          ctx.fillStyle = '#333';
          ctx.font = '14px Arial';
          ctx.fillText('p.7', h.x + 15, h.y + 45);
          break;

        case 'plant':
          ctx.fillStyle = '#8b4513';
          ctx.fillRect(h.x + 10, h.y + 80, 60, 40);
          ctx.fillStyle = '#228b22';
          ctx.beginPath();
          ctx.arc(h.x + 40, h.y + 50, 35, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'rug':
          ctx.fillStyle = '#8b0000';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.strokeStyle = '#daa520';
          ctx.lineWidth = 3;
          ctx.strokeRect(h.x + 10, h.y + 10, h.width - 20, h.height - 20);
          break;

        case 'symbolBox':
          ctx.fillStyle = '#4a4a4a';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#222';
          // Buttons
          ctx.fillRect(h.x + 10, h.y + 10, 35, 35);
          ctx.fillRect(h.x + 55, h.y + 10, 35, 35);
          ctx.fillRect(h.x + 10, h.y + 55, 35, 35);
          ctx.fillRect(h.x + 55, h.y + 55, 35, 35);
          break;

        case 'door':
          ctx.fillStyle = '#5c4033';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#3d2817';
          ctx.fillRect(h.x + 10, h.y + 10, h.width - 20, h.height - 20);
          // Door handle
          ctx.fillStyle = '#daa520';
          ctx.beginPath();
          ctx.arc(h.x + 150, h.y + 220, 10, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'calendar':
          ctx.fillStyle = '#fff';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#ff0000';
          ctx.fillRect(h.x, h.y, h.width, 25);
          ctx.fillStyle = '#333';
          ctx.font = '40px Arial';
          ctx.fillText('1', h.x + 25, h.y + 75);
          break;
      }
    });
  }

  reset() {
    this.hotspots = this.createHotspots();
  }
}
