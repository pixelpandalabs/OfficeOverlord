import { useState } from "react";

interface ReviewControlsProps {
  packageId: string;
  packageTitle: string;
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ReviewControls({ packageId, packageTitle, onApprove, onReject }: ReviewControlsProps) {
  const [note, setNote] = useState("");

  return (
    <div className="review-controls">
      <label>
        Review note for {packageTitle}
        <textarea value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="review-actions">
        <button aria-label={`Approve ${packageTitle}`} onClick={() => onApprove(packageId, note)}>Approve</button>
        <button aria-label={`Reject ${packageTitle}`} onClick={() => onReject(packageId, note)}>Reject</button>
      </div>
    </div>
  );
}
