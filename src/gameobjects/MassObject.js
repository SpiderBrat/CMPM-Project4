import { GravityObject } from "./GravityObject.js"
import { getProp } from "./TileObject.js";

// For Planets and Asteroids
export class MassObject extends GravityObject {
  constructor(scene, map, obj, player){
    super(scene, map, obj);
    this.isDestination = getProp(obj, 'isDestination') ?? false;
    this.type = obj.name ?? 'planet';
    
    // console.log(obj);

    if (this.type == 'planet') {
      this.setImmovable(true);
    } else if (this.type == 'asteroid') {
      // TODO
    }

    this.makeRound();

    scene.physics.add.collider(player, this, () => player.onTouch(this));
    
  }


  makeRound(){
    var radius = this.body.halfWidth -2;
    this.body.setCircle(radius);
  }

}