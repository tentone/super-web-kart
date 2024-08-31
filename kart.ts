import { AxesHelper, Group, Scene } from "three";
import { GameObject } from "./game-object";
import { World } from "cannon-es";
import { Keyboard } from "syncinput";
import { LoaderUtils } from "./loader-utils";

/**
 * Kart controller object.
 */
export interface KartController {

    // TODO <ADD CODE HERE>   
}

/**
 * Kart class, represents the player's kart.
 * 
 * Can be controlled by the player or AI.
 */
export class Kart extends GameObject {
    public keyboard: Keyboard = null;
    
    /**
     * kart model.
     */
    public kart: Group = null;

    public async init(): Promise<void> {
        this.keyboard = new Keyboard();
        
        const kart = await LoaderUtils.loadGLTF('assets/cars/race.glb');
        kart.scene.rotation.set(Math.PI, 0, Math.PI);
        kart.scene.position.set(0, 0.5, 0);
        this.kart = kart.scene;

        this.kart.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        this.kart.add(new AxesHelper(1));

        console.log('Kart: Kart model loaded', kart)
    }
    
    public create(scene: Scene, world: World): void {
        scene.add(this.kart);
    }
    
    public destroy(scene: Scene, world: World): void {
        this.keyboard.destroy();

        scene.remove(this.kart);
    }
    
    public update(delta: number): void {
        this.keyboard.update();

        // TODO <ADD CODE HERE>
    }
}