import { useState } from "react";
import type { Ingredient } from "../api";
import { money } from "../labels";
import Modal from "./Modal";

type PriceDialogProps = {
  ingredient: Ingredient;
  city: string;
  price: number;
  owned: boolean;
  onSave: (price: number) => void;
  onToggleOwned: () => void;
  onClose: () => void;
};

const PriceDialog = ({ ingredient, city, price, owned, onSave, onToggleOwned, onClose }: PriceDialogProps) => {
  const [value, setValue] = useState(String(price));

  return (
    <Modal title={ingredient.name} onClose={onClose}>
      <p>
        Taman li 3ndna f {city}: {money(ingredient.price, 2)} / {ingredient.unit}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(Number(value));
          onClose();
        }}
      >
        <label className="price-field" htmlFor="price">
          B ch7al kayna 3ndek? (DH / {ingredient.unit})
          <input
            id="price"
            type="number"
            inputMode="decimal"
            required
            min={0}
            max={10000}
            step={0.01}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
        <div className="actions">
          <button className="button">Sjjel taman</button>
          {ingredient.pantry && (
            <button
              className="button quiet"
              type="button"
              onClick={() => {
                onToggleOwned();
                onClose();
              }}
            >
              {owned ? "Ma b9atch 3ndi" : "3ndi f ddar"}
            </button>
          )}
          <button className="button quiet" type="button" onClick={onClose}>
            Sedd
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default PriceDialog;
