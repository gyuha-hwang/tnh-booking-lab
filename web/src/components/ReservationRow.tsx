import { Reservation } from '../api';
import { messages } from '../copy/messages';

interface Props {
  reservation: Reservation;
  onCancel: (id: string) => void;
}

export function ReservationRow({ reservation: r, onCancel }: Props) {
  return (
    <tr data-testid={`row-${r.id}`}>
      <td>{r.slot.replace('T', ' ')}</td>
      <td>{r.patientName}</td>
      <td>{r.clinic} · {r.doctor}</td>
      <td>{messages.status[r.status]}</td>
      <td>
        {r.cancellable && (
          <button type="button" onClick={() => onCancel(r.id)}>
            {messages.cancelButton}
          </button>
        )}
      </td>
    </tr>
  );
}
