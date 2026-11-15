import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { CONFIG } from './src/config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * index.html gets its static contact fallback (shown only if the app has not
 * mounted within 8s) and its default canonical/og URLs from src/config.js,
 * so CONFIG stays the single source of these values.
 */
function automkHtml(siteUrl) {
  const c = CONFIG.contact;
  const phones = c.phones
    .map(p => `<a href="tel:${esc(p.tel)}">${esc(p.display)}</a>`)
    .join('<span aria-hidden="true"> · </span>');
  const wa = c.whatsapp
    ? `<p><a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}" rel="noopener">WhatsApp</a></p>`
    : '';
  const address = c.address ? `<p>${esc(c.address)}</p>` : '';
  const fallback = `<div id="boot-fallback" hidden>
  <p class="bf-name">${esc(CONFIG.brand.name)}</p>
  <p>Faqja nuk u ngarkua plotësisht. Na kontaktoni drejtpërdrejt:<br><span lang="en">The page did not load completely. Contact us directly:</span></p>
  <p class="bf-phones">${phones}</p>
  ${wa}
  ${address}
  <p><a href="/">Provo përsëri · <span lang="en">Try again</span></a></p>
</div>`;
  return {
    name: 'automk-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace('<!--BOOT_FALLBACK-->', fallback)
          .replaceAll('%SITE_URL%', esc(siteUrl));
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || 'https://automk-three.vercel.app').replace(/\/+$/, '');
  return {
    plugins: [react(), automkHtml(siteUrl)],
    server: {
      port: 5174,
      strictPort: true,
      proxy: { '/api': 'http://localhost:3000' }
    },
    build: {
      target: 'es2020',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            query: ['@tanstack/react-query', 'react-helmet-async'],
            gsap: ['gsap', 'gsap/ScrollTrigger', '@gsap/react']
          }
        }
      }
    }
  };
});
