// Glowing Particle Entity for Explosion Effects

export class Particle {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.color = '#ff0055';
    this.size = 2;
    this.alpha = 1.0;
    this.decayRate = 1.5;
    this.active = false;
  }

  /**
   * Reset particle attributes for recycling from object pool
   * @param {number} x
   * @param {number} y
   * @param {string} color - Hex code of particle glow
   */
  reset(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.alpha = 1.0;
    
    // Decelerate and fade configuration
    this.size = 2.0 + Math.random() * 4.0;
    this.decayRate = 1.2 + Math.random() * 1.6; // duration ~ 0.4s to 0.8s
    
    // Radial explosion velocity
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 220; // radial blast velocity
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    
    this.active = true;
  }

  /**
   * Update particle drift and fade
   * @param {number} dt
   */
  update(dt) {
    // Apply velocity
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Apply friction/drag
    this.vx *= 0.94;
    this.vy *= 0.94;
    
    // Apply fade
    this.alpha -= this.decayRate * dt;
    if (this.alpha <= 0) {
      this.alpha = 0;
      this.active = false;
    }
  }

  /**
   * Draw the particle with alpha transparency
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    ctx.save();
    
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 6;
    ctx.shadowColor = this.color;
    
    // Draw glowing small box
    ctx.beginPath();
    ctx.rect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    ctx.fill();
    
    ctx.restore();
  }
}
