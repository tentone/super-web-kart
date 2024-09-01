import { PerspectiveCamera, Scene } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";

export class Camera extends GameObject {
    /**
     * Camera to follow the kart around.
     */
    public camera: PerspectiveCamera;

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
    
    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
}