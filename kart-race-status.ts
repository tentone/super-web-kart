import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { Kart } from "./kart";
import { Startline } from "./startline";
import { Scene, Vector3 } from "three";


export class RaceStatus extends GameObject {
    /**
     * List of karts
     */
    public karts: KartRaceStatus[] = [];

    /**
     * Starting line.
     */
    public startingLine: Startline = null;

    /**
     * DOM element used to display lap counts.
     */
    public element: HTMLElement = null;

    public async init(gameObjects: GameObject[]): Promise<void> {
        this.karts = gameObjects.filter((go) => go instanceof Kart).map((kart) => new KartRaceStatus(kart as Kart));
        
        this.startingLine = gameObjects.find((go) => go instanceof Startline) as Startline;
    }

    public create(scene: Scene, world: World): void {
        this.element = document.createElement('div');
        this.element.style.position = 'absolute';
        this.element.style.top = '0';
        this.element.style.right = '0';
        this.element.style.color = 'white';
        this.element.style.fontFamily = 'Arial';
        this.element.style.fontSize = '18px';
        document.body.appendChild(this.element);
    }

    public destroy(scene: Scene, world: World): void {
        if (this.element) {
            this.element.remove();
            this.element = null;
        }
    }

    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {
        if (!this.startingLine) {
            return;
        }

        const linePos = this.startingLine.pos ?? this.startingLine.mesh.position;
        const normal = new Vector3(Math.sin(this.startingLine.rot), 0, Math.cos(this.startingLine.rot));

        // Update laps for each kart
        this.karts.forEach((kartStatus, index) => {
            const pos = kartStatus.kart.body.position as any as Vector3;
            const rel = pos.clone().sub(linePos);
            const dot = rel.dot(normal);

            if (kartStatus.lastDot !== undefined && kartStatus.lastDot < 0 && dot >= 0) {
                kartStatus.laps += 1;
            }

            kartStatus.lastDot = dot;
        });

        if (this.element) {
            this.element.innerHTML = this.karts.map((ks, i) => `Kart ${i + 1}: ${ks.laps}`).join('<br>');
        }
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

    /**
     * Last dot product for start line crossing detection.
     */
    public lastDot: number = undefined;

    public constructor(kart: Kart = null) {
        this.kart = kart;
        this.laps = 0;
    }
}