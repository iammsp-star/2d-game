// Keyboard Input Handler for non-blocking player movement

export class InputHandler {
  constructor() {
    this.keys = {};
    
    // Bind listeners
    this.keydownListener = this.onKeyDown.bind(this);
    this.keyupListener = this.onKeyUp.bind(this);
    this.blurListener = this.reset.bind(this);
    
    this.start();
  }

  start() {
    window.addEventListener('keydown', this.keydownListener);
    window.addEventListener('keyup', this.keyupListener);
    // keyup never arrives if focus is lost mid-press, which would leave keys stuck
    window.addEventListener('blur', this.blurListener);
  }

  stop() {
    window.removeEventListener('keydown', this.keydownListener);
    window.removeEventListener('keyup', this.keyupListener);
    window.removeEventListener('blur', this.blurListener);
    this.keys = {};
  }

  onKeyDown(e) {
    // Prevent default scrolling keys for arcade controls
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys[e.code] = true;
  }

  onKeyUp(e) {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys[e.code] = false;
  }

  /**
   * Get horizontal direction multiplier
   * @returns {number} -1 for left, 1 for right, 0 for idle
   */
  getHorizontalDirection() {
    let direction = 0;
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
      direction -= 1;
    }
    if (this.keys['ArrowRight'] || this.keys['KeyD']) {
      direction += 1;
    }
    return direction;
  }

  /**
   * Check if player is firing weapon
   * @returns {boolean}
   */
  isFiring() {
    return !!this.keys['Space'];
  }

  /**
   * Reset all key states (e.g. on game pause or restart)
   */
  reset() {
    this.keys = {};
  }
}
