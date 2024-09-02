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

    public constructor(pos?: Vector3) {
        super();
        
        this.pos = pos || null;
    }


    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/cars/box.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        this.mesh = model.scene;
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        const shape = new BoxShape(new Vec3(0.35, 0.35, 0.35));

        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 0.01,
            linearDamping: 0.01,
            angularDamping: 0.01,
        });
        this.body.addShape(shape, new Vec3(0, 0.35, 0), new Quaternion());

        if (this.pos) {
            this.body.position.copy(this.pos as any);
        }
    
        this.mesh.add(new AxesHelper(1));
    }
}
