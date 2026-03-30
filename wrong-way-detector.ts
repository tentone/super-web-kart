import { Vector3 } from "three";
import { Kart } from "./kart";
import { TrackBlock } from "./track-block";

/**
 * Minimum speed (in m/s) required before wrong-way detection activates.
 * Below this threshold the kart is considered stationary and no warning is shown.
 */
const MIN_SPEED = 1.5;

/**
 * Dot-product threshold for wrong-way detection.
 * A value below this (i.e. velocity is mostly opposite to the expected track
 * direction) triggers the "wrong way" state.
 */
const WRONG_WAY_THRESHOLD = -0.3;

/**
 * Reusable temporary vectors to avoid per-frame heap allocations inside
 * the hot update path.
 */
const _kartPos = new Vector3();
const _kartDir = new Vector3();

/**
 * Detects whether a kart is travelling in the wrong direction around the track.
 *
 * The algorithm:
 * 1. Project the kart position onto the XZ plane and find the nearest track block.
 * 2. Compare the kart's velocity direction with that block's {@link TrackBlock.worldDirection}.
 * 3. A negative dot product below the threshold means the kart is going the wrong way.
 *
 * Waypoint data is derived from the {@link TrackBlock} objects passed to the
 * constructor, so no hardcoded positions are needed — the track layout drives
 * the detection automatically.
 */
export class WrongWayDetector {
    /**
     * Pre-computed (position, forward-direction) pairs built once from the
     * track blocks supplied at construction time.
     */
    private readonly waypoints: ReadonlyArray<{readonly pos: Vector3; readonly dir: Vector3}>;

    /**
     * @param trackBlocks - All track blocks that make up the circuit.
     *   Each block contributes its world-space position and forward direction.
     *   Blocks with a null position are silently ignored.
     */
    public constructor(trackBlocks: TrackBlock[]) {
        this.waypoints = trackBlocks
            .filter(b => b.pos !== null)
            .map(b => ({ pos: b.pos, dir: b.worldDirection }));
    }

    /**
     * Returns true when the kart is going in the wrong direction around the track.
     *
     * @param kart - The kart to evaluate.
     */
    public isGoingWrongWay(kart: Kart): boolean {
        if (this.waypoints.length === 0) {
            return false;
        }

        const velocity = kart.body.velocity;

        // Skip detection when the kart is nearly stationary
        if (velocity.length() < MIN_SPEED) {
            return false;
        }

        // Kart position projected onto XZ plane (reuse temporary vector)
        _kartPos.set(kart.body.position.x, 0, kart.body.position.z);

        // Find the nearest track block
        let nearest = this.waypoints[0];
        let minDist = Infinity;
        for (const wp of this.waypoints) {
            const dist = _kartPos.distanceTo(wp.pos);
            if (dist < minDist) {
                minDist = dist;
                nearest = wp;
            }
        }

        // Kart velocity direction projected onto XZ plane (reuse temporary vector)
        _kartDir.set(velocity.x, 0, velocity.z).normalize();

        // Negative dot product → kart is travelling against the expected direction
        return _kartDir.dot(nearest.dir) < WRONG_WAY_THRESHOLD;
    }
}
