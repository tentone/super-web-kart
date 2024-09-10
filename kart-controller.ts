import { Keyboard, Gamepad, Keys, GamepadAxis, GamepadButton} from "syncinput";
import { Kart } from "./kart";
import { BufferGeometry, Intersection, Line, LineBasicMaterial, Mesh, Quaternion, Raycaster, Scene, Vector3 } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";

/**
 * Kart controller object.
 */
export interface KartController {
    /**
     * Create the kart controller
     */
    create(kart: Kart): void;

    /**
     * Destroy the kart controller.
     */
    destroy(): void;

    /**
     * Update the kart controller.
     */
    update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void;

    /**
     * Get the steering value from -1 to 1.
     */
    getSteering(): number;

    /**
     * Get the accelerator value from 0 to 1.
     */
    getAccelerator(): number;

    /**
     * Get the brake value from 0 to 1.
     */
    getBrake(): number;

    /**
     * Reset the kart.
     */
    reset(): boolean;
}

/**
 * Kart AI controller
 */
export class KartAIController implements KartController {
    /**
     * Kart object.
     */
    public kart: Kart;

    /**
     * Raycaster object to detect walls.
     */
    public raycaster: Raycaster = new Raycaster();

    /**
     * Number of rays to cast.
     */
    public rays: number = 10;

    /**
     * Raycaster debug lines.
     */
    public rayDebug: Line[] = [];

    /**
     * Distance to cast the rays.
     */
    public rayDistance: number = 10;
    
    /**
     * Angle between each ray.
     */
    public rayAngle: number = Math.PI / this.rays;

    public create(kart: Kart): void {
        this.kart = kart;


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
            points.push( rayOrigin );
            points.push( rayEnd );
            
            const geometry = new BufferGeometry().setFromPoints( points );
            
            const line = new Line( geometry, material );
            this.rayDebug.push(line);
            kart.mesh.add(line);
        }
    }

    public destroy(): void {}

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {
        for (let i = 0; i < this.rays; i++) {
            const angle = this.rayAngle * i;

            const kartDirection = new Quaternion();
            kart.mesh.getWorldQuaternion(kartDirection);


            const rayOrigin = this.kart.mesh.position.clone();
            const rayDirection = new Vector3(Math.cos(angle), 0, Math.sin(angle));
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

/**
 * Kart player controller.
 */
export class KartPlayerController {
    /**
     * Keyboard object.
     */
    public keyboard: Keyboard = null;

    /**
     * Gamepad object.
     */
    public gamepad: Gamepad = null;

    public create(): void {
        this.keyboard = new Keyboard();
        this.gamepad = new Gamepad();
    }

    public destroy(): void {
        this.keyboard.destroy();
        this.gamepad.destroy();
    }

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {
        this.keyboard.update();
        this.gamepad.update();
    }

    public getSteering(): number {
        let steering = 0;

        if (this.keyboard.keyPressed(Keys.A)) {
            steering += 1;
        }
        if (this.keyboard.keyPressed(Keys.D)) {
            steering -= 1;
        }

        if (this.gamepad.connected) {
            steering = -this.gamepad.getAxis(GamepadAxis.LEFT_HOR);
        }

        return steering;
    }

    public getAccelerator(): number {
        let accelerator = 0;

        if (this.keyboard.keyPressed(Keys.W)) {
            accelerator += 1;
        }
        if (this.keyboard.keyPressed(Keys.S)) {
            accelerator -= 1;
        }

        if (this.gamepad.connected) {
            accelerator = this.gamepad.getAnalogueButton(GamepadButton.RIGHT_TRIGGER_B);
        }

        return accelerator;
    }

    public getBrake(): number {
        let brake = 0;

        if (this.keyboard.keyPressed(Keys.SPACEBAR)) {
            brake = 1;
        }

        if (this.gamepad.connected) {
            brake = this.gamepad.getAnalogueButton(GamepadButton.LEFT_TRIGGER_B);
        }

        return brake;
    }

    public reset(): boolean {
        if (this.gamepad.connected) {
            return this.gamepad.buttonJustPressed(GamepadButton.Y);
        }

        return this.keyboard.keyJustPressed(Keys.R);
    }
}

