# Interplanetary Navigator

# Group Members
- Alexander Kirkman (designed level 2)
    - Unique feature: "blasters"
- Liam Castillo Huff (designed level 1)
    - Unique feature: "shield" 

# Mechanics
- Use A and D (left arrow key and right arrow key) to aim the spacecraft
- Use Space/W to boost forward, depleting fuel
- If the spacecraft hits a Planet/Asteroid/Moon, it crashes
- The spacecraft will be drawn faster towards objects with more mass
- The goal is to avoid all hazards on your way to your destination
- If the spacecraft runs into the goal, you win the level
- There are three collectables: "fuel_cell", "shield", and "blasters"
    - "fuel_cell" -> adds to the player's fuel
    - "shield" (level1) -> protects the player from a single hit
    - "blasters" (level2) -> for 7 seconds the player shoots lasers that destroy small asteroids
- Small asteroids spawn on the map border every 4 seconds and kill the player on contact
- When the fuel runs out, the player has a few seconds to drift into the goal before they must reset the level

# Rubric Evaluation
- Use of a physics based gravity system: 5/5
    - The gravity system is in place and functions as expected. MassObjects pull other objects
    towards them (changing both vectors) with power proportional to their own mass and the other object's mass.
- Use of a physics based thrust system: 1/1
    - The thrust system is in place and functions as expected. The player's movement mimics a boat
    in open water (except with even less friction). Thrust and turn also deplete fuel reserves.
- Use of a fuel system with collectables: 2/2
    - The fuel system is in place and functions as expected. The fuel depletes with every forced movement
    from the player, and refills when they pick up a fuel cell collectable. We also implemented the groundwork
    here for two other collectable power-ups.
- Use of buffs/debuffs: 2/2
    - We implemented both a "shield" and "blasters" power-up. The shield protects the player from a single impact
    then is depleted. The blasters destroy small asteroids for 7 seconds (not the asteroids placed in Tiled but the smaller
    asteroids that spawn every 4 seconds along the border of the map). We replaced the initial "solar flare" debuff with a
    shield buff during development, because we felt the game was already challenging enough and a buff was the better option.

# Game Features
- There are no unlockable features; completing a level takes the player from level x to level x+1
- Some planets have moons that orbit them, where the moon size and speed is proportional to the planet mass
- Your spacecraft can go off screen outside the camera view of the map, which lets the player do fun maneuvers,
but they had better remember which way their spacecraft was facing.
- Lasers from the blasters also curve around objects with mass, so you can bend shots around planets