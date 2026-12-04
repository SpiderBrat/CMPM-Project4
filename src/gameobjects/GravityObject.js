import { TileObject, getProp } from "./TileObject.js";

export class GravityObject extends TileObject {
  constructor(scene, map, obj, _key) {
    super(scene, map, obj, _key);
    
    this.mass = getProp(obj, 'mass');
    this.setVelocityX(getProp(obj, 'initialVelocityX'));
    this.setVelocityY(getProp(obj, 'initialVelocityY'));
    this.netForce = Phaser.Math.Vector2.ZERO;

  }

  // get the net force from gravity on this object given all other gravity objects
  // called by Start.
  getGravity(objects) {
    this.netForce = new Phaser.Math.Vector2(0, 0); // not resetting to zero properly
    for (var obj of objects) {
      let forceVec = this.gravityTowards(obj);
      this.netForce.x += forceVec.x;
      this.netForce.y += forceVec.y;
    }
    return this.netForce;
  }


  // get the gravity applied to this by a given mass object
  gravityTowards(other) {
    const thisPos = new Phaser.Math.Vector2(this.x, this.y);
    const thatPos = new Phaser.Math.Vector2(other.x, other.y);
    if ((thisPos.x == thatPos.x) && (thisPos.y == thatPos.y)) {
      // console.log("same pos\n");
      return Phaser.Math.Vector2.ZERO;
    }
    let dir = new Phaser.Math.Vector2((other.x - this.x), (other.y - this.y)); 
    dir.normalize();
    const force = (this.mass * other.mass) / thisPos.distanceSq(thatPos);
    const forceVec = new Phaser.Math.Vector2(dir.x * force, dir.y * force);
    return forceVec;
  }

  // get and apply acceleration. F = M*A  => A = F/M
  applyGravity(netForce){
    let acceleration = new Phaser.Math.Vector2(netForce.x / this.mass, netForce.y / this.mass);
    const velocityX = this.body.velocity.x;
    const velocityY = this.body.velocity.y;
    let newVelocityX = velocityX + acceleration.x;
    let newVelocityY = velocityY + acceleration.y;
    this.setVelocityX(newVelocityX);
    this.setVelocityY(newVelocityY);
    // this.body.setAcceleration(acceleration.x, acceleration.y);    
  }


  
}