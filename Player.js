import { ProjectileObject } from "./ProjectileObject";

export class Player extends ProjectileObject {
  constructor(scene, map, obj) {
    super(scene, map, obj);

  }
  // Called by the level every frame with its keyboard keys
  update(time, cursors, keys) {
    const left  = cursors.left.isDown  || keys.A.isDown;
    const right = cursors.right.isDown || keys.D.isDown;
    const thrust  = Phaser.Input.Keyboard.JustDown(cursors.up)
                   || Phaser.Input.Keyboard.JustDown(keys.W)
                   || (Phaser.Input.Keyboard.JustDown(keys.SPACE) && !keys.SPACE.originalEvent.repeat);
  }
}