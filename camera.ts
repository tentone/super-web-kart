import { Object3D, PerspectiveCamera, Scene } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";

export class Camera extends GameObject {
    /**
     * Camera to follow the kart around.
     */
    public camera: PerspectiveCamera;

    /**
     * Object to follow around.
     */
    public target: Object3D;

    constructor(target: Object3D) {
        super();
     
        this.target = target;
    }


    public async init(): Promise<void> {
        this.camera = new PerspectiveCamera(75, 1);

        

        this.camera.position.set(5, 3, 0);
        this.camera.rotation.set(0, Math.PI / 2, 0);

        // this.camera.position.set(0, 3, 5);

        this.camera.updateMatrix();
    }

    public create(scene: Scene, world: World): void {
        scene.add(this.camera);
    }

    public destroy(scene: Scene, world: World): void {
        scene.remove(this.camera);
    }
    
    public update(delta: number): void {
        if (this.target) {
            this.camera.position.copy(this.target.position);
            this.camera.position.y += 3;
            this.camera.lookAt(this.target.position);
        }
    }

    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
}