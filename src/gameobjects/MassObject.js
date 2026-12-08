import { DEFAULT_SPRITE } from "../config.js";
import { GravityObject } from "./GravityObject.js"
import { getProp } from "./TileObject.js";

const DEFAULT_MOON_DIST = 200;
const DEFAULT_MOON_START_ANGLE = 0; // degrees
const DEFAULT_MOON_SPEED = 0.02; // unknown units ... TODO

// For Planets and Asteroids
export class MassObject extends GravityObject {
  constructor(scene, map, obj, player) {
    super(scene, map, obj);
    this.isDestination = getProp(obj, 'isDestination') ?? false;

    if (this.isDestination) {
      // add indicator
      this.preFX.addGlow(0xfac500, 2);
      this.dot = scene.add.sprite(0, 0, 'dot');
      this.dot.setSize(5,5);
      this.dot.setDisplaySize(5,5);
    }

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

    scene.physics.add.collider(this, player, () => player.onTouch(this));

  }

  makeMoon(scene, player) {
    // get initial position
    let dirVec = Phaser.Math.Vector2.UP;
    dirVec.setAngle(Phaser.Math.DegToRad(this.moonStartAngle));
    dirVec.normalize();
    let size = this.displayWidth / 5;
    let dist = this.displayWidth + this.moonDist + size;
    let posVec = new Phaser.Math.Vector2(this.x + (dirVec.x * dist), this.y + (dirVec.y * dist));

    var m = scene.physics.add.sprite(posVec.x, posVec.y, DEFAULT_SPRITE['moon']);
  
    m.setSize(size, size);
    m.setDisplaySize(size, size);
    makeRound(m);

    // initalize necessary properties/collision
    m.mass = this.mass / 10;
    m.type = 'moon'; // necessary for player.onTouch
    scene.gravity_group.add(m);
    scene.physics.add.collider(m, player, () => player.onTouch(m));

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
    if (this.isDestination) {
      let bounds = this.scene.cameras.main.worldView;
      let show_dot = false;
      this.dot.x = this.x;
      this.dot.y = this.y;
      if (this.x < bounds.left) {
        this.dot.x = bounds.left + 10;
        show_dot = true;
      }
      if (this.x > bounds.right) {
        this.dot.x = bounds.right - 10;
        show_dot = true;
      }
      if (this.y < bounds.top) {
        this.dot.y = bounds.top + 10;
        show_dot = true;
      }
      if (this.y > bounds.bottom) {
        this.dot.y = bounds.bottom - 10;
        show_dot = true;
      }
      this.dot.visible = show_dot;
    }
  }




}

export function makeRound(obj) {
  const nonPixeled = (obj.texture.key == "planet_tiles");
  var scale = nonPixeled ? 120 : 3; // adjust for different widths depending on tileset used
  var radius = (obj.body.width / 2) - scale;//(2 * (obj.scaleX));
  obj.body.setCircle(radius);
  obj.body.setOffset(obj.width/2 - radius, obj.height/2 - radius);
  obj.body.setBounce(1);
}