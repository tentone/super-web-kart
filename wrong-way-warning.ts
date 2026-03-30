import { Scene } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { Kart } from "./kart";
import { WrongWayDetector } from "./wrong-way-detector";
import { TrackBlock } from "./track-block";

/**
 * Time in milliseconds the kart must be going the wrong way before the
 * warning is displayed.  Prevents the warning from flashing on transient
 * direction changes (e.g. at tight corners).
 */
const SHOW_DELAY_MS = 1000;

/**
 * Time in milliseconds the kart must be back on the correct course before
 * the warning is hidden.  Gives a short grace period to avoid flicker when
 * the player corrects their direction near a waypoint boundary.
 */
const HIDE_DELAY_MS = 500;

/**
 * Displays a "WRONG WAY!" overlay warning when the player kart is detected
 * travelling in the reverse direction around the track.
 * 
 * The warning is shown after the kart has been going the wrong way for
 * SHOW_DELAY_MS and hidden HIDE_DELAY_MS after the kart corrects course.
 */
export class WrongWayWarning extends GameObject {
    /**
     * Player kart to monitor.
     */
    private kart: Kart;

    /**
     * The DOM element used to display the warning.
     */
    public element: HTMLElement;

    /**
     * Detector instance built from the track blocks once the game objects
     * are available in {@link init}.
     */
    private detector: WrongWayDetector | null = null;

    /**
     * Accumulated time (ms) the kart has been going the wrong way.
     * Resets to 0 once the kart is back on track.
     */
    private wrongWayTime: number = 0;

    /**
     * Accumulated time (ms) the kart has been back on the correct course.
     * Resets to 0 once the kart is going wrong way again.
     */
    private correctWayTime: number = 0;

    /**
     * Whether the warning is currently visible.
     */
    private visible: boolean = false;

    /**
     * @param kart - The player kart to monitor.
     */
    public constructor(kart: Kart) {
        super();
        this.kart = kart;
    }

    public init(gameObjects: GameObject[]): Promise<void> {
        const trackBlocks = gameObjects.filter((go): go is TrackBlock => go instanceof TrackBlock);
        this.detector = new WrongWayDetector(trackBlocks);
        return Promise.resolve();
    }

    public create(scene: Scene, world: World): void {
        this.element = document.createElement('div');
        this.element.style.position = 'absolute';
        this.element.style.top = '20%';
        this.element.style.width = '100%';
        this.element.style.textAlign = 'center';
        this.element.style.color = 'red';
        this.element.style.fontSize = '64px';
        this.element.style.fontFamily = 'Arial, sans-serif';
        this.element.style.fontWeight = 'bold';
        this.element.style.textShadow = '2px 2px 4px black, -2px -2px 4px black';
        this.element.style.pointerEvents = 'none';
        this.element.style.display = 'none';
        this.element.innerHTML = '⚠ WRONG WAY!';
        document.body.appendChild(this.element);
    }

    public destroy(scene: Scene, world: World): void {
        this.element.remove();
    }

    public update(delta: number): void {
        if (!this.detector) {
            return;
        }

        const goingWrong = this.detector.isGoingWrongWay(this.kart);

        if (goingWrong) {
            this.wrongWayTime += delta;
            this.correctWayTime = 0;
        } else {
            this.correctWayTime += delta;
            this.wrongWayTime = 0;
        }

        if (!this.visible && this.wrongWayTime >= SHOW_DELAY_MS) {
            this.visible = true;
            this.element.style.display = 'block';
        } else if (this.visible && this.correctWayTime >= HIDE_DELAY_MS) {
            this.visible = false;
            this.element.style.display = 'none';
        }
    }
}
