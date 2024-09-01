import { AxesHelper, Group, Scene } from "three";
import { Body, Box, Cylinder, PointToPointConstraint, Quaternion, Shape, Vec3, World } from "cannon-es";
import { Keyboard, Keys} from "syncinput";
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
    /**
     * Keyboard input for the kart.
     */
    public keyboard: Keyboard = null;

    /**
     * Wheels of the kart.
     * 
     * In order: front left, front right, rear left, rear right.
     */
    public wheels: Body[] = [];

    /**
     * Constrains for the wheels.
     */
    public constraints: PointToPointConstraint[] = [];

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

        // Body of the kart
        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 5.0
        });

        this.body.addShape(new Box(new Vec3(0.3, 0.2, 1.3)), new Vec3(0, 0.35, 0), new Quaternion());

        // Front left wheel
        let fl = new Body({
            type: Body.DYNAMIC,
            mass: 1.0,
        });
        fl.addShape(new Cylinder(0.3, 0.3, 0.2, 10), new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        fl.position.set(0.5, 0.3, 0.64);
        this.constraints.push(new PointToPointConstraint(this.body, new Vec3(0.5, 0.3, 0.64), fl));

        // Front right wheel
        let fr = new Body({
            type: Body.DYNAMIC,
            mass: 1.0
        });
        fr.addShape(new Cylinder(0.3, 0.3, 0.2, 10), new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        fr.position.set(-0.5, 0.3, 0.64);
        this.constraints.push(new PointToPointConstraint(this.body, new Vec3(-0.5, 0.3, 0.64), fr));

        // Rear left wheel
        let rl = new Body({
            type: Body.DYNAMIC,
            mass: 1.0
        });
        rl.addShape(new Cylinder(0.3, 0.3, 0.2, 10), new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        rl.position.set(-0.5, 0.3, -0.88);
        rl.angularFactor = new Vec3(1, 0, 0);
        this.constraints.push(new PointToPointConstraint(this.body, new Vec3(-0.5, 0.3, -0.88), rl, ));

        // Rear right wheel
        let rr = new Body({
            type: Body.DYNAMIC,
            mass: 1.0
        });
        rr.addShape(new Cylinder(0.3, 0.3, 0.2, 10), new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        rr.position.set(0.5, 0.3, -0.88);
        rr.angularFactor = new Vec3(1, 0, 0);
        this.constraints.push(new PointToPointConstraint(this.body, new Vec3(0.5, 0.3, -0.88), rr));

        this.wheels = [fl, fr, rl, rr];

        // Debug axis
        for (let i = 0; i < this.mesh.children.length; i++) {
            this.mesh.children[i].add(new AxesHelper(0.5));
        }

        console.log('Kart: Kart model loaded', kart, this);
    }
    
    public create(scene: Scene, world: World): void {   
        super.create(scene, world);

        for (let i = 0; i < this.wheels.length; i++) {
            world.addBody(this.wheels[i]);
        }

        for (let i = 0; i < this.constraints.length; i++) {
            world.addConstraint(this.constraints[i]);
        }
    }

    public destroy(scene: Scene, world: World): void {
        this.keyboard.destroy();

        super.destroy(scene, world);

        for (let i = 0; i < this.constraints.length; i++) {
            world.removeConstraint(this.constraints[i]);
        }

        for (let i = 0; i < this.wheels.length; i++) {
            world.removeBody(this.wheels[i]);
        }
    }
    
    public update(delta: number): void {
        this.keyboard.update();

        if (this.keyboard.keyPressed(Keys.S)) {
            this.wheels[2].torque.x = -10;
            this.wheels[3].torque.x = -10;
        }
        else if (this.keyboard.keyPressed(Keys.W)) {
            this.wheels[2].torque.x = 10;
            this.wheels[3].torque.x = 10;
        }
        else 
        {
            this.wheels[2].torque.x = 0;
            this.wheels[3].torque.x = 0;
        }


        // if (this.keyboard.keyPressed(Keys.W)) {
        //     this.wheels[0].torque.set(10, 0, 0);
        //     this.wheels[1].torque.set(10, 0, 0);
        // }
        

        super.update(delta);
        // TODO <ADD CODE HERE>
    }
}