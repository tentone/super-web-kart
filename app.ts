import { BoxGeometry, Scene,  Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, WebGLRenderer, CylinderGeometry } from 'three';


export class App {
    public canvas: HTMLCanvasElement = null;

    public renderer: WebGLRenderer = null;

    public scene: Scene;

    public camera: PerspectiveCamera;
    
    public kart: Mesh;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;


    }

    public init() {
        this.renderer = new WebGLRenderer( {canvas: this.canvas, antialias: true } );
        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize(window.innerWidth, window.innerHeight);

        this.scene = new Scene();

        const mesh = new Mesh(new PlaneGeometry(1e3, 1e3), new MeshBasicMaterial({color: 0xFF0000}));
        mesh.position.set(0, -1, 0);
        mesh.rotation.set(-Math.PI / 2, 0, 0);
        this.scene.add(mesh);

        this.kart = new Mesh(new BoxGeometry(1, 1, 3), new MeshBasicMaterial({color: 0x00FF00}));
                
        let wheel = new Mesh(new CylinderGeometry(0.3, 0.3, 0.3), new MeshBasicMaterial({color: 0x333333}));
        wheel.position.set(0.6, -0.5, 1.0);
        wheel.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        this.kart.add(wheel);

        wheel = new Mesh(new CylinderGeometry(0.3, 0.3, 0.3), new MeshBasicMaterial({color: 0x333333}));
        wheel.position.set(-0.6, -0.5, 1.0);
        wheel.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        this.kart.add(wheel);

        wheel = new Mesh(new CylinderGeometry(0.3, 0.3, 0.3), new MeshBasicMaterial({color: 0x333333}));
        wheel.position.set(0.6, -0.5, -1.0);
        wheel.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        this.kart.add(wheel);

        wheel = new Mesh(new CylinderGeometry(0.3, 0.3, 0.3), new MeshBasicMaterial({color: 0x333333}));
        wheel.position.set(-0.6, -0.5, -1.0);
        wheel.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        this.kart.add(wheel);

        this.scene.add(this.kart);

        this.camera = new PerspectiveCamera(75, 1);
        this.camera.position.set(0, 1, 5);
        this.camera.updateMatrix();
    }

    public start() {
        this.renderer.setAnimationLoop(() => {
            this.update();
            this.render();
        });
    }

    public update() {
        this.kart.rotation.y += 0.01;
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
