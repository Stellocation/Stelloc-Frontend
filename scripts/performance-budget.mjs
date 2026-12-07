import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { gzipSync } from "node:zlib";

const root = ".next/static";
if (!existsSync(root)) {
  console.error("Build artifacts missing. Run npm run build first.");
  process.exit(1);
}
function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}
const files = listFiles(root);
const js = files.filter(path => extname(path) === ".js");
const images = files.filter(path => /\.(png|jpg|jpeg|webp|avif|gif)$/i.test(path));
const jsBytes = js.reduce((sum, path) => sum + gzipSync(readFileSync(path)).length, 0);
const imageBytes = images.reduce((sum, path) => sum + statSync(path).size, 0);
const budgets = { jsGzip: 650 * 1024, images: 100 * 1024 };
console.log(JSON.stringify({ jsGzipBytes: jsBytes, imageBytes, budgets, countedFiles: { js: js.length, images: images.length } }, null, 2));
if (!js.length || jsBytes > budgets.jsGzip || imageBytes > budgets.images) {
  console.error("Performance budget exceeded or no JS assets present.");
  process.exitCode = 1;
}
