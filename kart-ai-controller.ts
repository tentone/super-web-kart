import { Kart } from "./kart";
import { BufferGeometry, Intersection, Line, LineBasicMaterial, Mesh, Quaternion, Raycaster, Scene, Vector3 } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { KartController } from "./kart-controller";

export class KartRaycaster {
    /**
     * Raycaster object.
     */
    public raycaster: Raycaster = new Raycaster();

    /**
     * Number of rays.
     */ 
    public rays: number = 10;

    /**
     * Raycaster debug lines.
     */
    public rayDebug: Line[] = [];

    /**
     * Ray distance (distance that the kart can see).
     */
    public rayDistance: number = 10;

    /**
     * Ray angle (angle between each ray).
     */
    public rayAngle: number = Math.PI / this.rays;

    public constructor(kart: Kart) {
        // Raycaster debug lines
        for (let i = 0; i < this.rays; i++) {
            const angle = this.rayAngle * i;

            const rayDirection = new Vector3(Math.cos(angle), 0, Math.sin(angle));
            rayDirection.normalize();
            rayDirection.multiplyScalar(this.rayDistance);

            const rayOrigin = new Vector3( 0, 0.3, 0 );
            const rayEnd = rayOrigin.clone().add(rayDirection);

            const material = new LineBasicMaterial({
                color: 0xffffff
            });

            const points = [];
            points.push(rayOrigin);
            points.push(rayEnd);
            
            const geometry = new BufferGeometry().setFromPoints( points );
            
            const line = new Line( geometry, material );
            this.rayDebug.push(line);
            kart.mesh.add(line);
        }
    }
    
    public update(kart: Kart,scene: Scene): void {
        for (let i = 0; i < this.rays; i++) {
            const angle = this.rayAngle * i;

            const kartDirection = new Quaternion();
            kart.mesh.getWorldQuaternion(kartDirection);

            const rayOrigin = kart.mesh.position.clone();

            const rayDirection = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
            rayDirection.applyQuaternion(kartDirection);
            rayDirection.normalize();

            this.raycaster.set(rayOrigin, rayDirection);
            
            const intersections = this.raycaster.intersectObjects(scene.children, true);

            if (intersections.length > 0) {
                let intersection: Intersection = null;
                for (const it of intersections) {
                    if(it.object instanceof Mesh) {
                        intersection = it;
                        break;
                    }
                }

                if(intersection) {
                    const distance = intersection.distance;
                    if (distance < 2) {
                        // Red
                        // @ts-ignore
                        this.rayDebug[i].material.color.set(0xff0000);
                    } else if (distance < 5) {
                        // Yellow
                        // @ts-ignore
                        this.rayDebug[i].material.color.set(0xffff00);
                    } else {
                        // @ts-ignore
                        this.rayDebug[i].material.color.set(0x00ff00);
                    }
                }
            }
        }
    }
}

/**
 * Kart AI controller
 */
export class KartAIController implements KartController {
    /**
     * Kart object.
     */
    public kart: Kart;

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
        return 1.0;
    }

    public getBrake(): number {
        return 0.0;
    }

    public reset(): boolean {
        return false;
    }
}
