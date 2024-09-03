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

    /**
     * Maximum steering angle of the kart.
     */
    public maxSteeringAngle: number = Math.PI / 12;

    /**
     * Maximum acceleration force applied to the kart.
     */
    public maxAccForce: number = 2;

    /**
     * Velocity damping of the kart.
     */
    public velocityDamping: number = 0.2;

    /**
     * Angular damping of the wheels
     */
    public angularDamping: number = 0.6;

    /**
     * Down force applied to the kart.
     */
    public downForce: number = -10;

    /**
     * Power of the front wheels.
     */
    public frontWheelPower: number = 0.0;

    /**
     * Power of the rear wheels.
     */
    public rearWheelPower: number = 1.0;

    /**
     * Weight of the wheels.
     */
    public wheelWeight: number = 0.2;

    /**
     * Weight of the kart.
     */
    public kartWeight: number = 0.0;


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
            mass: 0.5
        });

        this.body.addShape(new Box(new Vec3(0.4, 0.1, 1.2)), new Vec3(0, 0.35, 0), new Quaternion());
        this.vehicle = new RigidVehicle({chassisBody: this.body});
        const down = new Vec3(0, -1, 0)

        const wheelShape = new Sphere(0.3);
        //const wheelShape = new Cylinder(0.3, 0.3, 0.4, 20);

        // Front left wheel
        let fl = new Body({
            type: Body.DYNAMIC,
            mass: this.wheelWeight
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
            mass: this.wheelWeight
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
            mass: this.wheelWeight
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
            mass: this.wheelWeight
        });
        rr.addShape(wheelShape, new Vec3(), new Quaternion().setFromEuler(Math.PI / 2, 0, Math.PI / 2));
        rr.position.set(0.5, 0.3, -0.88);
        this.vehicle.addWheel({
            body: rr,
            position: new Vec3(0.5, 0.3, -0.88),
            axis: new Vec3(1, 0, 0),
            direction: down
        });

        for (const wheelBody of this.vehicle.wheelBodies) {
            wheelBody.angularDamping = this.angularDamping;
            wheelBody.linearDamping = this.velocityDamping;
        }

        this.body.position.set(0, 3, 0);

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

        let steeringAngle = 0;
        if (this.keyboard.keyPressed(Keys.A)) {
            steeringAngle += this.maxSteeringAngle;
        }
        if (this.keyboard.keyPressed(Keys.D)) {
            steeringAngle -= this.maxSteeringAngle;
        }
       
        this.vehicle.setSteeringValue(steeringAngle, 0)
        this.vehicle.setSteeringValue(steeringAngle, 1)

        let wheelForce = 0;
        if (this.keyboard.keyPressed(Keys.W)) {
            wheelForce += this.maxAccForce;
        }
        if (this.keyboard.keyPressed(Keys.S)) {
            wheelForce -= this.maxAccForce;
        }

        if (this.keyboard.keyJustPressed(Keys.R)) {
            this.body.velocity.set(0, 0, 0);
            this.body.position.y = 5;
        }

        this.vehicle.setWheelForce(wheelForce * this.frontWheelPower, 0);
        this.vehicle.setWheelForce(wheelForce * this.frontWheelPower, 1);
        this.vehicle.setWheelForce(wheelForce * this.rearWheelPower, 2);
        this.vehicle.setWheelForce(wheelForce * this.rearWheelPower, 3);

        const speed = this.body.velocity.length();
        console.log('Kar speed:', speed);
        
        // Rear wheel position
        // this.mesh.children[1].position.y = this.vehicle.wheelBodies[0].position.y;
        // this.mesh.children[2].position.y = this.vehicle.wheelBodies[1].position.y;

        // Steering wheel position
        this.mesh.children[3].rotation.y = steeringAngle;
        this.mesh.children[4].rotation.y = steeringAngle;

        // Animate wheel rotation
        for (let i = 0; i < 2; i++) {
            this.mesh.children[i + 1].rotation.x += this.vehicle.getWheelSpeed(i) * 0.01;
        }

        // Apply down force to all wheels
        for (const wheelBody of this.vehicle.wheelBodies) {
            wheelBody.force.set(0, this.downForce, 0);
        }

        super.update(delta);
    }
}