import { AxesHelper, Euler, Group, Scene, Vector3 } from "three";
import { Body, Box, Cylinder, Quaternion, Vec3, World } from "cannon-es";
import { PhysicsObject } from "./physics-object";
import { LoaderUtils } from "./loader-utils";
import { GameObject } from "./game-object";

export const TrackBlockType = {
    STRAIGHT: 'straight',
    BEND: 'bend',
    CURVE: 'curve',
}

/**
 * Represents a section of the race track.
 */
export class TrackBlock extends PhysicsObject {
    /**
     * Initial position.
     */
    public pos: Vector3;

    /**
     * Rotation of the track block.
     */
    public rot: number = 0;

    /**
     * Type of track block.
     */
    public type: string = TrackBlockType.STRAIGHT;

    /**
     * Default forward direction of the block in local space (before rotation).
     * For all block types the unrotated road runs along the +X axis.
     */
    public direction: Vector3 = new Vector3(1, 0, 0);

    /**
     * When true, the effective world direction is negated.
     *
     * Use this for blocks whose geometry is symmetric under 180° rotation
     * (e.g. a straight placed with rot=0 that the kart traverses in the -X
     * direction) so that simply applying the block's rotation does not produce
     * the correct forward vector.
     */
    public inverseDirection: boolean = false;

    /**
     * Returns the forward direction of this block in world space.
     *
     * Obtained by rotating the local {@link direction} by the block's Y-axis
     * rotation angle, then negating the result when {@link inverseDirection}
     * is true. The result is cached after the first call.
     */
    public get worldDirection(): Vector3 {
        if (!this._worldDirection) {
            this._worldDirection = this.direction.clone().applyEuler(new Euler(0, this.rot, 0));
            if (this.inverseDirection) {
                this._worldDirection.negate();
            }
        }
        return this._worldDirection;
    }

    /** Cached result of {@link worldDirection}. */
    private _worldDirection: Vector3 | null = null;

