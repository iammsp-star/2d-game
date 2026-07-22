// High performance Delta-Time based Animation Loop

export class GameLoop {
  /**
   * @param {Function} onTick - Callback executed each frame with deltaTime (seconds)
   */
  constructor(onTick) {
    this.onTick = onTick;
    this.animationFrameId = null;
    this.lastTime = 0;
    this.isRunning = false;
  }

  /**
   * Start the loop execution
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animationFrameId = requestAnimationFrame((time) => this.tick(time));
  }

  /**
   * Stop the loop execution
   */
  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Frame tick execution handler
   * @param {number} timestamp - Current frame timestamp in ms
   */
  tick(timestamp) {
    if (!this.isRunning) return;

    // Calculate elapsed time in seconds (Delta Time)
    let deltaTime = (timestamp - this.lastTime) / 1000.0;
    
    // Prevent giant jumps when the window goes out of focus or frame freezes (max 100ms step)
    if (deltaTime > 0.1) {
      deltaTime = 0.1;
    }
    
    this.lastTime = timestamp;

    // Run the physics/drawing tick
    this.onTick(deltaTime);

    // Queue next frame
    this.animationFrameId = requestAnimationFrame((time) => this.tick(time));
  }
}
