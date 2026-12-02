import { defineConfig, loadEnv } from "vite";

const SITE_URL_TOKEN = "%SITE_URL%";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.VITE_SITE_URL ?? "").trim().replace(/\/+$/, "");

  return {
    plugins: [
      {
        name: "trivia-royale-site-url",
        configResolved(config) {
          if (command === "build" && siteUrl === "") {
            config.logger.warn(
              "VITE_SITE_URL is not set. Social preview URLs stay relative; set it to the public origin before deploying."
            );
          }
        },
        transformIndexHtml: {
          order: "pre",
          handler(html) {
            return html.replaceAll(SITE_URL_TOKEN, siteUrl);
          }
        }
      }
    ],
    server: {
      host: "0.0.0.0",
      port: 5175,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:3002",
          changeOrigin: true
        }
      }
    },
    preview: {
      host: "0.0.0.0",
      port: 5175
    }
  };
});
