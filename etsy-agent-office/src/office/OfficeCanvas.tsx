import { useEffect, useRef } from "react";
import type { OfficeSnapshot } from "../domain/types";
import type Phaser from "phaser";
import type { OfficeScene } from "./OfficeScene";

interface OfficeCanvasProps {
  snapshot: OfficeSnapshot;
}

export function OfficeCanvas({ snapshot }: OfficeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<OfficeScene | null>(null);
  const latestSnapshotRef = useRef(snapshot);

  latestSnapshotRef.current = snapshot;

  useEffect(() => {
    if (!containerRef.current || gameRef.current || isJsdom()) {
      return;
    }

    let disposed = false;

    void (async () => {
      const [{ default: PhaserRuntime }, { OfficeScene }] = await Promise.all([
        import("phaser"),
        import("./OfficeScene")
      ]);

      if (disposed || !containerRef.current) {
        return;
      }

      const scene = new OfficeScene(latestSnapshotRef.current);
      sceneRef.current = scene;
      gameRef.current = new PhaserRuntime.Game({
        type: PhaserRuntime.AUTO,
        parent: containerRef.current,
        width: 960,
        height: 540,
        backgroundColor: "#dce5d3",
        scene,
        scale: {
          mode: PhaserRuntime.Scale.FIT,
          autoCenter: PhaserRuntime.Scale.CENTER_BOTH
        }
      });
    })();

    return () => {
      disposed = true;
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.updateSnapshot(snapshot);
  }, [snapshot]);

  return <div ref={containerRef} className="office-canvas" data-testid="office-canvas" />;
}

function isJsdom(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent.includes("jsdom");
}
