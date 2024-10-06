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
    public create(kart: Kart, scene: Scene): void {
        this.raycaster = new KartRaycaster(kart, scene);
    }

    public destroy(): void {}

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {

        this.raycaster.update(kart, scene);



    }

    public getSteering(): number {
        let steering = 0.0;

        if (this.raycaster.rays[0] < 10) {
            steering += (10 - this.raycaster.rays[0]) / 20;
        }
        
        if (this.raycaster.rays[4] < 10) {
            steering -= (10 - this.raycaster.rays[4]) / 20;
        }
        return steering;
    }

    public getAccelerator(): number {
        if (this.raycaster.rays[2] < 30) {
            return 0.5;
        }

        if (this.raycaster.rays[1] < 5 || this.raycaster.rays[3] < 5) {
            return 0.5;
        }

        return 1.0;
    }

    public getBrake(): number {
        return 0.0;
    }

    public reset(): boolean {
        return false;
    }
}
