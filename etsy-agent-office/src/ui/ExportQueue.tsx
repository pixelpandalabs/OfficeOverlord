import type { ExportPackage } from "../domain/types";
import { ReviewControls } from "./ReviewControls";

interface ExportQueueProps {
  exports: ExportPackage[];
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ExportQueue({ exports, onApprove, onReject }: ExportQueueProps) {
  return (
    <section className="panel-section" aria-label="Export queue">
      <h2>Export Queue</h2>
      {exports.length === 0 ? (
        <p>No export packages yet.</p>
      ) : (
        <div className="export-list">
          {exports.map((pkg) => (
            <article className="export-card" key={pkg.id} aria-label={`Export package: ${pkg.listingData.title}`}>
              <h3>{pkg.listingData.title}</h3>
              <p>{pkg.listingData.description}</p>
              <p>
                <strong>Status:</strong> {pkg.status.replaceAll("_", " ")}
              </p>
              {pkg.status === "ready_for_review" ? (
                <ReviewControls
                  packageId={pkg.id}
                  packageTitle={pkg.listingData.title}
                  onApprove={onApprove}
                  onReject={onReject}
                />
              ) : (
                <p className="review-complete">Review recorded.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
