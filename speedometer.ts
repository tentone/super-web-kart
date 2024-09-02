import { Scene } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";

export class Speedometer extends GameObject {
  public init(): Promise<void> {
      throw new Error("Method not implemented.");
  }
  public create(scene: Scene, world: World): void {
      throw new Error("Method not implemented.");
  }
  public destroy(scene: Scene, world: World): void {
      throw new Error("Method not implemented.");
  }
  private speed: number = 0;

  public getSpeed(): number {
    return this.speed;
  }

  public setSpeed(speed: number): void {
    this.speed = speed;
  }
}