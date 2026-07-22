// Player Space Fighter Entity

export class Player {
  /**
   * @param {number} gameWidth
   * @param {number} gameHeight
   */
  constructor(gameWidth, gameHeight) {
    this.gameWidth = gameWidth;
    this.gameHeight = gameHeight;
    
    this.width = 44;
    this.height = 48;
    
    this.reset();
  }

  /**
   * Reset player state to initial conditions
   */
  reset() {
    this.x = this.gameWidth / 2 - this.width / 2;
    this.y = this.gameHeight - 100; // Positioned near bottom
    this.speed = 450; // Pixels per second
    
    this.cooldownTimer = 0;
    this.cooldownDuration = 0.18; // Seconds between shots
    
    this.lives = 3;
    this.maxLives = 3;
    
    this.isInvulnerable = false;
    this.invulnDuration = 1.5; // Invulnerable for 1.5 seconds after hit
    this.invulnTimer = 0;
    
    this.engineFlameScale = 1.0;
  }

  /**
   * Decrease player lives and trigger temporary invulnerability
   * @returns {boolean} - true if player is dead (0 lives)
   */
  takeDamage() {
    if (this.isInvulnerable) return false;
    
    this.lives--;
    if (this.lives > 0) {
      this.isInvulnerable = true;
      this.invulnTimer = this.invulnDuration;
    }
    return this.lives <= 0;
  }

  /**
   * Check if weapon is ready to fire
   */
  canShoot() {
    return this.cooldownTimer <= 0;
  }

  /**
   * Reset the shoot cooldown timer
   */
  resetCooldown() {
    this.cooldownTimer = this.cooldownDuration;
  }

  /**
   * Update position, weapon cooldown, and invulnerability timers
   * @param {number} dt - Delta time
   * @param {number} inputDir - Direction of input (-1, 0, 1)
   */
  update(dt, inputDir) {
    // Update movement
    this.x += inputDir * this.speed * dt;
    
    // Contain to screen boundaries
    if (this.x < 10) {
      this.x = 10;
    } else if (this.x > this.gameWidth - this.width - 10) {
      this.x = this.gameWidth - this.width - 10;
    }

    // Update weapon cooldown
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= dt;
    }

    // Update invulnerability timer
    if (this.isInvulnerable) {
      this.invulnTimer -= dt;
      if (this.invulnTimer <= 0) {
        this.isInvulnerable = false;
      }
    }

    // Oscillate engine exhaust flame height for anim effect
    this.engineFlameScale = 0.8 + Math.random() * 0.5;
  }

  /**
   * Draw the player ship onto the canvas
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    // If invulnerable, flash the ship model
    if (this.isInvulnerable && Math.floor(Date.now() / 80) % 2 === 0) {
      return;
    }

    ctx.save();

    // Set neon teal styling
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00f3ff';
    ctx.lineJoin = 'miter';

    // Draw thruster plume
    ctx.fillStyle = '#ffb700';
    ctx.shadowColor = '#ffb700';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2 - 6, this.y + this.height - 4);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height + 14 * this.engineFlameScale);
    ctx.lineTo(this.x + this.width / 2 + 6, this.y + this.height - 4);
    ctx.closePath();
    ctx.fill();

    // Reset shadow color back to teal for ship structure
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 12;

    // Begin ship path
    ctx.beginPath();
    
    // Tip/Nose of the fighter
    ctx.moveTo(this.x + this.width / 2, this.y);
    
    // Right wing slope
    ctx.lineTo(this.x + this.width, this.y + this.height - 12);
    // Right back fin inward indent
    ctx.lineTo(this.x + this.width - 8, this.y + this.height - 4);
    // Engine bay connection
    ctx.lineTo(this.x + this.width / 2 + 10, this.y + this.height - 4);
    ctx.lineTo(this.x + this.width / 2 + 8, this.y + this.height - 10);
    ctx.lineTo(this.x + this.width / 2 - 8, this.y + this.height - 10);
    ctx.lineTo(this.x + this.width / 2 - 10, this.y + this.height - 4);
    // Left wing fin indent
    ctx.lineTo(this.x + 8, this.y + this.height - 4);
    // Left wing slope
    ctx.lineTo(this.x, this.y + this.height - 12);
    
    ctx.closePath();
    ctx.stroke();

    // Sleek cockpit window drawing
    ctx.fillStyle = 'rgba(0, 243, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y + 12);
    ctx.lineTo(this.x + this.width / 2 + 6, this.y + 24);
    ctx.lineTo(this.x + this.width / 2 - 6, this.y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Get the Axis-Aligned Bounding Box (AABB) hit box
   */
  getHitbox() {
    // Return a slightly padded hitbox for fairer collision feel
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height - 8
    };
  }
}
