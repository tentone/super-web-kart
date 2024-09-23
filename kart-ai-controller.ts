import { Kart } from "./kart";
import { Scene } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { KartController } from "./kart-controller";

/**
 * Kart AI controller
 */
export class KartAIController implements KartController {
    /**
     * Kart object.
     */
    public kart: Kart;

    /**
     * Constructor.
     * 
     * @param kart 
     */
    public create(kart: Kart): void {
    }

    public destroy(): void {}

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {
    }

    public getSteering(): number {
        // TODO

        return 0.0;
    }

    public getAccelerator(): number {
        return 0.5;
    }

    public getBrake(): number {
        return 0.0;
    }

    public reset(): boolean {
        return false;
    }
}
