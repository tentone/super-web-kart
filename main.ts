import {App} from './app';

const canvas: HTMLCanvasElement = document.getElementById('canvas') as HTMLCanvasElement;

const app = new App(canvas);
app.init();
app.start();

const observer = new ResizeObserver(() => {
    app.resize();
});
observer.observe(canvas);

window.addEventListener('resize', () => {
    app.resize();
});