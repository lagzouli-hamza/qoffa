type BasketProps = {
  /** Dirhams par personne et par jour : plus il y en a, plus le panier est plein. */
  daily: number;
};

const thresholds = [0, 2, 8, 5, 7, 12];

const Basket = ({ daily }: BasketProps) => {
  const item = (index: number) =>
    daily < thresholds[index] ? "item is-out" : "item";

  return (
    <svg className="basket" viewBox="0 0 430 300" role="img" aria-label="Qoffa dyal t9edya 3amra b l-khodra">
    <g className={item(1)}><path d="M96 150c-30-60 0-112 26-120 20 24 28 80 4 128z" fill="#f08a1d"/><path d="M118 32c-18-14-14-26-6-32M122 30c2-16 12-22 20-22M116 30c-14-4-22 0-28-6" stroke="#2f8f4e" strokeWidth="7" fill="none" strokeLinecap="round"/><path d="M100 78l16 3M96 108l18 2M128 62l-12 4" stroke="#b85c0b" strokeWidth="4" strokeLinecap="round"/></g>
    <g className={item(2)}><path d="M262 170c-8-60 20-128 62-138 34 10 30 90-10 144z" fill="#5a2470"/><path d="M306 40c4-16 14-24 30-26l4 12c-8 2-10 8-10 16 6 6 4 14 0 18-8-8-18-12-32-8 0-6 2-10 8-12z" fill="#2f8f4e"/><path d="M290 90c4-14 10-24 18-32" stroke="#9a62b0" strokeWidth="7" fill="none" strokeLinecap="round"/></g>
    <g className={item(3)}><ellipse cx="204" cy="112" rx="72" ry="58" fill="#d99a4b"/><ellipse cx="204" cy="104" rx="60" ry="42" fill="#eab869"/><path d="M168 96q14-10 26 0M200 118q16-10 30 0M206 84q12-8 22 0" stroke="#b97a2f" strokeWidth="5" fill="none" strokeLinecap="round"/></g>
    <g className={item(4)}><circle cx="146" cy="148" r="42" fill="#d8321f"/><path d="M146 110l8 12 14-4-8 12 8 10-16-2-6 12-6-12-16 2 8-10-8-12 14 4z" fill="#2f8f4e"/><path d="M118 146c0-10 5-17 12-21" stroke="#ff8a6b" strokeWidth="6" fill="none" strokeLinecap="round"/></g>
    <g className={item(5)}><path d="M214 160c10-40 70-52 104-18l26-20c4 16 2 38-6 52l-26-10c-30 26-82 28-98-4z" fill="#6f9db8"/><path d="M226 158c24 14 60 14 84 0" stroke="#d6e8f0" strokeWidth="7" fill="none"/><circle cx="240" cy="146" r="6" fill="#2a1136"/><path d="M264 134q8 12 0 26" stroke="#43708a" strokeWidth="4" fill="none"/></g>
    <path d="M92 176C70 40 150 6 215 6s145 34 123 170" fill="none" stroke="#7a4a1c" strokeWidth="13" strokeLinecap="round" opacity=".95"/>
    <path d="M62 168h306l-32 122a14 14 0 0 1-14 10H108a14 14 0 0 1-14-10z" fill="#c98a3c"/>
    <g stroke="#9c6424" strokeWidth="5" fill="none"><path d="M70 198h290M78 228h274M86 258h258"/><path d="M104 170l18 128M146 170l12 128M188 170l6 128M242 170l-6 128M284 170l-12 128M326 170l-18 128" strokeDasharray="18 12"/></g>
    <rect x="52" y="160" width="326" height="20" rx="10" fill="#7a4a1c"/>
    <path d="M192 214l23-14 23 14v26l-23 14-23-14z" fill="#d8321f"/><path d="M204 220l11-7 11 7v14l-11 7-11-7z" fill="#ffc83d"/>
    </svg>
  );
};

export default Basket;
