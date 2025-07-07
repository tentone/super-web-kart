import { Kart } from "./kart";
import { Scene, Vector3 } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { KartController } from "./kart-controller";
import { KartRaycaster } from "./kart-raycaster";
import { TrackBlock } from "./track-block";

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
     * Closest track block to the kart.
     */
    private targetBlock: TrackBlock = null;

    /**
     * Constructor.
     * 
     * @param kart 
     */
    public create(kart: Kart, scene: Scene): void {
        this.kart = kart;
        this.raycaster = new KartRaycaster(kart, scene);
    }

    public destroy(): void {}

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {

        this.raycaster.update(kart, scene);

        // Find closest track block to the kart
        let minDist = Infinity;
        this.targetBlock = null;
        for (const obj of gameObjects) {
            if (obj instanceof TrackBlock) {
                const d = obj.pos.clone().sub(kart.mesh.position).length();
                if (d < minDist) {
                    minDist = d;
                    this.targetBlock = obj;
                }
            }
        }
    }

    public getSteering(): number {
        let steering = 0.0;

        if (this.targetBlock) {
            const targetPoint = this.targetBlock.pos.clone().add(this.targetBlock.direction.clone().multiplyScalar(10));

            const desired = targetPoint.clone().sub(this.kart.mesh.position);
            desired.y = 0;
            desired.normalize();

            const forward = this.kart.mesh.getWorldDirection(new Vector3());
            forward.y = 0;
            forward.normalize();

            let angle = Math.atan2(desired.x, desired.z) - Math.atan2(forward.x, forward.z);
            angle = (angle + Math.PI) % (2 * Math.PI) - Math.PI;
            steering += angle / Math.PI;
        }

        if (this.raycaster.rays[0] < 10) {
            steering += (10 - this.raycaster.rays[0]) / 20;
        }

        if (this.raycaster.rays[4] < 10) {
            steering -= (10 - this.raycaster.rays[4]) / 20;
        }
        return steering;
    }

    public getAccelerator(): number {
        if (this.targetBlock) {
            const forward = this.kart.mesh.getWorldDirection(new Vector3());
            const targetDir = this.targetBlock.direction.clone();
            let angle = Math.atan2(targetDir.x, targetDir.z) - Math.atan2(forward.x, forward.z);
            angle = Math.abs((angle + Math.PI) % (2 * Math.PI) - Math.PI);
            if (angle > Math.PI / 4) {
                return 0.5;
            }
        }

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
