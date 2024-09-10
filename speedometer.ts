import { Scene } from "three";
import { World } from "world/World";
import { GameObject } from "./game-object";
import { Kart } from "./kart";

export class Speedometer extends GameObject {
  private kart: Kart;

  public element: HTMLElement;

  public constructor(kart: Kart) {
    super();

    this.kart = kart;
  }

  public init(): Promise<void> {return;}

  public create(scene: Scene, world: World): void {
    this.element = document.createElement('div');
    this.element.style.position = 'absolute';
    this.element.style.bottom = '0';
    this.element.style.left = '0';
    this.element.style.color = 'white';
    this.element.style.fontSize = '24px';
    this.element.style.fontFamily = 'Arial';
    document.body.appendChild(this.element);
  }

  public destroy(scene: Scene, world: World): void {
    this.element.remove();
  }

  public update(delta: number): void {
    const speed = this.kart.body.velocity.length();
    const msToKph = 3.6;
    const speedKm = Math.round(speed * msToKph * 10) / 10;

    this.element.innerHTML = speedKm + ' km/h';
    this.element.style.color = speedKm > 100 ? 'red' : speedKm > 80 ? 'orange' : speedKm > 50 ? 'yellow' : 'white';
  }

}