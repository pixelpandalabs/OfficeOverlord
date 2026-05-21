import type { ExportPackage } from "../domain/types";
import { ReviewControls } from "./ReviewControls";

interface ExportQueueProps {
  exports: ExportPackage[];
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ExportQueue({ exports, onApprove, onReject }: ExportQueueProps) {
  const readyForReview = exports.filter((pkg) => pkg.status === "ready_for_review");
  const reviewed = exports.filter((pkg) => pkg.status !== "ready_for_review");

  return (
    <section className="panel-section" aria-label="Export queue">
      <h2>Export Queue</h2>
      {exports.length === 0 ? (
        <p>No export packages yet.</p>
      ) : (
        <>
          <h3>Needs Review</h3>
          {readyForReview.length === 0 ? (
            <p>No packages waiting for review.</p>
          ) : (
            <div className="export-list">
              {readyForReview.map((pkg) => (
                <article className="export-card" key={pkg.id} aria-label={`Export package: ${pkg.listingData.title}`}>
                  <h3>{pkg.listingData.title}</h3>
                  <p>{pkg.listingData.description}</p>
                  <p>
                    <strong>Status:</strong> {pkg.status.replaceAll("_", " ")}
                  </p>
                <ReviewControls
                  packageId={pkg.id}
                  packageTitle={pkg.listingData.title}
                  onApprove={onApprove}
                  onReject={onReject}
                />
                </article>
              ))}
            </div>
          )}
          {reviewed.length > 0 ? (
            <>
              <h3>Reviewed Packages</h3>
              <div className="export-list reviewed-list">
                {reviewed.map((pkg) => (
                  <article className="export-card" key={pkg.id} aria-label={`Reviewed package: ${pkg.listingData.title}`}>
                    <h3>{pkg.listingData.title}</h3>
                    <p>
                      <strong>Status:</strong> {pkg.status.replaceAll("_", " ")}
                    </p>
                    <p className="review-complete">Review recorded.</p>
                  </article>
                ))}
              </div>
            </>
          ) : null}
        </>
      )}
    </section>
  );
}
