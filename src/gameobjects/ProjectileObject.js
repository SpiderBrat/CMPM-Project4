import { GravityObject } from "./GravityObject.js";
import { DEFAULT_SPRITE } from "../config.js";

const LASER_SPEED = 300;
const LASER_LIFETIME = 2000; // ms

const ASTEROID_SPEED = 80;
const ASTEROID_SIZE = 20;
const ASTEROID_LIFETIME = 30000; // ms

export class ProjectileObject extends GravityObject {
  constructor(scene, map, x, y, width, height, key, group, lifetime) {
    const obj = {
      x: x,
      y: y,
      width: width,
      height: height,
      properties: [
        { name: 'mass', value: 1 },
        { name: 'initialVelocityX', value: 0 },
        { name: 'initialVelocityY', value: 0 },
      ],
    };
    super(scene, map, obj, key);
    this.setPosition(x, y);

    group.add(this); // add before setting velocity, the group resets it

    scene.time.delayedCall(lifetime, () => this.destroy());
  }

  launch(angle, speed) {
    this.scene.physics.velocityFromRotation(angle, speed, this.body.velocity);
  }
}

// projectile created by the "Blasters" power-up
export class Laser extends ProjectileObject {
  constructor(scene, map, player) {
    super(scene, map, player.x, player.y, 6, 18, DEFAULT_SPRITE['laser'], scene.lasers, LASER_LIFETIME);
    this.setAngle(player.body.rotation);
    this.launch(Phaser.Math.DegToRad(player.body.rotation) - Math.PI / 2, LASER_SPEED);
    scene.sound.play('laser', { volume: 0.3 });
  }
}

// projectile created by the the level itself every few seconds
export class Asteroid extends ProjectileObject {
  constructor(scene, map, x, y, targetX, targetY) {
    super(scene, map, x, y, ASTEROID_SIZE, ASTEROID_SIZE, DEFAULT_SPRITE['asteroid'], scene.asteroids, ASTEROID_LIFETIME);
    this.launch(Phaser.Math.Angle.Between(x, y, targetX, targetY), ASTEROID_SPEED);
    this.setAngularVelocity(Phaser.Math.Between(-90, 90)); // spin
  }
}