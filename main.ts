import {Game} from './game';

const canvas: HTMLCanvasElement = document.getElementById('canvas') as HTMLCanvasElement;
const app = new Game(canvas);
await app.init("", 10);
await app.start();

window.addEventListener('resize', () => {
    app.resize();
});
