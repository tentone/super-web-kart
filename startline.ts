import { AxesHelper, Vector3 } from "three";
import { Body, Box as BoxShape, Quaternion, Vec3 } from "cannon-es";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";

/**
 * Box object.
 */
export class Box extends PhysicsObject {
    /**
     * Initial position.
     */
    public pos: Vector3;

    /**
     * Rotation of the startline.
     */
     public rot: number = 0;

    public constructor(pos: Vector3 = null, rot: number = 0) {
        super();
        
        this.pos = pos;
        this.rot = rot;
    }


    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/track/overhead_lights.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        this.mesh = model.scene;
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        const shape = new BoxShape(new Vec3(0.35, 0.35, 0.35));

        this.body = new Body({
            type: Body.STATIC,
        });
        // this.body.addShape(shape, new Vec3(0, 0.35, 0), new Quaternion());

        if (this.pos) {
            this.body.position.copy(this.pos as any);
        }
    
        this.mesh.add(new AxesHelper(1));
    }
}
