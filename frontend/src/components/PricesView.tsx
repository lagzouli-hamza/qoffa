import type { Ingredient } from "../api";
import { money } from "../labels";

type PricesViewProps = {
  city: string;
  ingredients: Ingredient[];
  prices: Record<string, number>;
  onEdit: (ingredientId: string) => void;
  onReset: () => void;
};

const sources = {
  REGION: "wast dyal jihtek",
  MARKET: "souk, dojanbir 2026",
  ESTIMATE: "ta9dir",
};

const sourceOf = ({ category, source }: Ingredient) =>
  category === "VEGETABLE" && source === "MARKET" ? "m9ad 3la jihtek" : sources[source];

const PricesView = ({ city, ingredients, prices, onEdit, onReset }: PricesViewProps) => (
  <section aria-labelledby="prices-title">
    <h2 id="prices-title">Atmina f {city}</h2>
    <p>Wrek 3la taman bach tbeddlo 3la 7sab l-souk dyalek: l-7sab kaytbeddel bo7do.</p>
    <div className="prices">
      {ingredients.map((ingredient) => {
        const own = prices[ingredient.id];
        return (
          <div className="line" key={ingredient.id}>
            <span className="line-text">
              <span>
                {ingredient.name}
                <small>{own === undefined ? sourceOf(ingredient) : "taman dyalek"}</small>
              </span>
            </span>
            <button
              type="button"
              aria-label={`Beddel taman dyal ${ingredient.name}`}
              onClick={() => onEdit(ingredient.id)}
            >
              {money(own ?? ingredient.price, 2)} / {ingredient.unit}
            </button>
          </div>
        );
      })}
    </div>
    <button className="button quiet" type="button" onClick={onReset} disabled={Object.keys(prices).length === 0}>
      Rejje3 l-atmina lwlin
    </button>
    <div className="sources">
      <p>
        <b>Matisha, batata, bsla, khizzo, felfla:</b> wast dyal taman détail f l-jiha dyalek, 9 nowanbir 2026 (
        <a
          href="https://sahafatbladi.com/182561/morocco-vegetable-prices-today-by-region-cities-casablanca-rabat-fez-agadir-laayoune-november-2026/maroc/"
          target="_blank"
          rel="noreferrer"
        >
          Sahafat Bladi
        </a>
        ).
      </p>
      <p>
        <b>Souk:</b> Zaouiat Cheikh, 13 dojanbir 2026 (Goud). L-khodra m9ada 3la 7sab l-fer9 bin l-jihat. Djaj
        medbou7: Merrakech, oktober 2026.
      </p>
      <p>
        <b>Ta9dir:</b> khass t2ekked mennou f 7anoutek.
      </p>
    </div>
  </section>
);

export default PricesView;
