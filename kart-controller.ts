import { Keyboard, Gamepad, Keys, GamepadAxis, GamepadButton} from "syncinput";
import { Kart } from "./kart";

/**
 * Kart controller object.
 */
export interface KartController {
    /**
     * Create the kart controller
     */
    create(kart: Kart): void;

    /**
     * Destroy the kart controller.
     */
    destroy(): void;

    /**
     * Update the kart controller.
     */
    update(kart: Kart): void;

    /**
     * Get the steering value from -1 to 1.
     */
    getSteering(): number;

    /**
     * Get the accelerator value from 0 to 1.
     */
    getAccelerator(): number;

    /**
     * Get the brake value from 0 to 1.
     */
    getBrake(): number;

    /**
     * Reset the kart.
     */
    reset(): boolean;
}

/**
 * Kart AI controller.
 */
export class KartAIController implements KartController {
    /**
     * Kart object.
     */
    public kart: Kart;

    public create(kart: Kart): void {
        this.kart = kart;
    }

    public destroy(): void {}

    public update(kart: Kart): void {}

    public getSteering(): number {
        // TODO

        return 0.0;
    }

    public getAccelerator(): number {
        return 1.0;
    }

    public getBrake(): number {
        return 0.0;
    }

    public reset(): boolean {
        return false;
    }
}
    

/**
 * Kart player controller.
 */
export class KartPlayerController {
    /**
     * Keyboard object.
     */
    public keyboard: Keyboard = null;

    /**
     * Gamepad object.
     */
    public gamepad: Gamepad = null;

    public create(): void {
        this.keyboard = new Keyboard();
        this.gamepad = new Gamepad();
    }

    public destroy(): void {
        this.keyboard.destroy();
        this.gamepad.destroy();
    }

    public update(): void {
        this.keyboard.update();
        this.gamepad.update();
    }

    public getSteering(): number {
        let steering = 0;

        if (this.keyboard.keyPressed(Keys.A)) {
            steering += 1;
        }
        if (this.keyboard.keyPressed(Keys.D)) {
            steering -= 1;
        }

        if (this.gamepad.connected) {
            steering = -this.gamepad.getAxis(GamepadAxis.LEFT_HOR);
        }

        return steering;
    }

    public getAccelerator(): number {
        let accelerator = 0;

        if (this.keyboard.keyPressed(Keys.W)) {
            accelerator += 1;
        }
        if (this.keyboard.keyPressed(Keys.S)) {
            accelerator -= 1;
        }

        if (this.gamepad.connected) {
            accelerator = this.gamepad.getAnalogueButton(GamepadButton.RIGHT_TRIGGER_B);
        }

        return accelerator;
    }

    public getBrake(): number {
        let brake = 0;

        if (this.keyboard.keyPressed(Keys.SPACEBAR)) {
            brake = 1;
        }

        if (this.gamepad.connected) {
            brake = this.gamepad.getAnalogueButton(GamepadButton.LEFT_TRIGGER_B);
        }

        return brake;
    }

    public reset(): boolean {
        if (this.gamepad.connected) {
            return this.gamepad.buttonJustPressed(GamepadButton.Y);
        }

        return this.keyboard.keyJustPressed(Keys.R);
    }
}

