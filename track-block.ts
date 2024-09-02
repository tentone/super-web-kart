import { AxesHelper, Vector3 } from "three";
import { Body, Cylinder, Quaternion, Vec3 } from "cannon-es";
import { PhysicsObject } from "./physics-object";
import { LoaderUtils } from "./loader-utils";

/**
 * Represents a section of the race track.
 */
export class TrackBlock extends PhysicsObject {
    /**
     * Initial position.
     */
    public pos: Vector3;

    public constructor(pos?: Vector3) {
        super();
        
        this.pos = pos || null;
    }

    
    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/cars/cone.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        this.mesh = model.scene;
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        const shape = new Cylinder(0.1, 0.3, 0.6, 8);

        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 0.01,
            linearDamping: 0.01,
            angularDamping: 0.01,
        });
        this.body.addShape(shape, new Vec3(0, 0.3, 0), new Quaternion());

        if (this.pos) {
            this.body.position.copy(this.pos as any);
        }
    
        this.mesh.add(new AxesHelper(1));
    }

    public update(delta: number): void {}

    public render(delta: number): void {}
}
