import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { RosterProvider } from "./context/RosterContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <RosterProvider>
        <App />
      </RosterProvider>
    </BrowserRouter>
  </React.StrictMode>
);