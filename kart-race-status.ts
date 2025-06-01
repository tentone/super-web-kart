import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { Kart } from "./kart";
import { Startline } from "./startline";
import { Scene } from "three";


export class RaceStatus extends GameObject {
    /**
     * List of karts
     */
    public karts: KartRaceStatus[] = [];

    /**
     * Starting line.
     */
    public startingLine: Startline = null;

    public async init(gameObjects: GameObject[]): Promise<void> {
        this.karts = gameObjects.filter((go) => go instanceof Kart).map((kart) => new KartRaceStatus(kart as Kart));
        
        this.startingLine = gameObjects.find((go) => go instanceof Startline) as Startline;
    }

    public create(scene: Scene, world: World): void {}

    public destroy(scene: Scene, world: World): void {}

    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {
        // Update laps for each kart
        this.karts.forEach((kartStatus) => {
            
        });
    }
}

export class KartRaceStatus {
    /**
     * Kart instance.
     */
    public kart: Kart = null;

    /**
     * Number of laps completed by the kart.
     */
    public laps: number = 0;

    public constructor(kart: Kart = null) {
        this.kart = kart;
        this.laps = 0;
    }
}