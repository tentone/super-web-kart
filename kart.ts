import { AxesHelper, Group, Scene } from "three";
import { Body, Box, Cylinder, Quaternion, Shape, Vec3, World } from "cannon-es";
import { Keyboard } from "syncinput";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";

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

    /**
     * Wheels of the kart.
     * 
     * In order: front left, front right, rear left, rear right.
     */
    public wheels: Shape[] = [];

    public async init(): Promise<void> {
        this.keyboard = new Keyboard();
        
        // Load model
        const kart = await LoaderUtils.loadGLTF('assets/cars/race.glb');
        kart.scene.rotation.set(Math.PI, 0, Math.PI);
        kart.scene.position.set(0, 0.5, 0);

        this.mesh = new Group();

        // Body
        const body = kart.scene.children[0];
        this.mesh.add(body);
        
        // Wheels
        while (kart.scene.children.length > 0) {
            const wheel = kart.scene.children[0];
            kart.scene.remove(wheel);
            this.mesh.add(wheel);
        }

        // Add Shadows
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 10.0
        });
        
        this.body.position.set(0, 5, 0);

        let shape = new Box(new Vec3(0.45, 0.2, 1.3));
        this.body.addShape(shape, new Vec3(0, 0.35, 0), new Quaternion());

        // Front left wheel
        let fl = new Cylinder(0.3, 0.3, 0.3, 10);
        this.body.addShape(fl, new Vec3(0.5, 0.3, 0.64), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));

        // Front right wheel
        let fr = new Cylinder(0.3, 0.3, 0.3, 10);
        this.body.addShape(fr, new Vec3(-0.5, 0.3, 0.64), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));

        // Rear left wheel
        let rl = new Cylinder(0.3, 0.3, 0.3, 10);
        this.body.addShape(rl, new Vec3(-0.5, 0.3, -0.88), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));

        // Rear right wheel
        let rr = new Cylinder(0.3, 0.3, 0.3, 10);
        this.body.addShape(rr, new Vec3(0.5, 0.3, -0.88), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));

        this.wheels = [fl, fr, rl, rr];

        // Debug axis
        for (let i = 0; i < this.mesh.children.length; i++) {
            this.mesh.children[i].add(new AxesHelper(0.5));
        }

        console.log('Kart: Kart model loaded', kart, shape, this.mesh);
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

        super.update(delta);
        // TODO <ADD CODE HERE>
    }
}