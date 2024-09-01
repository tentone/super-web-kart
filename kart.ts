import { AxesHelper, Group, Scene } from "three";
import { GameObject } from "./game-object";
import { Body, World } from "cannon-es";
import { Keyboard } from "syncinput";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";
import { ShapeType, threeToCannon } from "three-to-cannon";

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
export class Kart extends PhysicsObject {
    public keyboard: Keyboard = null;

    public async init(): Promise<void> {
        this.keyboard = new Keyboard();
        
        const kart = await LoaderUtils.loadGLTF('assets/cars/race.glb');
        kart.scene.rotation.set(Math.PI, 0, Math.PI);
        kart.scene.position.set(0, 0.5, 0);
        this.mesh = kart.scene;

        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        this.mesh.add(new AxesHelper(1));

        const shape = threeToCannon(this.mesh, {type: ShapeType.BOX});

        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 10.0
        });
        this.body.position.set(0, 0, 0);
        this.body.addShape(shape.shape, shape.offset, shape.orientation);


        console.log('Kart: Kart model loaded', kart)
    }
    
    public create(scene: Scene, world: World): void {   
        super.create(scene, world);
    }

    public destroy(scene: Scene, world: World): void {
        this.keyboard.destroy();

        super.destroy(scene, world);
    }
    
    public update(delta: number): void {
        this.keyboard.update();

        super.update();
        // TODO <ADD CODE HERE>
    }
}