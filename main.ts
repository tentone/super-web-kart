import {App} from './app';

const canvas: HTMLElement = document.getElementById('canvas') as HTMLElement;

const app = new App(canvas);
app.init();
app.start();