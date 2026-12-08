import { DEFAULT_SPRITE, SPRITES } from "../config.js";

export class TileObject extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, map, obj, _key) {
    const { x, y, key, frame } = tileInfo(map, obj);
    if (_key === undefined) {
      super(scene, x, y, key, frame);
    } else {
      super(scene, x, y, _key);
    }
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // this.scale = 0.025; // may or may not be necessary


    // this.height = obj.height;
    // this.width = obj.width;
    // this.setSize(obj.width, obj.height);
    this.setDisplaySize(obj.width, obj.height);
    applyRotationAndFlip(this, obj);
    // this.setDebug(true, true, 0x0000FF);
  }
}

// ---- Tiled helpers ----

// Where to put a tile object's sprite, and which spritesheet + frame it uses
export function tileInfo(map, obj) {
  // Find which tileset the gid belongs to, to get the right spritesheet + frame
  const tileset = map.tilesets.find(ts => ts.containsTileIndex(obj.gid));

  // Tiled positions tile objects by their BOTTOM-left corner and rotates them around
  // that corner; Phaser sprites use their center. So turn the corner-to-center offset
  // by the object's rotation to find where the center ends up.
  const angle = Phaser.Math.DegToRad(obj.rotation ?? 0);
  const halfW = obj.width / 2;
  const halfH = obj.height / 2;

  // const _key = tileset.image?.key ?? SPRITES[tileset.name.slice(3)];
  return {
    x: obj.x + halfW * Math.cos(angle) + halfH * Math.sin(angle),
    y: obj.y + halfW * Math.sin(angle) - halfH * Math.cos(angle),
    key: tileset?.image?.key,
    frame: tileset ? obj.gid - tileset.firstgid : undefined,
  };
}

// Makes a sprite match the object's rotation and flips in Tiled.
// Tiled stores flips in the top bits of the gid. Phaser already took them out of obj.gid
// when it loaded the map and saved them as obj.flippedHorizontal / obj.flippedVertical.
export function applyRotationAndFlip(sprite, obj) {
  sprite.setAngle(obj.rotation ?? 0);
  sprite.setFlipX(obj.flippedHorizontal);
  sprite.setFlipY(obj.flippedVertical);
}

// Tiled stores custom properties as [{ name, type, value }, ...]
export function getProp(obj, name) {
  return obj.properties?.find(p => p.name === name)?.value;
}
