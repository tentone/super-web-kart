import { Matrix4, Mesh, MeshPhongMaterial, PlaneGeometry, Scene } from "three";
import { GameObject } from "./game-object";
import { Body, World, Plane } from "cannon-es";

export class Ground extends GameObject {
    /**
     * Physics body. 
     */
    public body: Body;

    /**
     * Rendering mesh. 
     */
    public mesh: Mesh;

    public async init(): Promise<void> {
        this.body = new Body({
            type: Body.STATIC,
            shape: new Plane(),
        });
        this.body.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        this.body.position.set(0, 0, 0);

        const plane = new PlaneGeometry(1e3, 1e3, 1, 1);
        const rotate = new Matrix4();
        rotate.makeRotationX(-Math.PI / 2);
        plane.applyMatrix4(rotate);

        const material = new MeshPhongMaterial({color: 0xFF8888});
        this.mesh = new Mesh(plane, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.position.set(0, 0, 0);
    }
    
    public create(scene: Scene, world: World): void {   
        world.addBody(this.body);
        scene.add(this.mesh);
    }
    
    public destroy(scene: Scene, world: World): void {
        world.removeBody(this.body);
        scene.remove(this.mesh);
    }
    
    public update(delta: number): void {}

    public render(delta: number): void {}
}
