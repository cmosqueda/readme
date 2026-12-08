import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Plugin } from "vite";

const metadataId = "virtual:portfolio-metadata";
const loadersId = "virtual:portfolio-body-loaders";
const bodyPrefix = "virtual:portfolio-body/";
const bodyIdPattern = /^virtual:portfolio-body\/(blogs|projects)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const collections = ["blogs", "projects", "experiences"] as const;

export function portfolioContent(): Plugin {
  let contentDir: string;
  let building: boolean;

  return {
    name: "portfolio-content",
    configResolved(config) {
      contentDir = path.join(config.root, "src", "content");
      building = config.command === "build";
    },
    resolveId(id) {
      if (id === metadataId || id === loadersId || bodyIdPattern.test(id)) return `\0${id}`;
    },
    load(id) {
      if (id.startsWith(`\0${bodyPrefix}`)) {
        const file = path.join(contentDir, `${id.slice(bodyPrefix.length + 1)}.md`);
        if (building) this.addWatchFile(file);
        const { data, content } = matter(readFileSync(file, "utf8"));
        return `export default ${JSON.stringify(data.draft === true ? "" : content)};`;
      }
      if (id !== `\0${metadataId}` && id !== `\0${loadersId}`) return;

      const metadata = [];
      const loaders = [];
      for (const collection of collections) {
        if (id === `\0${loadersId}` && collection === "experiences") continue;
        const dir = path.join(contentDir, collection);
        if (building) this.addWatchFile(dir);
        const entries = [];
        for (const name of readdirSync(dir).filter((file) => file.endsWith(".md")).sort()) {
          const file = path.join(dir, name);
          if (building) this.addWatchFile(file);
          const { data, content } = matter(readFileSync(file, "utf8"));
          if (data.draft === true) continue;
          const slug = name.slice(0, -3);
          const key = `${collection}/${slug}`;
          if (id === `\0${loadersId}`) {
            loaders.push(`[${JSON.stringify(key)}]: () => import(${JSON.stringify(bodyPrefix + key)})`);
          } else {
            entries.push({ slug, data, ...(collection === "experiences" ? { description: content.trim() } : {}) });
          }
        }
        metadata.push(`export const ${collection} = ${JSON.stringify(entries)};`);
      }
      return id === `\0${metadataId}` ? metadata.join("\n") : `export default {${loaders.join(",")}};`;
    },
    configureServer(server) {
      server.watcher.on("all", (event, file) => {
        if (!["add", "change", "unlink"].includes(event) || !file.endsWith(".md")) return;
        const [collection, name, ...rest] = path.relative(contentDir, file).split(path.sep);
        if (!name || rest.length || !collections.some((entry) => entry === collection)) return;

        for (const id of [metadataId, loadersId, `${bodyPrefix}${collection}/${name.slice(0, -3)}`]) {
          const module = server.moduleGraph.getModuleById(`\0${id}`);
          if (module) server.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}
