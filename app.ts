import { BoxGeometry, Scene,  Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, WebGLRenderer, CylinderGeometry, AmbientLight, DirectionalLight } from 'three';
import { LoaderUtils } from './loader-utils';
import { World } from 'cannon-es';
import { Gamepad } from 'syncinput';

export class App {
    public canvas: HTMLCanvasElement = null;

    public renderer: WebGLRenderer = null;

    public scene: Scene;

    public world: World;

    public camera: PerspectiveCamera;
    
    public kart: Mesh;

    public gamepad: Gamepad;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;

        this.gamepad = new Gamepad();
    }

    public async init() {
        this.renderer = new WebGLRenderer( {canvas: this.canvas, antialias: true } );
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize(window.innerWidth, window.innerHeight);

        this.scene = new Scene();

        // Lighting
        this.scene.add(new AmbientLight(0xBBBBBB, 1.0));
        
        const directional = new DirectionalLight(0xFFFFFF, 1.0);
        this.scene.add(directional);

        const mesh = new Mesh(new PlaneGeometry(1e3, 1e3), new MeshBasicMaterial({color: 0xFF0000}));
        mesh.position.set(0, -1, 0);
        mesh.rotation.set(-Math.PI / 2, 0, 0);
        this.scene.add(mesh);
        
        const kart = await LoaderUtils.loadGLTF('assets/cars/race.glb');
        kart.scene.rotation.set(Math.PI, 0, Math.PI);
        kart.scene.position.set(0, 0.5, 0);
        this.scene.add(kart.scene);



        this.camera = new PerspectiveCamera(75, 1);
        this.camera.position.set(0, 3, 5);
        this.camera.updateMatrix();
    }

    public start() {
        this.renderer.setAnimationLoop((callback) => {
            console.log(callback);
            this.update();
            this.render();
        });
    }

    public update(delta: number) {
        this.gamepad.update();
        
        this.world.step(timeStep);
        this.cannonDebugger.update();

  
        console.log(this.gamepad.axes);
        
    }

    public render() {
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

    }
}
