import { GravityObject } from "./GravityObject.js"

export class MassObject extends GravityObject {
  constructor(scene, map, obj){
    super(scene, map, obj);
    this.makeRound();
    // this.body.isCircle = true;
  }


  makeRound(){
    var radius = this.body.halfWidth -2;
    this.body.setCircle(radius);

  }

}