const FUEL_CELL_AMOUNT = 300
const BLASTER_DURATION = 30 // measured in seconds

import { DEFAULT_SPRITE } from "../config.js";
import { TileObject, getProp } from "./TileObject.js";
export class Collectable extends TileObject {
  constructor(scene, map, obj, player) {
    // check for default sprite
    if (obj.name) {
      var key = DEFAULT_SPRITE[obj.name];
    }

    super(scene, map, obj, key);

    // save the name of the object from tiled to distinguish type
    // expected: 'fuel_cell', 'shield', or 'blasters'
    this.type = obj.name ?? 'Empty'

    // Quantity of fuel, number of shields
    this.value = getProp(obj, 'value') ?? this.defaultValue();

    scene.physics.add.overlap(player, this, () => this.onTouch(player));

  }

  defaultValue() {
    switch (this.type) {
      case 'fuel_cell':
        return FUEL_CELL_AMOUNT;
        break;
      case 'shield':
        return 1;
        break;
      case 'blasters':
        return BLASTER_DURATION;
        break;
      default:
        return 0; // unexpected type
    }
  }

  onTouch(player) {
    // let player handle the appropriate effects of colliding with this.
    player.onTouch(this);
    // Turn off the body and hide the sprite, so it can't be picked up twice
    this.disableBody(true, true);
  }
}