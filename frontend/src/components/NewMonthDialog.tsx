import { money } from "../labels";
import Modal from "./Modal";

type NewMonthDialogProps = {
  spent: number;
  onConfirm: () => void;
  onClose: () => void;
};

const NewMonthDialog = ({ spent, onConfirm, onClose }: NewMonthDialogProps) => (
  <Modal title="Tbda chher jdid?" onClose={onClose}>
    <p>
      Sejjelti {money(spent)} dyal t9edya. Ila bditi menu jdid, l-7sab ghadi yrje3 l 0 w l-chher ghadi yebda mn
      lyoum.
    </p>
    <div className="actions">
      <button
        className="button"
        type="button"
        onClick={() => {
          onClose();
          onConfirm();
        }}
      >
        Bda chher jdid
      </button>
      <button className="button quiet" type="button" onClick={onClose}>
        Khlli li 3ndi
      </button>
    </div>
  </Modal>
);

export default NewMonthDialog;
