import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { I18nProvider } from "./lib/i18n";
import { AuthProvider } from "./lib/auth";
import { DataProvider } from "./lib/data";
import { CartProvider } from "./lib/cart";
import { ToastProvider } from "./components/ui";
import "./index.css";

// GitHub Pages لا يدعم مسارات SPA → HashRouter عند VITE_HASH
const Router = import.meta.env.VITE_HASH ? HashRouter : BrowserRouter;
createRoot(document.getElementById("root")!).render(
  <StrictMode><Router><I18nProvider><AuthProvider><DataProvider><CartProvider><ToastProvider><MotionConfig reducedMotion="user"><App /></MotionConfig></ToastProvider></CartProvider></DataProvider></AuthProvider></I18nProvider></Router></StrictMode>
);
