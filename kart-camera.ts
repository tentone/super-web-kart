import { PerspectiveCamera, Quaternion, Scene, Vector3 } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";
import { Kart } from "./kart";

export enum KartCameraMode {
    /**
     * Camera follows the kart from behind.
     */
    FOLLOW = 0,

    /**
     * Camera is positioned above the kart, looking down.
     */
    TOP_DOWN = 1
}

export class KartCamera extends GameObject {
    /**
     * Camera to follow the kart around.
     */
    public camera: PerspectiveCamera;

    /**
     * Kart to follow around.
     */
    public kart: Kart;

    /**
     * Mode of the camera.
     */
    public mode = KartCameraMode.FOLLOW;

    /**
     * Offset of the camera position relative to the kart.
     */
    public positionOffset: Vector3 = new Vector3();

    /**
     * Offset of the camera target relative to the kart.
     */
    public targetOffset: Vector3 = new Vector3();

    /**
     * Constructor for the kart camera.
     * 
     * @param kart - Kart to follow.
     */
    constructor(kart: Kart, mode: KartCameraMode = KartCameraMode.FOLLOW) {
        super();
     
        this.kart = kart;
        this.mode = mode;

        if (this.mode === KartCameraMode.TOP_DOWN) {
            this.positionOffset = new Vector3(0, 20, 0);
            this.targetOffset = new Vector3(0, 0, 5);
        } else if (this.mode === KartCameraMode.FOLLOW) {
            this.positionOffset = new Vector3(0, 3, -5);
            this.targetOffset = new Vector3(0, 0, 10);
        }
    }

    public async init(): Promise<void> {
        this.camera = new PerspectiveCamera(75, 1);
    }

    public create(scene: Scene, world: World): void {
        scene.add(this.camera);
    }

    public destroy(scene: Scene, world: World): void {
        scene.remove(this.camera);
    }
    
    public update(delta: number): void {
        // Rotation of the kart
        const quarternion = new Quaternion();
        this.kart.mesh.getWorldQuaternion(quarternion);

        // Offset of the camera relative to the kart
        const positionOffset = this.positionOffset.clone();
        positionOffset.applyQuaternion(quarternion);

        // Get the position of the kart
        const position = new Vector3();
        const targetOffset = this.targetOffset.clone();
        targetOffset.applyQuaternion(quarternion);
        this.kart.mesh.getWorldPosition(position);

        // Set the camera position and look at the kart
        this.camera.position.copy(position);
        this.camera.position.add(positionOffset);

        // Offset target
        position.add(targetOffset);
        this.camera.lookAt(position);
        this.camera.updateMatrix();
    }

    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
}