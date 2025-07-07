import { Scene, Vector3 } from "three";
import { Cone } from "./cone";
import { GameObject } from "./game-object";
import { TrackBlock } from "./track-block";
import { Box } from "./box";
import { Startline } from "./startline";
import { Tree } from "./tree";

/**
 * Create the race track
 * 
 * @param gameObjects - Array of game objects, to which the track will be added.
 */
export function createTrackB(game: GameObject[], scene: Scene) {
    game.push(new Startline(new Vector3(0, 0, 0), -Math.PI / 2));

    game.push(new Cone(new Vector3(15, 3, 0)));
    game.push(new Cone(new Vector3(50, 3, 0)));
    game.push(new Cone(new Vector3(25, 3, 0)));

    game.push(new Tree(new Vector3(5, 0, 0)));

    const track: TrackBlock[] = [];
    // Track
    track.push(new TrackBlock(new Vector3(0, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(20, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(40, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(60, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(80, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(100, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(140, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(160, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(190, 0, 10), 0, 'curve'));
    track.push(new TrackBlock(new Vector3(190, 0, 50), -Math.PI/2, 'curve'));
    track.push(new TrackBlock(new Vector3(160, 0, 60), Math.PI/2, 'bend'));
    track.push(new TrackBlock(new Vector3(160, 0, 80), Math.PI, 'bend'));
    track.push(new TrackBlock(new Vector3(180, 0, 80), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(200, 0, 80), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(220, 0, 80), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(240, 0, 80), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(270, 0, 90), 0, 'curve'));
    track.push(new TrackBlock(new Vector3(270, 0, 130), -Math.PI/2, 'curve'));
    track.push(new TrackBlock(new Vector3(240, 0, 140), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(220, 0, 140), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(200, 0, 140), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(180, 0, 140), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(160, 0, 140), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(130, 0, 130), Math.PI, 'curve'));
    track.push(new TrackBlock(new Vector3(120, 0, 100), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 80), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(110, 0, 50), 0, 'curve'));
    track.push(new TrackBlock(new Vector3(80, 0, 40), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(60, 0, 40), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(40, 0, 40), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(20, 0, 40), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(0, 0, 40), Math.PI /2, 'bend'));
    track.push(new TrackBlock(new Vector3(0, 0, 60), -Math.PI /2, 'bend'));
    track.push(new TrackBlock(new Vector3(-30, 0, 50), Math.PI, 'curve'));
    track.push(new TrackBlock(new Vector3(-30, 0, 10), Math.PI / 2, 'curve'));

    for (let i = 0; i < track.length; i++) {
        const next = track[(i + 1) % track.length];
        track[i].direction = next.pos.clone().sub(track[i].pos).normalize();
        game.push(track[i]);
    }
}

/**
 * Create the race track
 * 
 * @param gameObjects - Array of game objects, to which the track will be added.
 */
export function createTrackA(game: GameObject[], scene: Scene) {
    // Obstacles
    game.push(new Cone(new Vector3(5, 3, 0)));
    game.push(new Cone(new Vector3(10, 3, 0)));
    game.push(new Cone(new Vector3(15, 3, 0)));
    game.push(new Cone(new Vector3(20, 3, 0)));
    game.push(new Cone(new Vector3(25, 3, 0)));
    game.push(new Box(new Vector3(3, 5, 3)));

    // Track
    const track: TrackBlock[] = [];
    track.push(new TrackBlock(new Vector3(0, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(20, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(40, 0, 0), 0, 'bend'));
    track.push(new TrackBlock(new Vector3(40, 0, 20), Math.PI, 'bend'));
    track.push(new TrackBlock(new Vector3(60, 0, 20),0, 'straight'));
    track.push(new TrackBlock(new Vector3(80, 0, 20),0, 'straight'));
    track.push(new TrackBlock(new Vector3(100, 0, 20),0, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 20),0, 'straight'));
    track.push(new TrackBlock(new Vector3(140, 0, 20), 0, 'bend'));
    track.push(new TrackBlock(new Vector3(140, 0, 40), -Math.PI / 2, 'bend'));
    track.push(new TrackBlock(new Vector3(120, 0, 40), Math.PI / 2, 'bend'));
    track.push(new TrackBlock(new Vector3(120, 0, 60), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 80), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(120, 0, 100), -Math.PI / 2, 'bend'));
    track.push(new TrackBlock(new Vector3(100, 0, 100),0, 'straight'));
    track.push(new TrackBlock(new Vector3(80, 0, 100),0, 'straight'));
    track.push(new TrackBlock(new Vector3(60, 0, 100),0, 'straight'));
    track.push(new TrackBlock(new Vector3(40, 0, 100), Math.PI / 2, 'bend'));
    track.push(new TrackBlock(new Vector3(40, 0, 120), -Math.PI / 2, 'bend'));
    track.push(new TrackBlock(new Vector3(20, 0, 120),0, 'straight'));
    track.push(new TrackBlock(new Vector3(0, 0, 120),0, 'straight'));
    track.push(new TrackBlock(new Vector3(-20, 0, 120),0, 'straight'));
    track.push(new TrackBlock(new Vector3(-40, 0, 120), Math.PI, 'bend'));
    track.push(new TrackBlock(new Vector3(-40, 0, 100), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(-40, 0, 80), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(-40, 0, 60), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(-40, 0, 40), Math.PI / 2, 'straight'));
    track.push(new TrackBlock(new Vector3(-40, 0, 20), 0, 'bend'));
    track.push(new TrackBlock(new Vector3(-60, 0, 20), -Math.PI, 'bend'))
    track.push(new TrackBlock(new Vector3(-60, 0, 0), Math.PI / 2, 'bend'))
    track.push(new TrackBlock(new Vector3(-40, 0, 0), 0, 'straight'));
    track.push(new TrackBlock(new Vector3(-20, 0, 0), 0, 'straight'));

    for (let i = 0; i < track.length; i++) {
        const next = track[(i + 1) % track.length];
        track[i].direction = next.pos.clone().sub(track[i].pos).normalize();
        game.push(track[i]);
    }
}