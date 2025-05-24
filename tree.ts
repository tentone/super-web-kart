import { AxesHelper, Vector3 } from "three";
import { Body, Cylinder, Quaternion, Vec3 } from "cannon-es";
import { LoaderUtils } from "./loader-utils";
import { PhysicsObject } from "./physics-object";

/**
 * Tree class rigid tree object used in the game
 */
export class Tree extends PhysicsObject {
    /**
     * Initial position.
     */
    public pos: Vector3;

    public constructor(pos?: Vector3) {
        super();
        
        this.pos = pos || null;
    }

        
    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/nature/tree_small.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        model.scene.scale.setScalar(5);
        this.mesh = model.scene;
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        this.body = new Body({
            type: Body.KINEMATIC,
            mass: 2.0,
            linearDamping: 0.02,
            angularDamping: 0.02,
        });

        const top = new Cylinder(0.3, 0.3, 2, 8);
        this.body.addShape(top, new Vec3(0, 0.7 , 0), new Quaternion());

        const base = new Cylinder(0.8, 1.2, 3.8, 8);
        this.body.addShape(base, new Vec3(0, 3.1, 0), new Quaternion());

        if (this.pos) {
            this.body.position.copy(this.pos as any);
        }
    
        this.mesh.add(new AxesHelper(1));
    }
}
