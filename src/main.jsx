import { StrictMode, Suspense, lazy } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";

import App from "./App.jsx";

// Admin is downloaded only when someone opens /admin
const Admin = lazy(() => import("./Admin.jsx"));

const path = window.location.pathname.replace(/\/+$/, "");
const isAdmin = path === "/admin" || path.startsWith("/admin/");
const container = document.getElementById("root");

if (isAdmin) {
  createRoot(container).render(
    <StrictMode>
      <Suspense fallback={<p>Loading…</p>}>
        <Admin />
      </Suspense>
    </StrictMode>
  );
} else {
  // Services saved into the page at build time (see prerender.js)
  const saved = document.getElementById("initial-services");
  const page = (
    <StrictMode>
      <App initialServices={saved ? JSON.parse(saved.textContent) : []} />
    </StrictMode>
  );

  if (container.hasChildNodes()) {
    hydrateRoot(container, page);
  } else {
    createRoot(container).render(page);
  }
}
