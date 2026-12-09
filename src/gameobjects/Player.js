import { DEFAULT_SPRITE } from "../config.js";
import { FuelBar } from "./FuelBar.js";
import { GravityObject } from "./GravityObject.js";
import { Laser } from "./ProjectileObject.js";

const ROTATION_SPEED = 100;
const THRUST_FORCE = 50;
const MAX_FUEL = 1000;
const FUEL_RATE = 30; // units of fuel used per second of thrust
const SHIELD_DUR = 300; // milliseconds of shield duration after first collision
const BLASTER_DUR = 7000; // milliseconds a blaster powerup is active
const BLASTER_FIRE_RATE = 200; // milliseconds between blaster shot

export class Player extends GravityObject {
  constructor(scene, map, obj) {
    super(scene, map, obj, DEFAULT_SPRITE['player']);
    this.map = map;

    this.fuel = MAX_FUEL;
    this.fuelBar = new FuelBar(scene, 105, 30, MAX_FUEL);

    this.thrustSound = scene.sound.add('thrust', { loop: true, volume: 0.3 });
    scene.events.once('shutdown', () => this.thrustSound.stop());

    this.shields = 0;
    this.shieldBreakTimer = 0;
    this.breakShield = false; // request shield break at next update
    
    this.blasterTimer = 0;
    this.fireRateTimer = 0;
    // this.body.debugShowBody = true;
    // this.thrust = getProp(...)

    // handle delta time
    this.last_update = 0;
  }
  // Called by the level every frame with its keyboard keys
  update(time, cursors, keys) {
    const deltaMs = time - this.last_update // added for timer math
    const delta = (deltaMs) / 1000;
    // console.log(time);
    this.last_update = time;
    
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
        dirVector.setAngle(angle - Math.PI / 2); //adjust by 90 deg to acount for angle of 0 being Right not Up
        dirVector.normalize(); // just in case

        let acceleration = THRUST_FORCE / this.mass; 
        let accelVec = new Phaser.Math.Vector2(dirVector.x * acceleration, dirVector.y * acceleration);

        // apply acceleration
        let newVelocity = new Phaser.Math.Vector2(this.body.velocity.x + accelVec.x, this.body.velocity.y + accelVec.y);
        // let newVelocityX = this.body.velocity.x + accelVec.x;
        // let newVelocityY = this.body.velocity.y + accelVec.y;

        // limit infinite velocity
        newVelocity.limit(150);
        // console.log(newVelocity.x, newVelocity.y);

        this.setVelocityX(newVelocity.x);
        this.setVelocityY(newVelocity.y); 
      }
      if (left || right || thrust) {
        this.reduceFuel(FUEL_RATE * delta);
        // this.fuel -= FUEL_RATE * delta;
        // if (this.fuel < 0) this.fuel = 0;
        //
        // console.log(this.fuel);
      }

      // thrust sound effect
      if (thrust && this.fuel > 0) {
        if (!this.thrustSound.isPlaying) this.thrustSound.play();
      } else if (this.thrustSound.isPlaying) {
        this.thrustSound.stop();
      }
    } else {
      
    }

    if (this.shieldEffect) {
      this.shieldEffect.x = this.x;
      this.shieldEffect.y = this.y;
      this.shieldEffect.rotation = Phaser.Math.DegToRad(this.body.rotation);;
    }
    // Break Shield?
    if (this.shieldBreakTimer > 0) {
      this.shieldBreakTimer -= deltaMs;
    } else if (this.breakShield) {
      this.scene.time.delayedCall(SHIELD_DUR, () => { this.removeShieldEffect(); });
      this.shieldBreakTimer = SHIELD_DUR;
    }
    this.breakShield = false;

    if (this.blasterTimer > 0) {
      this.blasterTimer -= deltaMs;      // countdown powerup duration
      this.fireRateTimer -= deltaMs;     // countdown to next shot

      if (this.fireRateTimer <= 0) {
        this.fireRateTimer += BLASTER_FIRE_RATE;
        // fire blaster shot
        new Laser(this.scene, this.map, this);
      }
    } else {
      this.blasterTimer = 0;
      this.fireRateTimer = 0;
    }

  }

  reduceFuel(amount) {
    this.fuel -= amount;
    this.fuelBar.decrease(Math.min(amount, this.fuel));
    if (this.fuel <= 0) {
      this.hp = 0;
    }
  }

  addShieldEffect(){
    if (this.shields > 0) return; // don't add extra effects if already present
    var sprite = this.scene.add.sprite(this.x, this.y, 'shieldEffect');
    let size = this.displayWidth + 5;
    sprite.setDisplaySize(size,size);
    // console.log(sprite);
    this.shieldEffect = sprite;
  }

  removeShieldEffect(){
    this.shields--;
    this.shieldBreakTimer = 0;
    if (this.shields == 0) {
      this.shieldEffect.destroy();
    }
  }

  addBlasterEffect(){
    this.blasterTimer = BLASTER_DUR;
    this.fireRateTimer = 0;
  }

  // Called whenever the player comes into contact with an object  
  onTouch(obj) {
    // console.log(obj);
    // Handle the different types of objects the player can collide with
    const type = obj.type ?? 'Empty';
    switch (type) {
      case 'planet':  // no break because behavior for planets and asteroids should be the same
      case 'asteroid':
      case 'moon':

        //TESTING
        // console.log(obj);

        if (obj.isDestination) {
          this.scene.onWin(this);
        } else {
          if (this.shields > 0 ) {
            // knockback
            this.breakShield = true; // checked with this.shieldBreakTimer in next update
            this.scene.sound.play('shieldBreak');
          } else {
            this.scene.onLoss();
          }
        }
        break;
      case 'fuel_cell':
        this.fuel += obj.value;
        if (this.fuel > MAX_FUEL) this.fuel = MAX_FUEL;
        this.fuelBar.increase(obj.value);
        this.scene.sound.play('pickup');
        break;
      case 'shield':
        this.addShieldEffect();
        this.shields++
        this.scene.sound.play('pickup');
        break;
      case 'blasters':
        this.addBlasterEffect();
        this.scene.sound.play('pickup');
        break;
      case 'Empty':
        console.log("empty type field: ", obj, "\n");
      default:
        console.log("unexpected type: ", type, ". from obj: ", obj, "\n");
    }


  }
}