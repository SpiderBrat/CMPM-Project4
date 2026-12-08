import { SPRITES } from "../config.js";
import { Collectable } from "../gameobjects/Collectable.js";
import { MassObject } from "../gameobjects/MassObject.js";
import { Player } from "../gameobjects/Player.js";
import { LEVELS } from "./Menu.js";

export class Level extends Phaser.Scene {
  constructor(key, mapName) {
    super(key);
    this.mapName = mapName;
  }

  preload() {
    // for (var i = 0; i < 10; ++i){
    //   this.load.image(`planet${i}`, `assets/kenney_planets/Planets/planet0${i}.png`);
    // }
    this.load.image('background','assets/kenney_space-shooter-remastered/Backgrounds/darkPurple.png');
    this.load.spritesheet('planet_tiles', 'assets/planetsTileset.png',
      { frameWidth: 1280, frameHeight: 1280 });
    this.load.spritesheet('planet_tiles_32', 'assets/planetsTileset_32px.png',
      { frameWidth: 32, frameHeight: 32 });
    // this.load.spritesheet('space_shooter', 'assets/space_shooter_sprites.tsx');


    for (var url in SPRITES) {
      this.load.image(SPRITES[url],`assets/${url}`);
    }
    
    this.tilemap = this.load.tilemapTiledJSON(this.mapName, `assets/maps/${this.mapName}.json`);
  }

  create() {

    // check to ensure the tilemap loaded correctly
    if (!this.cache.tilemap.exists(this.mapName)) {
      console.error(`Missing map file: assets/maps/${this.mapName}.json`);
      this.scene.start('Menu');
      return;
    }

    const map = this.make.tilemap({ key: this.mapName, tileWidth: 32, tileHeight: 32 });
    const tilesets = [
      map.addTilesetImage('planetsTileset', 'planet_tiles'),
      map.addTilesetImage('planetsTileset_32px', 'planet_tiles_32')

    ];
    map.createLayer('background', tilesets);
    var background = this.add.tileSprite(640, 360, 1280, 720, 'background');

    //this.gravity_group = this.add.group("gravity");
    this.gravity_group = this.add.group();
    this.createPlayer(map);
    this.createObjects(map);
    this.setupCamera(map);

    // add projectiles
    // this.projectiles = this.physics.add.group("projectiles");
    this.projectiles = this.physics.add.group();
    this.physics.add.overlap(this.massObjects, this.projectiles, (target, projectile) => {
      projectile.destroy();
    });

    this.dead = false;

    // TODO: add dedicated HUD
    this.fuel_label = this.add.text(0, 0, 'Fuel: ' + this.player.fuel, { fontSize: '32px', fill: '#FFFFFF' }).setScrollFactor(0);

    this.physics.add.collider(this.gravity_group, this.gravity_group);

    this.setupControls();
  }

  setupCamera(map) {
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.player, true, 0.1, 1);

  }

  setupControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE,ESC');
  }

  createObjects(map) {
    const make = (cls, ObjectClass) => this.objectsOfClass(map, cls)
      .map(obj => new ObjectClass(this, map, obj, this.player));

    this.massObjects = make('MassObject', MassObject);
    for (var obj of this.massObjects) {
      this.gravity_group.add(obj);
    }

    make('Collectable', Collectable);
  }

  createPlayer(map) {
    const spawn = this.objectsOfClass(map, 'player')[0];
    this.player = new Player(this, map, spawn);
  }

  objectsOfClass(map, cls) {
    return map.objects
      .flatMap(layer => layer.objects)
      .filter(obj => obj.type === cls);
  }

  // called by player upon making contact with the destination
  onWin(player) {
    // console.log("Win");
    player.disableBody(true, true); // prevent multiple triggers

    // Go to the next level in LEVELS, or the Win screen if this was the last one.
    const index = LEVELS.findIndex(level => level.key === this.scene.key);
    const next = LEVELS[index + 1];
    this.registry.set('cameFromGoal', Boolean(next));
    this.scene.start(next ? next.key : 'Win');
  }

  // called by player upon crashing (TODO? or out of bounds?)
  onLoss() {
    if (this.dead) return; // only trigger once
    this.dead = true;

    // TODO play death animation/sound

    this.scene.start('GameOver');
  }

  update(time) {
    // console.log(this.gravity_group);
    const grav_objects = this.gravity_group.children.entries;

    for (var obj of this.massObjects) {
      obj.update(grav_objects);
    }
    this.player.update(time, this.cursors, this.keys)
    this.player.applyGravity(this.player.getGravity(grav_objects));

    // apply gravity to projectiles
    for (const p of this.projectiles.getChildren()) {
      p.applyGravity(p.getGravity(grav_objects));
    }

    // TODO: move to dedicated HUD
    this.fuel_label.text = "Fuel: " + Math.trunc(this.player.fuel);
  }

}