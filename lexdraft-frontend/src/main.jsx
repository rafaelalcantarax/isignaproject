import React from "react";
import ReactDOM from "react-dom/client";
import AppRoutes from "./AppRoutes.jsx";
import "./index.css";

import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext.jsx";7
import { HelmetProvider } from "react-helmet-async";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
        <HelmetProvider>
          
      <AppRoutes />
      </HelmetProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 6000,
        }}
      />
    </ThemeProvider>
    
  </React.StrictMode>
);
