import { Vector3 } from "three";
import { Kart } from "./kart";

/**
 * Waypoints defining the correct driving direction around the track.
 * 
 * These are center-line positions sampled along the track path in order,
 * forming a closed loop. A kart that passes them in reverse order is
 * considered to be going the wrong way.
 */
const WAYPOINTS: Vector3[] = [
    new Vector3(5, 0, 0),       // Just after start, heading +X
    new Vector3(85, 0, 0),      // Middle of first long straight (+X)
    new Vector3(165, 0, 0),     // End of first long straight
    new Vector3(193, 0, 30),    // Through first curve (heading +Z)
    new Vector3(185, 0, 62),    // Near second curve/bends
    new Vector3(200, 0, 82),    // Start of second straight, heading +X
    new Vector3(250, 0, 82),    // Middle of second straight (+X)
    new Vector3(275, 0, 110),   // Through third curve (heading +Z)
    new Vector3(255, 0, 140),   // Start of return straight, heading -X
    new Vector3(195, 0, 142),   // Middle of return straight (-X)
    new Vector3(145, 0, 140),   // Near fourth curve
    new Vector3(123, 0, 115),   // Heading -Z
    new Vector3(123, 0, 82),    // South straight (-Z)
    new Vector3(115, 0, 52),    // Through fifth curve, heading -X
    new Vector3(80, 0, 43),     // Return path, heading -X
    new Vector3(30, 0, 42),     // Middle of final return straight (-X)
    new Vector3(2, 0, 50),      // Near final bends
    new Vector3(-25, 0, 52),    // Through last curve
    new Vector3(-25, 0, 10),    // Heading back toward start (+X/−Z)
];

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
const _expectedDir = new Vector3();

/**
 * Detects whether a kart is travelling in the wrong direction around the track.
 * 
 * The algorithm:
 * 1. Project the kart position onto the XZ plane and find the nearest waypoint.
 * 2. Compute the expected forward direction vector toward the next waypoint.
 * 3. Compare the kart's velocity direction with this expected direction.
 *    A negative dot product (below the threshold) means the kart is going the
 *    wrong way.
 */
export class WrongWayDetector {
    /**
     * Returns true when the kart is going in the wrong direction around the track.
     * 
     * @param kart - The kart to evaluate.
     */
    public static isGoingWrongWay(kart: Kart): boolean {
        const velocity = kart.body.velocity;
        const speed = velocity.length();

        // Skip detection when the kart is nearly stationary
        if (speed < MIN_SPEED) {
            return false;
        }

        // Kart position projected onto XZ plane (reuse temporary vector)
        _kartPos.set(kart.body.position.x, 0, kart.body.position.z);

        // Find the index of the nearest waypoint
        let nearestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < WAYPOINTS.length; i++) {
            const dist = _kartPos.distanceTo(WAYPOINTS[i]);
            if (dist < minDist) {
                minDist = dist;
                nearestIdx = i;
            }
        }

        // Expected forward direction from nearest waypoint to the next one (reuse temporary vector)
        const nextIdx = (nearestIdx + 1) % WAYPOINTS.length;
        _expectedDir.copy(WAYPOINTS[nextIdx]).sub(WAYPOINTS[nearestIdx]).normalize();

        // Kart velocity direction projected onto XZ plane (reuse temporary vector)
        _kartDir.set(velocity.x, 0, velocity.z).normalize();

        // Negative dot product → kart is travelling against the expected direction
        return _kartDir.dot(_expectedDir) < WRONG_WAY_THRESHOLD;
    }
}
