import { useState } from "react";
import type { Ingredient } from "../api";
import { money } from "../labels";
import { unitPrice, type Purchase } from "../spending";
import Modal from "./Modal";

type PurchaseDialogProps = {
  ingredient: Ingredient;
  purchase: Purchase;
  onSave: (quantity: number, paid: number) => void;
  onUndo: () => void;
  onClose: () => void;
};

const PurchaseDialog = ({ ingredient, purchase, onSave, onUndo, onClose }: PurchaseDialogProps) => {
  const [paid, setPaid] = useState(String(Math.round(purchase.paid * 100) / 100));
  const [quantity, setQuantity] = useState(String(Math.round(purchase.quantity * 1000) / 1000));
  const price = unitPrice({ paid: Number(paid), quantity: Number(quantity) });

  return (
    <Modal title={ingredient.name} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(Number(quantity), Number(paid));
          onClose();
        }}
      >
        <div className="two-fields">
          <label className="price-field" htmlFor="paid">
            Ch7al khlesti? (DH)
            <input
              id="paid"
              type="number"
              inputMode="decimal"
              required
              min={0}
              max={10000}
              step={0.01}
              value={paid}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setPaid(event.target.value)}
            />
          </label>
          <label className="price-field" htmlFor="quantity">
            Ch7al chriti? ({ingredient.unit})
            <input
              id="quantity"
              type="number"
              inputMode="decimal"
              required
              min={0.001}
              max={1000}
              step={0.001}
              value={quantity}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>
        </div>
        {price !== null && (
          <p className="hint">
            Ya3ni {money(price, 2)} / {ingredient.unit}. Ghadi n7esbo b had taman l-chher kamel.
          </p>
        )}
        <div className="actions">
          <button className="button">Sjjel</button>
          <button
            className="button quiet"
            type="button"
            onClick={() => {
              onUndo();
              onClose();
            }}
          >
            Mazal ma chritha
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default PurchaseDialog;