    /**
     * Constructor for the track block.
     *
     * @param pos - Initial position.
     * @param rot - Rotation of the track block around the Y axis (radians).
     * @param type - Block type ('straight', 'bend', or 'curve').
     * @param inverseDirection - When true, the world direction is negated.
     */
    public constructor(pos: Vector3 = null, rot: number = 0, type: string = TrackBlockType.STRAIGHT, inverseDirection: boolean = false) {
        super();
        
        this.pos = pos;
        this.rot = rot;
        this.type = type;
        this.inverseDirection = inverseDirection;
    }

    
    public async init(): Promise<void> {
        this.mesh = new Group();


        this.body = new Body({
            type: Body.STATIC,
        });

        if (this.type === TrackBlockType.STRAIGHT)
        {
            const track = await LoaderUtils.loadGLTF('assets/track/road_straight.glb');
            track.scene.rotation.set(Math.PI, 0, Math.PI);
            track.scene.scale.setScalar(20);
            track.scene.position.set(0, -0.1, 15);
            this.mesh.add(track.scene);

            this.body.addShape(new Box(new Vec3(10, 0.1, 10)), new Vec3(0, 0, 0));
            this.body.addShape(new Box(new Vec3(10, 0.1, 0.5)), new Vec3(0, 0.2, 8.5));
            this.body.addShape(new Box(new Vec3(10, 0.1, 0.5)), new Vec3(0, 0.2, -8.5));

            const barrier = await LoaderUtils.loadGLTF('assets/track/road_straight_barrier.glb');
            barrier.scene.rotation.set(Math.PI, Math.PI / 2, Math.PI);
            barrier.scene.scale.setScalar(20);
            barrier.scene.position.set(-15, 0, 0);
            this.mesh.add(barrier.scene);

            this.body.addShape(new Box(new Vec3(10, 1, 0.5)), new Vec3(0, 1, 9.5));
            this.body.addShape(new Box(new Vec3(10, 1, 0.5)), new Vec3(0, 1, -9.5));
        }
        else if (this.type === TrackBlockType.BEND) 
        {
            const track = await LoaderUtils.loadGLTF('assets/track/road_bend.glb');
            track.scene.rotation.set(Math.PI, 0, Math.PI);
            track.scene.scale.setScalar(20);
            track.scene.position.set(0, -0.1, 15);
            this.mesh.add(track.scene);

            this.body.addShape(new Box(new Vec3(10, 0.1, 10)), new Vec3(0, 0, 0));

            const barrier = await LoaderUtils.loadGLTF('assets/track/road_bend_barrier.glb');
            barrier.scene.rotation.set(Math.PI,0, Math.PI);
            barrier.scene.scale.setScalar(20);
            barrier.scene.position.set(0, 0, 15);
            this.mesh.add(barrier.scene);
       
            for (let i = Math.PI / 2; i <= Math.PI; i += 0.1) {
                let r = 19.7;
                let px = Math.sin(i) * r - 10;
                let py = Math.cos(i) * r + 10;

                this.body.addShape(new Box(new Vec3(1.0, 1.0, 0.6)), new Vec3(px, 1, py), new Quaternion().setFromEuler(0, i, 0));
    
                r = 19;
                px = Math.sin(i) * r - 10;
                py = Math.cos(i) * r + 10;
                this.body.addShape(new Box(new Vec3(1.0, 0.2, 1)), new Vec3(px, 0.1, py), new Quaternion().setFromEuler(0, i, 0));
            }

            this.body.addShape(new Cylinder(0.5, 1, 2.0), new Vec3(-10, 1, 10));
            this.body.addShape(new Cylinder(2, 2, 0.2), new Vec3(-10, 0.2, 10));
        }
        else if (this.type === TrackBlockType.CURVE)
        {
            const track = await LoaderUtils.loadGLTF('assets/track/road_curve.glb');
            track.scene.rotation.set(Math.PI, 0, Math.PI);
            track.scene.scale.setScalar(20);
            track.scene.position.set(0, -0.1, 15);
            this.mesh.add(track.scene);

            this.body.addShape(new Box(new Vec3(20, 0.1, 20)), new Vec3(0, 0, 0));

            const barrier = await LoaderUtils.loadGLTF('assets/track/road_curve_barrier.glb');
            barrier.scene.rotation.set(Math.PI,0, Math.PI);
            barrier.scene.scale.setScalar(20);
            barrier.scene.position.set(0, 0, 15);
            this.mesh.add(barrier.scene);

            for (let i = Math.PI / 2; i <= Math.PI; i += 0.05) {

                // Wall outside
                let r = 39.8;
                let px = Math.sin(i) * r -20;
                let py = Math.cos(i) * r +20;
                this.body.addShape(new Box(new Vec3(1.0, 1.0, 0.6)), new Vec3(px, 1, py), new Quaternion().setFromEuler(0, i, 0));
                
                // Curb outside
                r = 39;
                px = Math.sin(i) * r -20;
                py = Math.cos(i) * r +20;
                this.body.addShape(new Box(new Vec3(1.0, 0.2, 1.0)), new Vec3(px, 0.1, py), new Quaternion().setFromEuler(0, i, 0));

                // Wall inside
                r = 20.2;
                px = Math.sin(i) * r - 20;
                py = Math.cos(i) * r + 20;
                this.body.addShape(new Box(new Vec3(0.5, 1.0, 0.6)), new Vec3(px, 1, py), new Quaternion().setFromEuler(0, i, 0));
                
                // Curb outside
                r = 21;
                px = Math.sin(i) * r -20;
                py = Math.cos(i) * r +20;
                this.body.addShape(new Box(new Vec3(1.0, 0.2, 1.0)), new Vec3(px, 0.1, py), new Quaternion().setFromEuler(0, i, 0));
            }
        }

        if (this.pos) {
            this.mesh.position.copy(this.pos);
            this.body.position.copy(this.pos as any);
        }

        if (this.rot) {
            this.mesh.rotation.set(0, this.rot, 0);
            this.body.quaternion.setFromEuler(0, this.rot, 0);
        }
    
        this.mesh.traverse(function(obj) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        });

        const axes = new AxesHelper(10);
        axes.position.set(0, 0.15, 0);
        this.mesh.add(axes);
    }

    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {}

    public render(delta: number): void {}

    public toJSON(): any {
        return {
            obj: 'TrackBlock',
            pos: this.pos,
            rot: this.rot,
            type: this.type,
            inverseDirection: this.inverseDirection,
        }
    }
}
