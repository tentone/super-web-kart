import { Kart } from "./kart";


export class RaceController {
    /**
     * List of karts
     */
    public karts: KartRaceStatus[] = [];

    // TODO <ADD CODE HERE>
}

export class KartRaceStatus {
    /**
     * Kart instance.
     */
    public kart: Kart = null;

    /**
     * Number of laps completed by the kart.
     */
    public laps: number = 0;

    // TODO <ADD CODE HERE>

    public constructor(kart: Kart = null) {
        this.kart = kart;
    }
}