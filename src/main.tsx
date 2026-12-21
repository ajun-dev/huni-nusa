import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HuniNusaApp } from "./App";
import "./index.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <HuniNusaApp />
    </StrictMode>,
  );
}
