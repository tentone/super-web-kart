import { Scene } from "three";
import { GameObject } from "./game-object";
import { World } from "world/World";

/**
 * Kart class.
 */
export class Kart extends GameObject {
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