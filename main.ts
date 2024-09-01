import {App} from './app';


const canvas: HTMLCanvasElement = document.getElementById('canvas') as HTMLCanvasElement;
const app = new App(canvas);

await app.init();
await app.start();

window.addEventListener('resize', () => {
    app.resize();
});
