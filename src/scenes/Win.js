// Shown after the last level. Enter or Space goes back to the menu.
export class Win extends Phaser.Scene {
  constructor() {
    super('Win');
  }

  create() {
    this.add.text(320, 140, 'YOU WIN!', { fontSize: '64px', fill: '#fac500' })
      .setOrigin(0.5)
      .preFX.addGlow(0xfac500, 2);

    this.add.text(320, 260, 'Press ENTER or SPACE', { fontSize: '24px', fill: '#FFF' }).setOrigin(0.5);

    // event.repeat is true when the key is just being held down from the level,
    // so it only counts a fresh press
    const backToMenu = (event) => {
      if (!event.repeat) this.scene.start('Menu');
    };
    this.input.keyboard.on('keydown-ENTER', backToMenu);
    this.input.keyboard.on('keydown-SPACE', backToMenu);
  }
}
