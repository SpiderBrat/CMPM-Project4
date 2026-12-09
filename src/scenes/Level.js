import { SPRITES } from "../config.js";
import { Collectable } from "../gameobjects/Collectable.js";
import { MassObject } from "../gameobjects/MassObject.js";
import { Player } from "../gameobjects/Player.js";
import { Asteroid } from "../gameobjects/ProjectileObject.js";
import { LEVELS } from "./Menu.js";

const ASTEROID_SPAWN_DELAY = 4000; // ms between asteroid spawns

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
    
    // sound effects
    this.load.audio('laser', 'assets/audio/kenney_digital-audio/Audio/laser1.ogg');
    this.load.audio('explosion', 'assets/audio/kenney_sci-fi-sounds/Audio/explosionCrunch_001.ogg');
    this.load.audio('pickup', 'assets/audio/kenney_digital-audio/Audio/powerUp7.ogg');
    this.load.audio('shieldBreak', 'assets/audio/kenney_digital-audio/Audio/phaserDown3.ogg');
    this.load.audio('crash', 'assets/audio/kenney_impact-sounds/Audio/impactMining_000.ogg');
    this.load.audio('win', 'assets/audio/kenney_digital-audio/Audio/threeTone2.ogg');
    this.load.audio('thrust', 'assets/audio/kenney_sci-fi-sounds/Audio/thrusterFire_000.ogg');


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
    var background = this.add.tileSprite(640, 360, map.widthInPixels * 2, map.heightInPixels * 2, 'background');

    this.gravity_group = this.add.group();
    this.createPlayer(map);
    this.createObjects(map);
    this.setupCamera(map);

    // add lasers
    this.lasers = this.physics.add.group();
    // lasers die when hitting a planet
    this.physics.add.overlap(this.massObjects, this.lasers, (target, laser) => {
      laser.destroy();
    });

    // add asteroids
    this.asteroids = this.physics.add.group();
    // lasers destroy asteroids
    this.physics.add.overlap(this.asteroids, this.lasers, (asteroid, laser) => {
      asteroid.destroy();
      laser.destroy();
      this.sound.play('explosion', { volume: 0.5 });
    });

    // an asteroid calls the onTouch func (kills the player)
    this.physics.add.overlap(this.player, this.asteroids, (player, asteroid) => {
      asteroid.destroy();
      player.onTouch({ type: 'asteroid' });
    });

    // asteroids break when they hit a planet (massObject)
    this.physics.add.overlap(this.massObjects, this.asteroids, (target, asteroid) => {
      asteroid.destroy();
    });

    // spawn asteroids every once in a while (every ASTEROID_SPAWN_DELAY / 1000 seconds)
    this.time.addEvent({
      delay: ASTEROID_SPAWN_DELAY,
      loop: true,
      callback: () => this.spawnAsteroid(map),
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

    this.sound.play('win');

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

    this.sound.play('crash');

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

    // apply gravity to lasers
    for (const p of this.lasers.getChildren()) {
      p.applyGravity(p.getGravity(grav_objects));
    }

    // appy gravity to asteroids and destroy if out of bounds
    const bounds = this.physics.world.bounds;
    for (const a of [...this.asteroids.getChildren()]) {
      a.applyGravity(a.getGravity(grav_objects));

      // clean up once it's flown off the other side
      if (a.x < bounds.left - 100 || a.x > bounds.right + 100 ||
          a.y < bounds.top - 100 || a.y > bounds.bottom + 100) {
        a.destroy();
      }
    }

    // TODO: move to dedicated HUD
    this.fuel_label.text = "Fuel: " + Math.trunc(this.player.fuel);
  }

  spawnAsteroid(map) {
    const w = map.widthInPixels;
    const h = map.heightInPixels;
    const margin = 50; // spawn off screen

    let x, y, targetX, targetY;
    if (Phaser.Math.Between(0, 1) === 0) {
      // left to right
      x = -margin;
      y = Phaser.Math.Between(0, h);
      targetX = w + margin;
      targetY = Phaser.Math.Between(0, h);
    } else {
      // top to bottom
      x = Phaser.Math.Between(0, w);
      y = -margin;
      targetX = Phaser.Math.Between(0, w);
      targetY = h + margin;
    }

    // flip direction half the time
    if (Phaser.Math.Between(0, 1) === 0) {
      [x, targetX] = [targetX, x];
      [y, targetY] = [targetY, y];
    }

    new Asteroid(this, map, x, y, targetX, targetY);
  }

}