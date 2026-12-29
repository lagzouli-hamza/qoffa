package ma.qoffa.planner;

/** Générateur mulberry32 : la même graine donne toujours le même menu, ce qui rend les tests fiables. */
final class SeededRandom {

    private int state;

    SeededRandom(int seed) {
        this.state = seed;
    }

    /** Nombre entre 0 inclus et 1 exclu. */
    double next() {
        state += 0x6D2B79F5;
        int t = (state ^ (state >>> 15)) * (1 | state);
        t = (t + (t ^ (t >>> 7)) * (61 | t)) ^ t;
        return Integer.toUnsignedLong(t ^ (t >>> 14)) / 4294967296.0;
    }
}
