import { Scene } from "three";
import { GameObject } from "./game-object";
import { World } from "world/World";

export interface KartController {
    
}

/**
 * Kart class, represents the player's kart.
 * 
 * Can be controlled by the player or AI.
 */
export class Kart extends GameObject {
    public controller: KartController = null;

    constructor() {
        super();

        
    }

    public async init(): Promise<void> {

    }
    
    public create(scene: Scene, world: World): void {

    }
    
    public destroy(scene: Scene, world: World): void {
    }
    
    public update(delta: number): void {
    }

    public render(delta: number): void {
    }
}