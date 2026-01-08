// Inventory management module

export class Inventory {
  constructor(gameState) {
    this.state = gameState;
    this.container = document.getElementById('inventory-bar');
  }

  addItem(item) {
    this.state.inventory.push(item);
    this.render();
  }

  removeItem(item) {
    const index = this.state.inventory.findIndex(i => i.id === item.id);
    if (index > -1) {
      this.state.inventory.splice(index, 1);
      this.render();
    }
  }

  hasItem(itemId) {
    return this.state.inventory.some(i => i.id === itemId);
  }

  canCombine(item1Id, item2Id) {
    // Key parts combination
    if ((item1Id === 'keyPart1' && item2Id === 'keyPart2') ||
        (item1Id === 'keyPart2' && item2Id === 'keyPart1')) {
      return {
        result: { id: 'key', name: 'Assembled Key', icon: 'key' },
        consume: ['keyPart1', 'keyPart2']
      };
    }
    return null;
  }

  combineItems(item1Id, item2Id) {
    const combination = this.canCombine(item1Id, item2Id);
    if (combination) {
      // Remove consumed items
      combination.consume.forEach(id => {
        const item = this.state.inventory.find(i => i.id === id);
        if (item) this.removeItem(item);
      });

      // Add result
      this.addItem(combination.result);
      return combination.result;
    }
    return null;
  }

  render() {
    this.container.innerHTML = '';

    this.state.inventory.forEach(item => {
      const el = document.createElement('div');
      el.className = 'inventory-item';
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', item.name);
      el.setAttribute('tabindex', '0');
      el.dataset.itemId = item.id;

      // Item icon (text placeholder)
      el.innerHTML = `<span style="font-size: 24px;">${this.getItemEmoji(item.id)}</span>`;

      // Click to select
      el.addEventListener('click', () => this.selectItem(item, el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          this.selectItem(item, el);
        }
      });

      // Drag support
      el.draggable = true;
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.id);
        this.state.selectedItem = item;
      });

      this.container.appendChild(el);
    });
  }

  selectItem(item, element) {
    // If already selected, deselect
    if (this.state.selectedItem?.id === item.id) {
      this.state.selectedItem = null;
      element.classList.remove('selected');
      return;
    }

    // Check for combination
    if (this.state.selectedItem) {
      const combined = this.combineItems(this.state.selectedItem.id, item.id);
      if (combined) {
        window.game.showMessage(`Combined into: ${combined.name}`);
        this.state.selectedItem = null;
        return;
      }
    }

    // Select this item
    document.querySelectorAll('.inventory-item').forEach(el => {
      el.classList.remove('selected');
    });
    element.classList.add('selected');
    this.state.selectedItem = item;
  }

  getItemEmoji(itemId) {
    const emojis = {
      keyPart1: '🔑',
      keyPart2: '🗝️',
      key: '🔐',
      masterKey: '🏆',
      note: '📜'
    };
    return emojis[itemId] || '📦';
  }

  clear() {
    this.state.inventory = [];
    this.render();
  }
}
