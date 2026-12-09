import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import ClerkProviderGate from "./components/ClerkProviderGate.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ClerkProviderGate>
      <App />
    </ClerkProviderGate>
  </StrictMode>
);
