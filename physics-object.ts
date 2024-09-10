import { Object3D, Scene } from "three";
import { GameObject } from "./game-object";
import { World, Body } from "cannon-es";

export abstract class PhysicsObject extends GameObject {
    /**
     * Physics body simulation.
     */
    public body: Body;

    /**
     * Rendering object for three rendering.
     */
    public mesh: Object3D;

    /**
     * Set the position of the object.
     * 
     * @param x - X position.
     * @param y - Y position.
     * @param z - Z position.
     */
    public setPosition(x: number, y: number, z: number): void {
        this.body.position.set(x, y, z);
        this.mesh.position.set(x, y, z);
    }
 
    public create(scene: Scene, world: World): void {   
        world.addBody(this.body);
        scene.add(this.mesh);
    }
    
    public destroy(scene: Scene, world: World): void {
        world.removeBody(this.body);
        scene.remove(this.mesh);
    }
        
    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {
        if (this.body.type === Body.DYNAMIC || this.body.type === Body.KINEMATIC) {
            this.mesh.position.copy(this.body.position);
            this.mesh.quaternion.copy(this.body.quaternion);
        }
    }
}