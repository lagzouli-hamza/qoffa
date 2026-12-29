package ma.qoffa.catalog;

/** D'où vient un prix, pour que l'utilisateur sache à quel point s'y fier. */
public enum PriceSource {
    /** Moyenne de détail relevée dans la région. */
    REGION,
    /** Relevé sur un marché de référence, ajusté à la région pour les légumes. */
    MARKET,
    /** Estimation à corriger par l'utilisateur. */
    ESTIMATE,
    /** Prix saisi par l'utilisateur. */
    USER
}
