import { Scene,  PerspectiveCamera, WebGLRenderer, AmbientLight, DirectionalLight } from 'three';
import { World, Vec3 } from 'cannon-es';
import {AxesHelper} from 'three'
import { GameObject } from './game-object';
import { Ground } from './ground';
import { Kart } from './kart';
import CannonDebugger from 'cannon-es-debugger'
import { Cone } from './cone';

export class App {
    public canvas: HTMLCanvasElement = null;

    public renderer: WebGLRenderer = null;

    public scene: Scene;

    public world: World;

    public physicsDebugger: any = null;

    /**
     * Camera to follow the kart around.
     */
    public camera: PerspectiveCamera;
    
    /**
     * Objects that have game logic.
     */
    public gameObjects: GameObject[] = [];

    /**
     * Constructor for the app.
     * 
     * @param canvas - Where to draw the content
     */
    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    public async init() {
        this.renderer = new WebGLRenderer( {canvas: this.canvas, antialias: true } );
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true

        this.scene = new Scene();
        this.scene.add(new AxesHelper(10));

        this.world = new World({
            gravity: new Vec3(0, -9.82, 0)
        });

        this.physicsDebugger = CannonDebugger(this.scene, this.world, {color: 0xFF0000, scale: 1.0});

        // Lighting
        this.scene.add(new AmbientLight(0xBBBBBB, 1.0));

        const directional = new DirectionalLight(0xFFFFFF, 1.0);
        directional.position.set(-10, 10, 0);
        directional.castShadow = true;
        this.scene.add(directional);

        // this.gameObjects.push(new Kart());
        this.gameObjects.push(new Cone());
        this.gameObjects.push(new Cone());
        this.gameObjects.push(new Cone());
        this.gameObjects.push(new Ground());

        // Camera
        this.camera = new PerspectiveCamera(75, 1);
        this.camera.position.set(0, 3, 5);
        this.camera.updateMatrix();
    }

    public async start(): Promise<void> {
        // Create all resource asyncronously
        const promises: Array<Promise<void>> = [];
        for (let i = 0; i < this.gameObjects.length; i++) {
            promises.push(this.gameObjects[i].init());
        }

        await Promise.all(promises);

        // Create objeccts in game world
        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].create(this.scene, this.world);
        }
        this.renderer.setAnimationLoop((delta) => {
            this.update(delta);
            this.render(delta);
        });

        this.resize();
    }

    public update(delta: number) {
        this.world.step(delta);
        this.physicsDebugger.update();

        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].update(delta);
        }
    }

    public render(delta: number) {
        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].render(delta);
        }

        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Resize the canvas when the window is resized
     */
    public resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.canvas.width = width;
        this.canvas.height =height;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    public destroy() {
        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].destroy(this.scene, this.world);
        }

        this.renderer.dispose();
        this.renderer.forceContextLoss();
        this.renderer = null;
    }
}
