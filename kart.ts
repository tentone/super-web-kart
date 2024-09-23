import { AxesHelper, Group, Scene, Vector3 } from "three";
import { Body, Box, Cylinder, Quaternion, RigidVehicle, Sphere, Vec3, World } from "cannon-es";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";
import { KartController } from "./kart-controller";
import { GameObject } from "./game-object";
import { KartPlayerController } from "./kart-player-controller";
import { KartRaycaster } from "./kart-raycaster";


/**
 * Kart class, represents the player's kart.
 * 
 * Can be controlled by the player or AI.
 */
export class Kart extends PhysicsObject {
    /**
     * Kart input for the kart.
     */
    public controller: KartController = null;

    /**
     * Vehicle constraints for the kart.
     */
    public vehicle: RigidVehicle = null;

    /**
     * Maximum steering angle of the kart.
     */
    public maxSteeringAngle: number = Math.PI / 8;

    /**
     * Maximum acceleration force applied to the kart.
     */
    public maxAccForce: number = 2;

    /**
     * Maximum brake force applied to the kart.
     */
    public maxBrakeForce: number = 5;

    /**
     * Velocity damping of the kart.
     */
    public velocityDamping: number = 0.2;

    /**
     * Angular damping of the wheels
     */
    public angularDamping: number = 0.3;

    /**
     * Down force applied to the kart.
     */
    public downForce: number = -5.0;

    /**
     * Power of the front wheels.
     */
    public frontWheelPower: number = 0.2;

    /**
     * Power of the rear wheels.
     */
    public rearWheelPower: number = 0.8;

    /**
     * Weight of the wheels.
     */
    public wheelWeight: number = 0.2;

    /**
     * Weight of the kart.
     */
    public kartWeight: number = 1.0;

    /**
     * Initial position.
     */
    public pos: Vector3;

    /**
     * Kart raycaster.
     */
    public raycaster: KartRaycaster;

    /**
     * Constructor.
     * 
     * @param pos - Initial position of the kart.
     * @param controller - Kart controller.
     */
    public constructor(pos: Vector3 = new Vector3(0, 1, 0), controller: KartController = new KartPlayerController()) {
        super();
        
        this.pos = pos;
        this.controller = controller;
    }


    public async init(): Promise<void> {
        // Load model
        const kart = await LoaderUtils.loadGLTF('assets/cars/race.glb');
        kart.scene.rotation.set(Math.PI, 0, Math.PI);
        kart.scene.position.set(0, 0.5, 0);


        this.mesh = new Group();

        // Body
        const body = kart.scene.children[0];
        
        console.log(body);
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
            mass: this.kartWeight
        });

        this.body.addShape(new Box(new Vec3(0.4, 0.1, 1.2)), new Vec3(0, 0.35, 0), new Quaternion());
        this.vehicle = new RigidVehicle({chassisBody: this.body});
        const down = new Vec3(0, -1, 0)

        const wheelShapeMode = 'sphere'; // 'cylinder'
        const wheelShape = wheelShapeMode === 'sphere' ? new Sphere(0.3) : new Cylinder(0.3, 0.3, 0.4, 20);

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
        }

        this.body.linearDamping = this.velocityDamping;

        if (this.pos) {
            this.body.position.copy(this.pos as any);
            for(const wheelBody of this.vehicle.wheelBodies) {
                wheelBody.position.vadd(this.pos as any, wheelBody.position);
            }
        }
        this.body.quaternion.setFromEuler(0, Math.PI / 2, 0);

        // Debug axis
        for (let i = 0; i < this.mesh.children.length; i++) {
            this.mesh.children[i].add(new AxesHelper(1));
        }
        
        this.controller.create(this);
        
    }
    
    public create(scene: Scene, world: World): void {
        scene.add(this.mesh);
        this.vehicle.addToWorld(world);
        this.raycaster = new KartRaycaster(this, scene);

    }

    public destroy(scene: Scene, world: World): void {
        this.controller.destroy();

        scene.remove(this.mesh);
        this.vehicle.removeFromWorld(world);
    }
    
    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {
        this.raycaster.update(this, scene);

        this.controller.update(this, scene, world, gameObjects);

        let steeringAngle = this.controller.getSteering() * this.maxSteeringAngle;
   
       
        this.vehicle.setSteeringValue(steeringAngle, 0)
        this.vehicle.setSteeringValue(steeringAngle, 1)

        // Acceleration
        let wheelForce = this.controller.getAccelerator() * this.maxAccForce;

        // Brake
        let brakeForce = 0;
        if (this.controller.getBrake() > 0) {
            const speedDirection = this.body.velocity.clone().unit();
            const carDirection: Vector3 = this.mesh.getWorldDirection(new Vector3()).normalize();

            const speed = this.body.velocity.length();
            const direction = speedDirection.dot(carDirection as any);

            if (speed > 0.2) {
                brakeForce = -this.maxBrakeForce * Math.round(direction);
            }
        }

        // Wheel forces
        this.vehicle.setWheelForce(wheelForce * this.rearWheelPower + brakeForce, 0);
        this.vehicle.setWheelForce(-wheelForce * this.rearWheelPower - brakeForce, 1);
        this.vehicle.setWheelForce(wheelForce * this.frontWheelPower, 2);
        this.vehicle.setWheelForce(wheelForce * this.frontWheelPower, 3);

        // Down force wheels
        for (const wheelBody of this.vehicle.wheelBodies) {
            wheelBody.force.set(0, this.downForce, 0);
        }

        // Reset kart
        if (this.controller.reset()) {
            this.body.velocity.set(0, 0, 0);
            this.body.position.y = 5;
        }

        // Animate steering wheel position
        this.mesh.children[3].rotation.y = steeringAngle;
        this.mesh.children[4].rotation.y = steeringAngle;

        // Animate wheel rotation
        this.mesh.children[1].rotation.x += this.vehicle.getWheelSpeed(0) * 0.01;
        this.mesh.children[2].rotation.x -= this.vehicle.getWheelSpeed(1) * 0.01;

        super.update(delta, scene, world, gameObjects);
    }
}