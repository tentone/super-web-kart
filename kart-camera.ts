import { Object3D, PerspectiveCamera, Quaternion, Scene, Vector3 } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";
import { Kart } from "./kart";

export class KartCamera extends GameObject {
    /**
     * Camera to follow the kart around.
     */
    public camera: PerspectiveCamera;

    /**
     * Kart to follow around.
     */
    public kart: Kart;

    constructor(kart: Kart) {
        super();
     
        this.kart = kart;

    }


    public async init(): Promise<void> {
        this.camera = new PerspectiveCamera(75, 1);

        

        // this.camera.position.set(5, 3, 0);
        // this.camera.rotation.set(0, Math.PI / 2, 0);

        this.camera.position.set(0, 5, 0);

        this.camera.updateMatrix();
    }

    public create(scene: Scene, world: World): void {
        scene.add(this.camera);
    }

    public destroy(scene: Scene, world: World): void {
        scene.remove(this.camera);
    }
    
    public update(delta: number): void {
        // Get the position of the kart
        const position = new Vector3();
        this.kart.mesh.getWorldPosition(position);

        // Rotation of the kart
        const quarternion = new Quaternion();
        this.kart.mesh.getWorldQuaternion(quarternion);

        const vector = new Vector3(0, -0.4, 0.8);
        vector.applyQuaternion(quarternion);


        this.camera.position.copy(position);
        this.camera.position.addScaledVector(vector, -5);



        this.camera.lookAt(position);
        this.camera.updateMatrix();
    }

    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
}