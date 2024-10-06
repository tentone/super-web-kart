import { Kart } from "./kart";
import { Scene } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";

/**
 * Kart controller object.
 */
export interface KartController {
    /**
     * Create the kart controller
     */
    create(kart: Kart, scene: Scene): void;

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
