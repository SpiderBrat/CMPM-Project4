import { TileObject } from "./TileObject";

export class GravityObject extends TileObject {
  constructor(scene, map, obj) {
    super(scene, map, obj);
    this.mass = getProp(obj, 'mass');
    setVelocityX(getProp(obj, 'initialVelocityX'));
    setVelocityY(getProp(obj, 'initialVelocityY'));
  }

  // get the gravity applied to this by a given mass object
  gravityTo(other) {
    const thisPos = new Phaser.Math.Vector2(this.x, this.y);
    const thatPos = new Phaser.Math.Vector2(other.x, other.y);
    var dir = new Phaser.Math.Vector2((this.x - other.x), (this.y - other.y));
    dir.normalize();
    const force = (this.mass * other.mass) / thisPos.distanceSq(thatPos);
    const forceVec = new Phaser.Math.Vector2(dir.x * force, dir.y * force);
    return forceVec;

  }


  
}