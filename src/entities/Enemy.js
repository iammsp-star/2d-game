// Enemy Ship Entities: Basic and Sine-wave types

export class Enemy {
  /**
   * @param {number} gameWidth
   * @param {number} gameHeight
   */
  constructor(gameWidth, gameHeight) {
    this.gameWidth = gameWidth;
    this.gameHeight = gameHeight;
    this.width = 38;
    this.height = 34;
    this.active = false;
  }

  /**
   * Initialize or recycle an enemy instance
   * @param {string} type - 'basic' or 'sine'
   * @param {number} x - spawn x coordinate
   * @param {number} y - spawn y coordinate
   * @param {number} speed - descent velocity (px/sec)
   * @param {number} scoreValue - points awarded on kill
   */
  reset(type, x, y, speed, scoreValue) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.startX = x;
    this.speed = speed;
    this.scoreValue = scoreValue;
    this.active = true;
    
    // Wave parameters for sine enemies
    this.sineTime = Math.random() * 100; // random offset phase
    this.sineAmplitude = 50 + Math.random() * 60; // horizontal range
    this.sineFrequency = 2.0 + Math.random() * 1.5; // oscillation speed
  }

  /**
   * Update enemy physics positioning
   * @param {number} dt - Delta time
   */
  update(dt) {
    // Constant vertical descent
    this.y += this.speed * dt;

    if (this.type === 'sine') {
      this.sineTime += dt * this.sineFrequency;
      // Calculate horizontal oscillation around starting X
      this.x = this.startX + Math.sin(this.sineTime) * this.sineAmplitude;
      
      // Clamp within playable bounds
      const minX = 10;
      const maxX = this.gameWidth - this.width - 10;
      if (this.x < minX) this.x = minX;
      if (this.x > maxX) this.x = maxX;
    }
  }

  /**
   * Render enemy vector graphics to canvas
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    ctx.save();

    if (this.type === 'basic') {
      // Basic enemies: Ruby Red Triangles
      ctx.strokeStyle = '#ff0055';
      ctx.fillStyle = 'rgba(255, 0, 85, 0.1)';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff0055';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      // Nose facing downwards
      ctx.moveTo(this.x + this.width / 2, this.y + this.height);
      // Right wing top
      ctx.lineTo(this.x + this.width, this.y);
      // Rear engine connection
      ctx.lineTo(this.x + this.width / 2 + 6, this.y + 6);
      ctx.lineTo(this.x + this.width / 2 - 6, this.y + 6);
      // Left wing top
      ctx.lineTo(this.x, this.y);
      ctx.closePath();
      
      ctx.fill();
      ctx.stroke();

      // Core cockpit dot
      ctx.fillStyle = '#ff0055';
      ctx.beginPath();
      ctx.arc(this.x + this.width / 2, this.y + this.height * 0.4, 3, 0, Math.PI * 2);
      ctx.fill();

    } else if (this.type === 'sine') {
      // Sine wave enemies: Glowing Amber Hexagons/Diamonds
      ctx.strokeStyle = '#ffae00';
      ctx.fillStyle = 'rgba(255, 174, 0, 0.1)';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#ffae00';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      // Top tip
      ctx.moveTo(this.x + this.width / 2, this.y);
      // Top right
      ctx.lineTo(this.x + this.width, this.y + this.height * 0.3);
      // Bottom right
      ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
      // Nose/Bottom tip
      ctx.lineTo(this.x + this.width / 2, this.y + this.height);
      // Bottom left
      ctx.lineTo(this.x, this.y + this.height * 0.7);
      // Top left
      ctx.lineTo(this.x, this.y + this.height * 0.3);
      ctx.closePath();

      ctx.fill();
      ctx.stroke();

      // Wing tip detail lines
      ctx.beginPath();
      ctx.moveTo(this.x + this.width * 0.2, this.y + this.height * 0.5);
      ctx.lineTo(this.x + this.width * 0.8, this.y + this.height * 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Get the Axis-Aligned Bounding Box (AABB) hit box
   */
  getHitbox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }
}
