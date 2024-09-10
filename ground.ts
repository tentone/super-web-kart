import { Matrix4, Mesh, MeshPhongMaterial, PlaneGeometry, Scene } from "three";
import { Body, Plane, World } from "cannon-es";
import { PhysicsObject } from "./physics-object";
import { GameObject } from "./game-object";

/**
 * Ground class, represents the ground object in the game.
 */
export class Ground extends PhysicsObject {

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

    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {}

    public render(delta: number): void {}
}
