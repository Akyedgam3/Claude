import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), tailwind()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: { output: { manualChunks: {
      three: ["three", "@react-three/fiber", "@react-three/drei"],
      firebase: ["firebase/app", "firebase/auth", "firebase/firestore"],
      motion: ["framer-motion"],
    } } },
  },
});
