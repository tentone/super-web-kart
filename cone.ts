import { AxesHelper } from "three";
import { Body } from "cannon-es";
import { LoaderUtils } from "./loader-utils";
import { threeToCannon, ShapeType } from 'three-to-cannon';
import { PhysicsObject } from "./physics-object";

/**
 * Cone class, represents a cone object to be used in the game.
 */
export class Cone extends PhysicsObject {
    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/cars/cone.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        this.mesh = model.scene;
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        const shape = threeToCannon(this.mesh, {type: ShapeType.BOX});

        this.body = new Body({
            type: Body.DYNAMIC,
            mass: 1.0
        });
        this.body.position.set(0, 0, 0);
        this.body.addShape(shape.shape, shape.offset, shape.orientation);

        this.mesh.add(new AxesHelper(1));
    }
}
