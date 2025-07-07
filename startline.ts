import { AxesHelper, Group, Scene, Vector3 } from "three";
import { LoaderUtils } from "./loader-utils";
import { GameObject } from "./game-object";
import { World } from "world/World";

/**
 * Startline object
 */
export class Startline extends GameObject {

    /**
     * Initial position.
     */
    public pos: Vector3;

    /**
     * Rotation of the startline.
     */
     public rot: number = 0;

    /**
     * Mesh.    
     */
    public mesh: Group;

    /**
     * Constructor.
     * @param pos - Initial position.
     * @param rot - Rotation.
     */
    public constructor(pos: Vector3 = null, rot: number = 0) {
        super();
        
        this.pos = pos;
        this.rot = rot;
    }

    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/track/overhead_lights.glb');
        model.scene.rotation.set(Math.PI, this.rot, Math.PI);
        model.scene.scale.setScalar(20);
        model.scene.position.set(0, 0, -3);

        this.mesh = new Group();
        this.mesh.add(model.scene);
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        if (this.pos) {
            this.mesh.position.copy(this.pos);
        }
        
        this.mesh.add(new AxesHelper(1));
    }

    public create(scene: Scene, world: World): void {
        scene.add(this.mesh);
    }

    public destroy(scene: Scene, world: World): void {
        scene.remove(this.mesh);
    }
    
}
