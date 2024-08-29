import { Scene } from "three";
import { World } from "cannon-es";

/**
 * Interface to represent a game object.
 * 
 * Combines rendering and physics as well as any other game logic.
 */
export abstract class GameObject {
    /**
     * Indicates that this is a game object.
     */
    public isGameObject: boolean = true;

    /**
     * Scene object.
     */
    public scene: Scene = null;

    /**
     * Physics world.
     */
    public world: World = null;

    /**
     * Initialize the game object.
     * 
     * Load resources and prepare the game object.
     */
    public abstract init(): Promise<void>;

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
     */
    public abstract update(delta: number): void;

    /**
     * Render the game object.
     * 
     * @param delta - Time since last render.
     */
    public abstract  render(delta: number): void;
} 