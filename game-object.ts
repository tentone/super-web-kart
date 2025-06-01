import { Scene } from "three";
import { World } from "cannon-es";

/**
 * Interface to represent a game object.
 * 
 * Combines rendering and physics as well as any other game logic.
 */
export abstract class GameObject {
    /**
     * Initialize the game object.
     * 
     * Load resources and prepare the game object.
     */
    public abstract init(gameObjects: GameObject[]): Promise<void>;

    /**
     * The game object to the game world.
     * 
     * Add physics and rendering objects to the game world.
     */
    public abstract create(scene: Scene, world: World): void;

    /**
     * Destroy the game object.
     */
    public abstract destroy(scene: Scene, world: World): void;

    /**
     * Update the game object.
     * 
     * @param delta - Time since last update.
     * @param gameObjects - All game objects.
     */
    public update(delta: number, scene: Scene, world: World, gameObjects: GameObject[]): void {};

    /**
     * Resize the game object.
     * 
     * Called when the window is resized.
     * 
     * @param width - New width of the canvas.
     * @param height - New height of the canvas.
     */
    public resize(width: number, height: number): void {};
} 