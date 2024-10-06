import { Kart } from "./kart";
import { BufferGeometry, Intersection, Line, LineBasicMaterial, Mesh, Quaternion, Raycaster, Scene, Vector3 } from "three";

export class KartRaycaster {
    /**
     * Raycaster object.
     */
    public raycaster: Raycaster = new Raycaster();

    /**
     * Number of rays.
     */ 
    public rayCount: number = 5;

    /**
     * Raycaster debug lines.
     */
    public rayDebug: Line[] = [];

    /**
     * Ray distance (distance that the kart can see).
     */
    public rayDistance: number = 30;

    /**
     * Ray angle (angle between each ray).
     */
    public rayAngle: number = Math.PI / this.rayCount;

    /**
     * Ray start angle.
     */
    public rayStart: number = Math.PI + this.rayAngle / 2;

    /**
     * Ray offset relative to the kart.
     */
    public rayOffset: Vector3 = new Vector3(0, 0.3, 0);

    /**
     * Ignore ray intersections with objects smaller than this size.
     */
    public ignoreDistance: number = 2;

    /**
     * The distance of the rays measured from the kart.
     */
    public rays: number[] = [];

    /**
     * Constructor.
     * 
     * @param kart 
     * @param scene 
     */
    public constructor(kart: Kart, scene: Scene) {
        // Raycaster debug lines
        for (let i = 0; i < this.rayCount; i++) {
            const angle = this.rayAngle * i + this.rayStart;

            const rayDirection = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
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
            
            const geometry = new BufferGeometry().setFromPoints(points);
            
            const line = new Line(geometry, material);
            this.rayDebug.push(line);
            kart.mesh.add(line);
        }
    }
    
    public update(kart: Kart, scene: Scene): void {
        for (let i = 0; i < this.rayCount; i++) {
            const angle = this.rayAngle * i + this.rayStart;

            const kartDirection = new Quaternion();
            kart.mesh.getWorldQuaternion(kartDirection);

            const rayOrigin = kart.mesh.position.clone();
            rayOrigin.add(this.rayOffset);

            const rayDirection = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
            rayDirection.applyQuaternion(kartDirection);
            rayDirection.normalize();

            this.raycaster.set(rayOrigin, rayDirection);
            this.raycaster.far = this.rayDistance;
            this.raycaster.near = this.ignoreDistance;

            const intersections = this.raycaster.intersectObjects(scene.children, true);
     
            let intersection: Intersection = null;
            for (const it of intersections) {
                if(it.object instanceof Mesh && it.distance > this.ignoreDistance) {
                    intersection = it;
                    break;
                }
            }

            this.rays[i] = intersection ? intersection.distance : this.rayDistance;

            if(intersection) {
                const distance = intersection.distance;
                if (distance < 4) {
                    // Red
                    // @ts-ignore
                    this.rayDebug[i].material.color.set(0xff0000);
                } else if (distance < 8) {
                    // Orange
                    // @ts-ignore
                    this.rayDebug[i].material.color.set(0xffaa00);
                } else if (distance < 10) {
                    // Yellow
                    // @ts-ignore
                    this.rayDebug[i].material.color.set(0xffff00);
                }
            } else {
                // @ts-ignore
                this.rayDebug[i].material.color.set(0x00ff00);
            }
        }
    }
}
