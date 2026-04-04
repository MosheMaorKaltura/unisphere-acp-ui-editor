import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import path from "path" // Import the path module

export default defineConfig({
  plugins: [viteSingleFile()],
  resolve: {
    alias: {
      // This tells Vite that "@" refers to your "src" folder
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    assetsInlineLimit: 100000000, 
  },
})
