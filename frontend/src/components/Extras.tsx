import { useState } from "react";
import { money } from "../labels";
import type { Extra } from "../spending";

type ExtrasProps = {
  extras: Extra[];
  onAdd: (name: string, paid: number) => void;
  onRemove: (id: string) => void;
};

const Extras = ({ extras, onAdd, onRemove }: ExtrasProps) => {
  const [name, setName] = useState("");
  const [paid, setPaid] = useState("");

  return (
    <section className="extras" aria-labelledby="extras-title">
      <h3 id="extras-title">Chriti chi haja khra?</h3>
      {extras.map((extra) => (
        <div className="line" key={extra.id}>
          <span className="line-text">
            <span>{extra.name}</span>
            <b>{money(extra.paid, 1)}</b>
          </span>
          <button type="button" aria-label={`7eyyed ${extra.name}`} onClick={() => onRemove(extra.id)}>
            7eyyed
          </button>
        </div>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAdd(name.trim(), Number(paid));
          setName("");
          setPaid("");
        }}
      >
        <label htmlFor="extra-name">
          Chno chriti
          <input
            id="extra-name"
            required
            pattern=".*\S.*"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label htmlFor="extra-paid">
          B ch7al (DH)
          <input
            id="extra-paid"
            type="number"
            inputMode="decimal"
            required
            min={0.1}
            max={10000}
            step={0.1}
            value={paid}
            onChange={(event) => setPaid(event.target.value)}
          />
        </label>
        <button className="button">Zid</button>
      </form>
    </section>
  );
};

export default Extras;
