import { GravityObject } from "./GravityObject.js";
const ROTATION_SPEED = 100;
const THRUST_FORCE = 100;
const MAX_FUEL = 1000;


export class Player extends GravityObject {
  constructor(scene, map, obj) {
    super(scene, map, obj);
    this.fuel = MAX_FUEL;

    this.body.debugShowBody = true;
    // this.thrust = getProp(...)

  }
  // Called by the level every frame with its keyboard keys
  update(time, cursors, keys) {
    const left  = cursors.left.isDown  || keys.A.isDown;
    const right = cursors.right.isDown || keys.D.isDown;
    const thrust  = cursors.up.isDown || keys.W.isDown || keys.SPACE.isDown;
    
    if (this.fuel > 0) {
      // Left/Right rotation
      let v = 0;
      if (left) v -= ROTATION_SPEED;
      if (right) v += ROTATION_SPEED;
      this.setAngularVelocity(v);
    
      // testing
      // console.log(this.body.angle, " - ", this.body.rotation, "\n");


      if (thrust) {
        // calculate direction vector
        let dirVector = Phaser.Math.Vector2.UP;
        let angle = Phaser.Math.DegToRad(this.body.rotation);
        dirVector.setAngle(angle);
        dirVector.normalize(); // just in case

        let acceleration = THRUST_FORCE / this.mass; 
        let accelVec = new Phaser.Math.Vector2(dirVector.x * acceleration, dirVector.y * acceleration);
        // apply acceleration
        let newVelocityX = this.body.velocity.x + accelVec.x;
        let newVelocityY = this.body.velocity.y + accelVec.y;
        this.setVelocityX(newVelocityX);
        this.setVelocityY(newVelocityY); 
      }
    } 


  }

  // Called whenever the player comes into contact with an object  
  onTouch(obj) {
    // console.log(obj);
    // Pseudo code for handling different types of objects the player can collide with
    /* 
    const type = object type
    switch (type):
      case 'destination':
        win
        break;
      case 'planet':
      case 'asteroid':
        check for shield
        game over
        break;
      case 'fuel_cell':
        refuel
        break;
      case 'powerup':
        activate power
        break;
    */


  }
}