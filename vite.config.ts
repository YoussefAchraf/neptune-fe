import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// Dev/preview proxy:
//   /api/*      -> backend (et-be, :4000). The /api prefix is stripped, so /api/v1/hello -> <upstream>/v1/hello
//                  (same rewrite as docker/nginx/default.conf.template - keep them identical).
//   /socket.io  -> the backend; only used by the optional Realtime module.
//   other paths from a command-line client (task 028) -> <upstream>/v1/terminal/<path>: text screens for curl
//                  (same client rule as the nginx map in docker/nginx/default.conf.template - keep them identical).
// CSS: PostCSS (postcss.config.js) enables @custom-media breakpoints from src/styles/breakpoints.css.

/** Terminal version (task 028): curl / wget / HTTPie / xh / PowerShell or no User-Agent, not accepting text/html. */
const TERMINAL_AGENT = /curl|wget|httpie|xh\/|powershell/i;

export function isTerminalClient(userAgent = '', accept = ''): boolean {
  return !/text\/html/i.test(accept) && (userAgent === '' || TERMINAL_AGENT.test(userAgent));
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUpstream = env.VITE_BACKEND_UPSTREAM || 'http://localhost:4000';

  const proxy = {
    '/api': {
      target: backendUpstream,
      changeOrigin: true,
      rewrite: (requestPath: string): string => requestPath.replace(/^\/api/, ''),
    },
    '/socket.io': {
      target: backendUpstream,
      changeOrigin: true,
      ws: true,
    },
    // Everything else: proxied only for a terminal client; a browser falls through to Vite (bypass returns the URL).
    '^/(?!api/|socket\\.io/)': {
      target: backendUpstream,
      changeOrigin: true,
      xfwd: true,
      bypass: (req: { url?: string; headers: Record<string, string | string[] | undefined> }): string | undefined =>
        isTerminalClient(String(req.headers['user-agent'] ?? ''), String(req.headers['accept'] ?? '')) ? undefined : req.url,
      rewrite: (requestPath: string): string => `/v1/terminal${requestPath}`,
    },
  };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    css: {
      modules: {
        // Class names stay camelCase in CSS and are accessed as styles.someClass.
        localsConvention: 'camelCaseOnly',
      },
    },
    build: {
      sourcemap: 'hidden',
      rollupOptions: {
        output: {
          manualChunks(id: string): string | undefined {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/react-router')) return 'vendor-react';
            if (id.includes('/@tanstack/')) return 'vendor-query';
            return undefined;
          },
        },
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      proxy,
    },
    preview: {
      port: 3000,
      strictPort: true,
      proxy,
    },
  };
});
