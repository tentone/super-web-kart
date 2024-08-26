
/**
 * Interface to represent a game object.
 * 
 * Combines rendering and physics as well as any other game logic.
 */
interface GameObject {
    /**
     * Update the game object.
     * 
     * @param time - The current time.
     * @param delta - The time since the last update.
     */
    update(time: number, delta: number): void;

    render(): void;
} 