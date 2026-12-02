// Used only during "npm run build" to turn the public page into plain HTML
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export function render(initialServices) {
  return renderToString(
    <StrictMode>
      <App initialServices={initialServices} />
    </StrictMode>
  );
}
