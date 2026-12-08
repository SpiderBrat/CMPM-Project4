import { GravityObject } from "./GravityObject.js";
import { DEFAULT_SPRITE } from "../config.js";

const PROJECTILE_SPEED = 300;
const PROJECTILE_LIFETIME = 2000; // ms

export class ProjectileObject extends GravityObject {
  constructor(scene, map, player) {
    const obj = {
      x: player.x,
      y: player.y,
      width: 6,
      height: 18,
      properties: [
        { name: 'mass', value: 1 },
        { name: 'initialVelocityX', value: 0 },
        { name: 'initialVelocityY', value: 0 },
      ],
    };
    super(scene, map, obj, DEFAULT_SPRITE['laser']);
    this.setPosition(player.x, player.y);
    this.setAngle(player.body.rotation);

    scene.projectiles.add(this);

    let angle = Phaser.Math.DegToRad(player.body.rotation) - Math.PI / 2;
    scene.physics.velocityFromRotation(angle, PROJECTILE_SPEED, this.body.velocity);

    scene.time.delayedCall(PROJECTILE_LIFETIME, () => this.destroy());
  }
}