import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

function normalizeBasePath(basePath) {
  if (!basePath) {
    return "/";
  }

  return basePath.endsWith("/") ? basePath : `${basePath}/`;
}

function resolveBasePath() {
  // GitHub Pages project sites are served from /<repo-name>/.
  if (process.env.BASE_PATH) {
    return normalizeBasePath(process.env.BASE_PATH);
  }

  if (process.env.GITHUB_ACTIONS === "true") {
    const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];
    if (repositoryName) {
      return `/${repositoryName}/`;
    }
  }

  return "/";
}

export default defineConfig({
  plugins: [svelte()],
  base: resolveBasePath(),
});
