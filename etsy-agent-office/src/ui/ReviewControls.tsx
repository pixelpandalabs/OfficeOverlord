import { useState } from "react";

interface ReviewControlsProps {
  packageId: string;
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ReviewControls({ packageId, onApprove, onReject }: ReviewControlsProps) {
  const [note, setNote] = useState("");

  return (
    <div className="review-controls">
      <label>
        Review note
        <textarea value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="review-actions">
        <button onClick={() => onApprove(packageId, note)}>Approve</button>
        <button onClick={() => onReject(packageId, note)}>Reject</button>
      </div>
    </div>
  );
}
