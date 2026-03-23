import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicMaterial, Scene, Vector3 } from "three";
import { Body, World } from "cannon-es";
import { GameObject } from "./game-object";
import { Kart } from "./kart";

/**
 * Width of the tire skid mark in world units.
 */
const MARK_WIDTH = 0.15;

/**
 * Maximum number of skid-mark quads kept in the circular buffer (per instance).
 */
const MAX_MARKS = 1000;

/**
 * Minimum world-space distance between two consecutive mark positions
 * before a new quad segment is generated.
 */
const MIN_SEGMENT_DISTANCE = 0.1;

/**
 * Lateral velocity magnitude (units/s) that must be exceeded for the kart
 * to be classified as drifting / sliding.
 */
const DRIFT_LATERAL_THRESHOLD = 1.5;

/**
 * Y offset above the contact surface to prevent z-fighting with the road.
 */
const MARK_Y_OFFSET = 0.02;

/**
 * Indices of the rear-wheel bodies inside vehicle.wheelBodies.
 * Wheel 0 = Front-Left, 1 = Front-Right, 2 = Rear-Left, 3 = Rear-Right.
 */
const REAR_WHEEL_INDICES = [2, 3];

/**
 * SkidMarks renders tire-mark decals on the ground when a kart is drifting.
 *
 * Drift is detected by measuring the kart's lateral velocity component
 * (the velocity perpendicular to the car's heading).  When sliding, the
 * exact contact position for each rear wheel is queried from the Cannon-es
 * physics contact list so the marks are always placed at the true ground
 * contact point.
 */
export class SkidMarks extends GameObject {

    /**
     * The kart whose wheels generate skid marks.
     */
    private kart: Kart;

    /**
     * Three.js mesh used to render the mark geometry.
     */
    private markMesh: Mesh = null;

    /**
     * BufferGeometry whose position attribute is updated every frame.
     */
    private geometry: BufferGeometry = null;

    /**
     * Flat Float32Array storing vertex positions.
     * Layout: 6 vertices per quad (2 non-indexed triangles), 3 floats each.
     */
    private posBuffer: Float32Array;

    /**
     * Number of quads currently visible (grows up to MAX_MARKS, then wraps).
     */
    private numQuads: number = 0;

    /**
     * Circular write pointer – next quad will be written at this index.
     */
    private writePos: number = 0;

    /**
     * Last mark position recorded for each rear wheel.
     * Null means the segment is broken (kart was not drifting last frame).
     */
    private prevWheelPos: (Vector3 | null)[];

    public constructor(kart: Kart) {
        super();
        this.kart = kart;
        this.prevWheelPos = REAR_WHEEL_INDICES.map(() => null);
        // 6 non-indexed vertices per quad, 3 floats per vertex
        this.posBuffer = new Float32Array(MAX_MARKS * 6 * 3);
    }

    public async init(): Promise<void> {
        this.geometry = new BufferGeometry();

        const posAttr = new BufferAttribute(this.posBuffer, 3);
        posAttr.setUsage(DynamicDrawUsage);
        this.geometry.setAttribute('position', posAttr);
        this.geometry.setDrawRange(0, 0);

        const material = new MeshBasicMaterial({
            color: 0x111111,
            transparent: true,
            opacity: 0.6,
            depthWrite: false,
        });

        this.markMesh = new Mesh(this.geometry, material);
        // Render after opaque geometry so transparency composites correctly
        this.markMesh.renderOrder = 1;
        // Skid marks span a large area; disable frustum culling to avoid
        // disappearing marks near the camera edges
        this.markMesh.frustumCulled = false;
    }

    public create(scene: Scene, _world: World): void {
        scene.add(this.markMesh);
    }

    public destroy(scene: Scene, _world: World): void {
        scene.remove(this.markMesh);
        this.geometry.dispose();
    }

    public update(_delta: number, _scene: Scene, world: World): void {
        const sliding = this.isSliding();
        let dirty = false;

        for (let wi = 0; wi < REAR_WHEEL_INDICES.length; wi++) {
            const wheelIdx = REAR_WHEEL_INDICES[wi];
            const wheelBody = this.kart.vehicle.wheelBodies[wheelIdx];

            // Obtain the contact point from the Cannon physics solver.
            // Returns null when the wheel is airborne or not touching ground.
            const contactPos = this.getWheelContactPoint(world, wheelBody);

            if (!sliding || contactPos === null) {
                // Break the current segment for this wheel
                this.prevWheelPos[wi] = null;
                continue;
            }

            if (this.prevWheelPos[wi] !== null) {
                const dist = contactPos.distanceTo(this.prevWheelPos[wi]);
                if (dist >= MIN_SEGMENT_DISTANCE) {
                    this.addQuad(this.prevWheelPos[wi], contactPos);
                    this.prevWheelPos[wi] = contactPos.clone();
                    dirty = true;
                }
            } else {
                // Start a new segment from the current contact point
                this.prevWheelPos[wi] = contactPos.clone();
            }
        }

        if (dirty) {
            this.geometry.attributes.position.needsUpdate = true;
            this.geometry.setDrawRange(0, Math.min(this.numQuads, MAX_MARKS) * 6);
        }
    }

