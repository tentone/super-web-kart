import { Keyboard, Gamepad, Keys, GamepadAxis, GamepadButton} from "syncinput";
import { Kart } from "./kart";
import { Scene } from "three";
import { World } from "cannon-es";
import { GameObject } from "./game-object";
import { KartController } from "./kart-controller";


/**
 * Kart player controller.
 */
export class KartPlayerController implements KartController {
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

    public update(kart: Kart, scene: Scene, world: World, gameObjects: GameObject[]): void {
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

