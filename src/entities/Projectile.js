// Projectile Entity (Lasers) for Player and Enemy combat

export class Projectile {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.width = 4;
    this.height = 16;
    this.speedY = 0;
    this.isEnemy = false;
    this.color = '#00f3ff';
    this.active = false;
  }

  /**
   * Reset laser attributes for recycling from object pool
   * @param {number} x
   * @param {number} y
   * @param {number} speedY - Vertical velocity (pixels per second)
   * @param {boolean} isEnemy - True if shot by enemy
   * @param {string} color - Hex code of the glow color
   */
  reset(x, y, speedY, isEnemy, color) {
    this.x = x;
    this.y = y;
    this.speedY = speedY;
    this.isEnemy = isEnemy;
    this.color = color || (isEnemy ? '#ff5500' : '#00f3ff');
    this.active = true;
  }

  /**
   * Update laser position
   * @param {number} dt
   */
  update(dt) {
    this.y += this.speedY * dt;
  }

  /**
   * Draw the glowing laser beam
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    ctx.save();
    
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.width;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Axis-Aligned Bounding Box (AABB) hitbox
   */
  getHitbox() {
    return {
      x: this.x - this.width / 2,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }
}
