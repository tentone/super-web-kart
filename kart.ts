import { AxesHelper, Group, Scene } from "three";
import { Body, Box, Quaternion, RigidVehicle, Sphere, Vec3, World } from "cannon-es";
import { Keyboard, Keys} from "syncinput";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";

/**
 * Kart controller object.
 */
export interface KartController {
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
     * Vehicle constraints for the kart.
     */
    public vehicle: RigidVehicle = null;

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
            mass: 1.0
        });

        this.body.addShape(new Box(new Vec3(0.5, 0.1, 1.3)), new Vec3(0, 0.35, 0), new Quaternion());
        this.body.position.set(0, 0.5, 0);
        this.vehicle = new RigidVehicle({chassisBody: this.body});
        const down = new Vec3(0, -1, 0)

        const wheelShape = new Sphere(0.3);

        // Front left wheel
        let fl = new Body({
            type: Body.DYNAMIC,
            mass: 0.1
        });
        fl.addShape(wheelShape, new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        fl.position.set(0.5, 0.3, 0.64);
        this.vehicle.addWheel({
            body: fl,
            position: new Vec3(0.5, 0.3, 0.64),
            axis: new Vec3(1, 0, 0),
            direction: down
        });

        // Front right wheel
        let fr = new Body({
            type: Body.DYNAMIC,
            mass: 0.1
        });
        fr.addShape(wheelShape, new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        fr.position.set(-0.5, 0.3, 0.64);
        this.vehicle.addWheel({
            body: fr,
            position: new Vec3(-0.5, 0.3, 0.64),
            axis: new Vec3(-1, 0, 0),
            direction: down
        });

        // Rear left wheel
        let rl = new Body({
            type: Body.DYNAMIC,
            mass: 0.1
        });
        rl.addShape(wheelShape, new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        rl.position.set(-0.5, 0.3, -0.88);
        this.vehicle.addWheel({
            body: rl,
            position: new Vec3(-0.5, 0.3, -0.88),
            axis: new Vec3(1, 0, 0),
            direction: down
        });

        // Rear right wheel
        let rr = new Body({
            type: Body.DYNAMIC,
            mass: 0.1
        });
        rr.addShape(wheelShape, new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        rr.position.set(0.5, 0.3, -0.88);
        this.vehicle.addWheel({
            body: rr,
            position: new Vec3(0.5, 0.3, -0.88),
            axis: new Vec3(1, 0, 0),
            direction: down
        });

        this.vehicle.wheelBodies.forEach((wheelBody) => {
            wheelBody.angularDamping = 0.6;
        });

        // Debug axis
        for (let i = 0; i < this.mesh.children.length; i++) {
            this.mesh.children[i].add(new AxesHelper(1));
        }

        console.log('Kart: Kart model loaded', kart, this);
    }
    
    public create(scene: Scene, world: World): void {   
        scene.add(this.mesh);
        this.vehicle.addToWorld(world);

    }

    public destroy(scene: Scene, world: World): void {
        this.keyboard.destroy();

        scene.remove(this.mesh);
        this.vehicle.removeFromWorld(world);
    }
    
    public update(delta: number): void {
        this.keyboard.update();

        const maxSteeringAngle = Math.PI / 8;

        const maxAccForce = 2;
        
        const downForce = -10;

        const frontWheelPower = 0.0;
        const rearWheelPower = 1.0;

        let steeringAngle = 0;
        if (this.keyboard.keyPressed(Keys.A)) {
            steeringAngle += maxSteeringAngle;
        }
        if (this.keyboard.keyPressed(Keys.D)) {
            steeringAngle -= maxSteeringAngle;
        }
       
        this.vehicle.setSteeringValue(steeringAngle, 0)
        this.vehicle.setSteeringValue(steeringAngle, 1)

        let wheelForce = 0;
        if (this.keyboard.keyPressed(Keys.W)) {
            wheelForce += maxAccForce;
        }
        if (this.keyboard.keyPressed(Keys.S)) {
            wheelForce -= maxAccForce;
        }

        if (this.keyboard.keyJustPressed(Keys.R)) {
            this.body.velocity.set(0, 0, 0);
            this.body.position.y = 5;
            // this.body.fixedRotation = true;
        }

        this.vehicle.setWheelForce(wheelForce * frontWheelPower, 0);
        this.vehicle.setWheelForce(wheelForce * frontWheelPower, 1);
        this.vehicle.setWheelForce(wheelForce * rearWheelPower, 2);
        this.vehicle.setWheelForce(wheelForce * rearWheelPower, 3);


        this.mesh.children[1].position.y = this.vehicle.wheelBodies[0].position.y;
        this.mesh.children[2].position.y = this.vehicle.wheelBodies[1].position.y;
        this.mesh.children[3].rotation.y = steeringAngle;
        this.mesh.children[4].rotation.y = steeringAngle;

        // Animate wheel rotation
        for (let i = 0; i < 2; i++) {
            this.mesh.children[i + 1].rotation.x += this.vehicle.getWheelSpeed(i) * 0.01;
        }

        // Apply down force to all wheels
        for (const wheelBody of this.vehicle.wheelBodies) {
            wheelBody.force.set(0, downForce, 0);
        }

        super.update(delta);
        // TODO <ADD CODE HERE>
    }
}