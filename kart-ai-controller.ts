import { Kart } from "./kart";
import { Scene } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { KartController } from "./kart-controller";
import { KartRaycaster } from "./kart-raycaster";

/**
 * Kart AI controller
 */
export class KartAIController implements KartController {
    /**
     * Kart object.
     */
    public kart: Kart;

    /**
     * Kart raycaster.
     */
    public raycaster: KartRaycaster;

    /**
     * Constructor.
     * 
     * @param kart 
     */
    public create(kart: Kart): void {
        this.raycaster = new KartRaycaster(kart);
    }

    public destroy(): void {}

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {
        this.raycaster.update(kart, scene);
    }

    public getSteering(): number {
        // TODO

        return 0.0;
    }

    public getAccelerator(): number {
        return 1.0;
    }

    public getBrake(): number {
        return 0.0;
    }

    public reset(): boolean {
        return false;
    }
}
