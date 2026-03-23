import { Scene, WebGLRenderer, AmbientLight, DirectionalLight, Vector3, MathUtils, PCFSoftShadowMap } from 'three';
import { World, Vec3, NaiveBroadphase, GSSolver } from 'cannon-es';
import { GameObject } from './game-object';
import { Ground } from './ground';
import CannonDebugger from 'cannon-es-debugger'
import { Kart } from './kart';
import { KartCamera, KartCameraMode } from './kart-camera';
import { Sky } from 'three/examples/jsm/objects/Sky';
import { Speedometer } from './speedometer';
import { createTrackB } from './track';
import { KartAIController } from './kart-ai-controller';
import { KartPlayerController } from './kart-player-controller';
import { SkidMarks } from './skid-marks';

/**
 * Game lifecycle class.
 * 
 * Handles the full game logic, including rendering, physics, and game objects.
 */
export class Game {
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
    public camera: KartCamera;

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

    /**
     * Initialize the game.
     * 
     * @param track - Track file to be used.
     * @param ai - Number of ai oponents.
     */
    public async init(track: string, ai: number = 5): Promise<void> {
        // Create the renderer
        this.renderer = new WebGLRenderer( {canvas: this.canvas, antialias: true } );
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = PCFSoftShadowMap;
        this.scene = new Scene();

        // Physics world
        this.world = new World({
            gravity: new Vec3(0, -12, 0),
            allowSleep: true,
            broadphase: new NaiveBroadphase(),
            solver: new GSSolver()

        });
        this.world.defaultContactMaterial.friction = 0.1;
        (this.world.solver as GSSolver).iterations = 10;

        // Physics debugger
        this.physicsDebugger = CannonDebugger(this.scene, this.world, {color: 0xFF0000, scale: 1.0});

        // Lighting
        this.scene.add(new AmbientLight(0xBBBBBB, 1.0));

        const directional = new DirectionalLight(0xFFFFFF, 1.0);
        directional.position.set(50, 100, 50);
        directional.castShadow = false;
        directional.shadow.mapSize.set(2048, 2048);
        directional.shadow.camera.far = 200;
        directional.shadow.camera.left = -50;
        directional.shadow.camera.right = 50;
        directional.shadow.camera.top = 50;
        directional.shadow.camera.bottom = -50;

        this.scene.add(directional);

        const sky = new Sky();
		sky.scale.setScalar(450000);
        const uniforms = sky.material.uniforms;
        uniforms['turbidity'].value = 10;
        uniforms['rayleigh'].value = 3;
        uniforms['mieCoefficient'].value = 0.005;
        uniforms['mieDirectionalG'].value =  0.7;

        const phi = MathUtils.degToRad( 90 - 2);
        const theta = MathUtils.degToRad( 180);
        let sun = new Vector3();
        sun.setFromSphericalCoords( 1, phi, theta );

        uniforms[ 'sunPosition' ].value.copy( sun );

		this.scene.add(sky);

        createTrackB(this.gameObjects, this.scene);

        const kart = new Kart(new Vector3(0, 1, 2), new KartPlayerController());
        this.gameObjects.push(kart);
        this.gameObjects.push(new SkidMarks(kart));

        // Add AI karts
        for (let i = 0; i < ai; i++) {
            const opponent = new Kart(new Vector3(-i*5, 1, 2 * Math.sin(i * Math.PI)), new KartAIController());
            this.gameObjects.push(opponent);
            this.gameObjects.push(new SkidMarks(opponent));
        }

        this.gameObjects.push(new Ground());
        this.gameObjects.push(new Speedometer(kart));

        

        // Camera
        this.camera = new KartCamera(kart, KartCameraMode.FOLLOW);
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
            this.gameObjects[i].update(delta, this.scene, this.world, this.gameObjects);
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
