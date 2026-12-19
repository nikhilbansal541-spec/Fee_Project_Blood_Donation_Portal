import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { CityProvider } from "./context/CityContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <CityProvider>
      <App />
    </CityProvider>
  </ThemeProvider>
);
