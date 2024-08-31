import { AxesHelper } from "three";
import { Body } from "cannon-es";
import { LoaderUtils } from "./loader-utils";
import { threeToCannon, ShapeType } from 'three-to-cannon';
import { PhysicsObject } from "./physics-object";

export class Cone extends PhysicsObject {
    public async init(): Promise<void> {
        const model = await LoaderUtils.loadGLTF('assets/cars/cone.glb');
        model.scene.rotation.set(Math.PI, 0, Math.PI);
        this.mesh = model.scene;

        const shape = threeToCannon(this.mesh, {type: ShapeType.HULL});

        this.body = new Body({
            type: Body.DYNAMIC
        });
        this.body.addShape(shape.shape, shape.offset, shape.orientation);

        this.mesh.add(new AxesHelper(1));
    }
}
