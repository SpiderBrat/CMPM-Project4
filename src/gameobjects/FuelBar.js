// adapted from: https://phaser.io/examples/v3.85.0/game-objects/graphics/view/health-bars-demo

export class FuelBar {

    constructor (scene, x, y, max, color=0xff00000, width=200, height=20, border_width=3)
    {
        this.bar = new Phaser.GameObjects.Graphics(scene).setScrollFactor(0);
        this.bar.setDepth(11);
        this.width = width;
        this.height = height;
        this.border_width = border_width;
        this.x = x - this.width/2;
        this.y = y;
        this.max = max;
        this.value = max;
        this.color = color;
        this.p = (this.width - 2*this.border_width) / this.max;//100;

        this.draw();

        scene.add.existing(this.bar);
    }

    decrease (amount)
    {
        this.value -= amount;

        if (this.value < 0)
        {
            this.value = 0;
        }

        this.draw();

        return (this.value === 0);
    }

    increase (amount)
    {
        this.value += amount;

        if (this.value > this.max)
        {
            this.value = this.max;
        }

        this.draw();

        return (this.value === this.max);
    }

    draw ()
    {
        this.bar.clear();

        //  BG
        this.bar.fillStyle(0x000000);
        this.bar.fillRect(this.x, this.y, this.width, this.height);

        //  Health

        this.bar.fillStyle(0xdfdfdf);
        this.bar.fillRect(this.x + this.border_width, this.y + this.border_width, this.width-2*this.border_width, this.height - 2*this.border_width);

        this.bar.fillStyle(this.color);

        var d = Math.floor(this.p * this.value);

        this.bar.fillRect(this.x + this.border_width, this.y + this.border_width, d, this.height - 2*this.border_width);
    }

}