    /**
     * Returns true when the kart's lateral velocity exceeds the drift threshold.
     *
     * The lateral velocity is the component of the chassis velocity that is
     * perpendicular to the car's forward (heading) direction in the XZ plane.
     */
    private isSliding(): boolean {
        const forward = new Vector3();
        this.kart.mesh.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();

        const vel = this.kart.body.velocity;
        const velocity = new Vector3(vel.x, 0, vel.z);

        if (velocity.length() < 0.5) {
            return false;
        }

        // Lateral axis is 90 degrees from forward in the XZ plane
        const lateral = new Vector3(-forward.z, 0, forward.x);
        const lateralSpeed = Math.abs(velocity.dot(lateral));

        return lateralSpeed > DRIFT_LATERAL_THRESHOLD;
    }

    /**
     * Queries the Cannon-es contact list for a contact involving the given
     * wheel body and returns the world-space contact point raised by
     * MARK_Y_OFFSET above the surface.
     *
     * @param world     - The physics world.
     * @param wheelBody - The wheel body to test.
     * @returns The contact point, or null if the wheel is not touching anything.
     */
    private getWheelContactPoint(world: World, wheelBody: Body): Vector3 | null {
        for (const contact of world.contacts) {
            if (contact.bi === wheelBody || contact.bj === wheelBody) {
                const isFirst = contact.bi === wheelBody;
                const body = isFirst ? contact.bi : contact.bj;
                const r = isFirst ? contact.ri : contact.rj;
                // r is the contact point relative to the body centre in world space
                return new Vector3(
                    body.position.x + r.x,
                    body.position.y + r.y + MARK_Y_OFFSET,
                    body.position.z + r.z
                );
            }
        }
        return null;
    }

    /**
     * Appends a rectangular quad (two triangles) between two consecutive
     * wheel-contact positions to the circular position buffer.
     *
     * @param from - Previous contact point.
     * @param to   - Current contact point.
     */
    private addQuad(from: Vector3, to: Vector3): void {
        const dir = new Vector3().subVectors(to, from);
        const len = dir.length();
        if (len < 1e-4) {
            return;
        }
        dir.divideScalar(len);

        // Half-width perpendicular vector in the XZ plane
        const hw = MARK_WIDTH / 2;
        const perpX = -dir.z * hw;
        const perpZ =  dir.x * hw;

        const y = from.y;

        // Four corners of the quad
        const v0x = from.x + perpX, v0z = from.z + perpZ;
        const v1x = from.x - perpX, v1z = from.z - perpZ;
        const v2x = to.x   + perpX, v2z = to.z   + perpZ;
        const v3x = to.x   - perpX, v3z = to.z   - perpZ;

        const base = this.writePos * 6 * 3;

        // Triangle 1: v0, v1, v2
        this.posBuffer[base +  0] = v0x; this.posBuffer[base +  1] = y; this.posBuffer[base +  2] = v0z;
        this.posBuffer[base +  3] = v1x; this.posBuffer[base +  4] = y; this.posBuffer[base +  5] = v1z;
        this.posBuffer[base +  6] = v2x; this.posBuffer[base +  7] = y; this.posBuffer[base +  8] = v2z;

        // Triangle 2: v1, v3, v2
        this.posBuffer[base +  9] = v1x; this.posBuffer[base + 10] = y; this.posBuffer[base + 11] = v1z;
        this.posBuffer[base + 12] = v3x; this.posBuffer[base + 13] = y; this.posBuffer[base + 14] = v3z;
        this.posBuffer[base + 15] = v2x; this.posBuffer[base + 16] = y; this.posBuffer[base + 17] = v2z;

        // Advance circular write pointer
        this.writePos = (this.writePos + 1) % MAX_MARKS;
        if (this.numQuads < MAX_MARKS) {
            this.numQuads++;
        }
    }
}
