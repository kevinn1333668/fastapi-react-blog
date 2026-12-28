import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/app/styles/index.css";
import "yet-another-react-lightbox/styles.css";
import App from "@/app/App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="min-h-screen bg-stone-200">
      <App />
    </div>
  </StrictMode>
);
