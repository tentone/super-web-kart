import { Scene, WebGLRenderer, AmbientLight, DirectionalLight, Vector3, MathUtils } from 'three';
import { World, Vec3 } from 'cannon-es';
import {AxesHelper} from 'three'
import { GameObject } from './game-object';
import { Ground } from './ground';
import CannonDebugger from 'cannon-es-debugger'
import { Kart } from './kart';
import { KartCamera } from './kart-camera';
import { Cone } from './cone';
import { Box } from './box'; 
import { TrackBlock } from './track-block';
import { Sky } from 'three/examples/jsm/objects/Sky';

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

    public async init() {
        this.renderer = new WebGLRenderer( {canvas: this.canvas, antialias: true } );
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true

        this.scene = new Scene();
        this.scene.add(new AxesHelper(10));

        this.world = new World({
            gravity: new Vec3(0, -12, 0),
            allowSleep: true,
        });
        this.world.defaultContactMaterial.friction = 1.0;

        this.physicsDebugger = CannonDebugger(this.scene, this.world, {color: 0xFF0000, scale: 1.0});

        // Lighting
        this.scene.add(new AmbientLight(0xBBBBBB, 1.0));

        const directional = new DirectionalLight(0xFFFFFF, 1.0);
        directional.position.set(-10, 10, 0);
        directional.castShadow = true;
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

        this.gameObjects.push(new Cone(new Vector3(-3, 3, 3)));
        this.gameObjects.push(new Box(new Vector3(3, 5, 3)));

        const kart = new Kart()
        this.gameObjects.push(kart);
        this.gameObjects.push(new Ground());

        // Track
        this.gameObjects.push(new TrackBlock(new Vector3(0, 0, 0), 0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(20, 0, 0), 0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(40, 0, 0), 0, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(40, 0, 20), Math.PI, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(60, 0, 20),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(80, 0, 20),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(100, 0, 20),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(120, 0, 20),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(140, 0, 20), 0, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(140, 0, 40), -Math.PI / 2, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(120, 0, 40), Math.PI / 2, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(120, 0, 60), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(120, 0, 80), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(120, 0, 100), -Math.PI / 2, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(100, 0, 100),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(80, 0, 100),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(60, 0, 100),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(40, 0, 100), Math.PI / 2, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(40, 0, 120), -Math.PI / 2, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(20, 0, 120),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(0, 0, 120),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-20, 0, 120),0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 120), Math.PI, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 100), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 80), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 60), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 40), Math.PI / 2, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 20), 0, 'bend'));
        this.gameObjects.push(new TrackBlock(new Vector3(-60, 0, 20), -Math.PI, 'bend'))
        this.gameObjects.push(new TrackBlock(new Vector3(-60, 0, 0), Math.PI / 2, 'bend'))
        this.gameObjects.push(new TrackBlock(new Vector3(-40, 0, 0), 0, 'straight'));
        this.gameObjects.push(new TrackBlock(new Vector3(-20, 0, 0), 0, 'straight'));

        // Camera
        this.camera = new KartCamera(kart);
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
