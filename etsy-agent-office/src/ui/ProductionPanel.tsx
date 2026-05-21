import { useState } from "react";
import type { ProductionExport } from "../domain/productionExports";

interface ProductionPanelProps {
  productionExports: ProductionExport[];
}

export function ProductionPanel({ productionExports }: ProductionPanelProps) {
  const [hasGeneratedExports, setHasGeneratedExports] = useState(false);

  return (
    <section className="panel-section production-panel" aria-label="Production exports">
      <div className="section-heading-row">
        <div>
          <h2>Production</h2>
          <p>Approved packages ready for manual Etsy prep.</p>
        </div>
        <button
          className="secondary-action"
          disabled={productionExports.length === 0}
          onClick={() => setHasGeneratedExports(true)}
        >
          Export Approved Packages
        </button>
      </div>
      {productionExports.length === 0 ? (
        <p>No approved packages are ready for export yet.</p>
      ) : (
        <>
          <p>
            {productionExports.length} approved package{productionExports.length === 1 ? "" : "s"} ready.
          </p>
          {hasGeneratedExports ? (
            <div className="production-export-list">
              {productionExports.map((productionExport) => (
                <article
                  className="export-card production-export-card"
                  key={productionExport.packageId}
                  aria-label={`Production export: ${productionExport.title}`}
                >
                  <h3>{productionExport.title}</h3>
                  <p>Folder name: {productionExport.fileBaseName}</p>
                  <label>
                    manifest.md for {productionExport.title}
                    <textarea readOnly value={productionExport.manifest} />
                  </label>
                  <label>
                    listing.json for {productionExport.title}
                    <textarea readOnly value={productionExport.listingJson} />
                  </label>
                </article>
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
