import { DEFAULT_SPRITE } from "../config.js";
import { GravityObject } from "./GravityObject.js"
import { getProp } from "./TileObject.js";

const DEFAULT_MOON_DIST = 30;
const DEFAULT_MOON_START_ANGLE = 0; // degrees
const DEFAULT_MOON_SPEED = 0.02; // unknown units ... TODO

// For Planets and Asteroids
export class MassObject extends GravityObject {
  constructor(scene, map, obj, player) {
    super(scene, map, obj);
    this.isDestination = getProp(obj, 'isDestination') ?? false;
    this.hasMoon = getProp(obj, 'hasMoon') ?? false;
    if (this.hasMoon) {
      this.moonDist = getProp(obj, 'moonDistance') ?? DEFAULT_MOON_DIST;
      this.moonStartAngle = getProp(obj, 'moonStartAngle') ?? DEFAULT_MOON_START_ANGLE;
      this.moonSpeed = getProp(obj, 'moonSpeed') ?? DEFAULT_MOON_SPEED;
      this.makeMoon(scene, player);
    }
    this.type = obj.name ?? 'planet'; // default type is planet

    // console.log(obj);

    if (this.type == 'planet') {
      this.setImmovable(true);
    } else if (this.type == 'asteroid') {
      // TODO
      // add collider with blasters
    }

    makeRound(this);

    scene.physics.add.collider(player, this, () => player.onTouch(this));

  }

  makeMoon(scene, player) {
    // get initial position
    let dirVec = Phaser.Math.Vector2.UP;
    dirVec.setAngle(Phaser.Math.DegToRad(this.moonStartAngle));
    dirVec.normalize();
    let posVec = new Phaser.Math.Vector2(this.x + (dirVec.x * this.moonDist), this.y + (dirVec.y * this.moonDist));

    var m = scene.physics.add.sprite(posVec.x, posVec.y, DEFAULT_SPRITE['moon']);
    let size = this.displayWidth / 5;
    m.setSize(size,size);
    m.setDisplaySize(size, size);
    makeRound(m);

    // initalize necessary properties/collision
    m.mass = this.mass / 10;
    m.type = 'moon'; // necessary for player.onTouch
    scene.gravity_group.add(m);
    scene.physics.add.collider(player, m, () => player.onTouch(m));

    this.moon = m;
  }

  update(massObjects) {
    if (this.type != 'planet') {
      let force = this.getGravity(massObjects);
      this.applyGravity(force);
    }

    if (this.hasMoon) {

      Phaser.Math.RotateAroundDistance(this.moon, this.x, this.y, this.moonSpeed, this.moonDist);
    }
  }


 

}

export function makeRound(obj) {
  var radius = obj.body.halfWidth;
  obj.body.setCircle(radius);
}