import { Scene, WebGLRenderer, AmbientLight, DirectionalLight } from 'three';
import { World, Vec3 } from 'cannon-es';
import {AxesHelper} from 'three'
import { GameObject } from './game-object';
import { Ground } from './ground';
import CannonDebugger from 'cannon-es-debugger'
import { Kart } from './kart';
import { Camera } from './camera';
import { Cone } from './cone';

export class App {
    /**
     * Canvas to draw the game on.
     */
    public canvas: HTMLCanvasElement = null;

    /**
     * Renderer for the game.
     */
    public renderer: WebGLRenderer = null;

    /**
     * Scene for the game.
     */
    public scene: Scene;

    /**
     * Physics world for cannon-es.
     */
    public world: World;

    /**
     * Physics debugger for cannon-es.
     */
    public physicsDebugger: any = null;


    /**
     * Camera to follow the kart around.
     */
    public camera: Camera;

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
            gravity: new Vec3(0, -9.82, 0),
            allowSleep: true,
        });
        this.world.defaultContactMaterial.friction = 0.2
        // this.world.allowSleep = true;
        // this.world.quatNormalizeFast = true;
        // this.world.quatNormalizeSkip = 8;

        this.physicsDebugger = CannonDebugger(this.scene, this.world, {color: 0xFF0000, scale: 1.0});

        // Lighting
        this.scene.add(new AmbientLight(0xBBBBBB, 1.0));

        const directional = new DirectionalLight(0xFFFFFF, 1.0);
        directional.position.set(-10, 10, 0);
        directional.castShadow = true;
        this.scene.add(directional);

        this.gameObjects.push(new Cone());

        const kart = new Kart()
        this.gameObjects.push(kart);
        this.gameObjects.push(new Ground());

        // Camera
        this.camera = new Camera(kart.mesh);
        this.gameObjects.push(this.camera);
    }

    public async start(): Promise<void> {
        // Create all resource asyncronously
        const promises: Array<Promise<void>> = [];
        for (let i = 0; i < this.gameObjects.length; i++) {
            promises.push(this.gameObjects[i].init());
        }
        await Promise.all(promises);

        // Create objects in game world
        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].create(this.scene, this.world);
        }

        let lastFrame = 0;

        this.renderer.setAnimationLoop((time: number) => {
            const delta = time - lastFrame;
            
            this.update(delta);
            this.render(delta);

            lastFrame = time;
        });

        this.resize();
    }

    /**
     * Update the game state.
     * 
     * @param delta - Time since last update in ms.
     */
    public update(delta: number) {
        this.world.fixedStep();
        this.physicsDebugger.update();

        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].update(delta);
        }
    }

    /**
     * Render the game state.
     * 
     * @param delta - Time since last update in ms.
     */
    public render(delta: number) {
         this.renderer.render(this.scene, this.camera.camera);
    }

    /**
     * Resize the canvas when the window is resized
     */
    public resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.canvas.width = width;
        this.canvas.height =height;

        this.renderer.setSize(width, height);

        for (let i = 0; i < this.gameObjects.length; i++) {
            this.gameObjects[i].resize(width, height);
        }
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
