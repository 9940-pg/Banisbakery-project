import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel/serverless';
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: 'server',      // because you have dynamic content
  adapter: vercel(),     // Vercel serverless adapter

  integrations: [react()],
  
  vite: {
    plugins: [tailwindcss()],
  },

  // 🚫 Disable the Astro Dev Toolbar completely
  devToolbar: {
    enabled: false,
  },
});
