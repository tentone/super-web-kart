import { Box3, Group, Scene, Vector3 } from "three";
import { GameObject } from "./game-object";
import { Body, World, Plane, Box, Vec3 } from "cannon-es";
import { LoaderUtils } from "./loader-utils";

export class Cone extends GameObject {
    /**
     * Physics body. 
     */
    public body: Body;

    /**
     * Rendering mesh. 
     */
    public model: Group;

    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/cars/cone.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        model.scene.position.set(0, 0.5, 0);
        this.model = model.scene;

        const box = new Box3();
        box.expandByObject(model);

        const size = new Vector3();
        box.getSize(size);
        size.multiplyScalar(0.5);

        this.body = new Body({
            type: Body.DYNAMIC,
            shape: new Box(new Vec3(size.x, size.y, size.z)),
        });
    }
    
    public create(scene: Scene, world: World): void {   
        world.addBody(this.body);
        scene.add(this.model);
    }
    
    public destroy(scene: Scene, world: World): void {
        world.removeBody(this.body);
        scene.remove(this.model);
    }
    
    public update(delta: number): void {
        this.model.position.copy(this.body.position);
        this.model.quaternion.copy(this.body.quaternion);
    }
}
