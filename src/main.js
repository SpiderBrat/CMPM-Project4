import { GameOver } from './scenes/GameOver.js';
import { Level } from './scenes/Level.js';
import { Menu, LEVELS } from './scenes/Menu.js';
import { Win } from './scenes/Win.js';

const levelScenes = LEVELS.map(level => {
    return new Level(level.key, level.mapName);
});

const config = {
    type: Phaser.AUTO,
    title: 'Interplanetery Navigator',
    description: '',
    parent: 'game-container',
    width: 640,//1280,
    height: 360,//720,
    backgroundColor: '#000000',
    pixelArt: true,
    physics: {
        default: "arcade", 
        arcade: {
            debug: false
        },
        },
    scene: [
        Menu, ...levelScenes, GameOver, Win
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
}

new Phaser.Game(config);
            