import { useEffect, useState } from "react";
import { DemoShell } from "./demo/shell";
import type { Catalog } from "./demo/types";

/**
 * The catalog pulls in every registry block (the heavy part of the
 * demo), so it loads as its own chunk after first paint: the shell —
 * hero, theme/locale switchers, search — renders immediately and the
 * catalog grid fills in when the chunk arrives.
 */
export default function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("./demo/catalog").then((mod) => {
      if (!cancelled) setCatalog(mod.catalog);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return <DemoShell catalog={catalog} />;
}
