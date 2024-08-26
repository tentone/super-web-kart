import {WebGLRenderer} from 'three';

export class App {
    public canvas: HTMLElement;

    public renderer: WebGLRenderer;


    constructor(canvas: HTMLElement) {
        this.canvas = canvas;
    }

    public init() {
        this.renderer = new WebGLRenderer({canvas: this.canvas});
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    public start() {
        this.renderer.setAnimationLoop(() => {
            this.update();
            this.render();
        });
    }

    public update() {

    }

    public render() {
        this.renderer.render();
    }

    public destroy() {

    }
}
