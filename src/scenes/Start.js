import { MassObject } from "../gameobjects/MassObject.js";

export class Start extends Phaser.Scene{
  constructor(){
    super('Start');
  }

  preload() {
    // for (var i = 0; i < 10; ++i){
    //   this.load.image(`planet${i}`, `assets/kenney_planets/Planets/planet0${i}.png`);
    // }
    this.load.spritesheet('planet_tiles', 'assets/planetsTileset.png',
      { frameWidth: 1280, frameHeight: 1280});
    this.load.spritesheet('planet_tiles_32', 'assets/planetsTileset_32px.png',
      { frameWidth: 32, frameHeight: 32});
    
    this.tilemap = this.load.tilemapTiledJSON('testMap', 'assets/maps/TestMap.json');
  }

  create(){
    const map = this.make.tilemap({key: 'testMap', tileWidth: 32, tileHeight: 32});
    const tilesets = [
      map.addTilesetImage('planetsTileset', 'planet_tiles'),
      map.addTilesetImage('planetsTileset_32px', 'planet_tiles_32')
      
    ];
    map.createLayer('background', tilesets);

    this.gravity_group = this.add.group("gravity");
    this.createObjects(map);
    this.setupCamera(map);

    this.physics.add.collider(this.gravity_group, this.gravity_group);

  }

  setupCamera(map) {
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
  }

  createObjects(map) {
    const make = (cls, ObjectClass) => this.objectsOfClass(map, cls)
        .map(obj => new ObjectClass(this, map, obj));
    
    this.massObjects = make('MassObject', MassObject);
    for (var obj of this.massObjects) {
      this.gravity_group.add(obj);
    }
  }

  objectsOfClass(map, cls) {
    return map.objects
        .flatMap(layer => layer.objects)
        .filter(obj => obj.type === cls);
  }

  update(){
    // console.log(this.massObjects);
    for (var obj of this.massObjects) {
      let force = obj.getGravity(this.massObjects);
      obj.applyGravity(force);
    }

  }

  // update(){

  // }
}