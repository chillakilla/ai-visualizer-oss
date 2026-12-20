import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { unzipSync, zipSync } from "fflate";

const PROJECT_ROOT = process.cwd();
const FIXED_MTIME = new Date("1980-01-01T00:00:00.000Z");

const RELEASE_FILES = [
  "manifest.json",
  "LICENSE",
  "THIRD_PARTY_NOTICES.txt",
  "BRAND.md",
  "popup.html",
  "popup.css",
  "dist/background.js",
  "dist/content.js",
  "dist/popup.js",
  "icons/icon-16.png",
  "icons/icon-32.png",
  "icons/icon-48.png",
  "icons/icon-128.png",
  "_locales/en/messages.json",
  "_locales/ko/messages.json",
];

async function readJson(path) {
  return JSON.parse(await readFile(join(PROJECT_ROOT, path), "utf8"));
}

const [packageJson, manifest] = await Promise.all([
  readJson("package.json"),
  readJson("manifest.json"),
]);

if (packageJson.version !== manifest.version) {
  throw new Error(
    `Version mismatch: package.json=${packageJson.version}, manifest.json=${manifest.version}`,
  );
}

const entries = Object.fromEntries(
  await Promise.all(
    RELEASE_FILES.map(async (path) => {
      const content = await readFile(join(PROJECT_ROOT, path));

      return [path, [new Uint8Array(content), { mtime: FIXED_MTIME }]];
    }),
  ),
);

const archive = zipSync(entries, { level: 9 });
const unpackedEntries = unzipSync(archive);
const packagedFiles = Object.keys(unpackedEntries).sort();
const expectedFiles = [...RELEASE_FILES].sort();

if (JSON.stringify(packagedFiles) !== JSON.stringify(expectedFiles)) {
  throw new Error("Release archive contents did not match the expected file list.");
}

const mismatchedFiles = RELEASE_FILES.filter((path) => {
  const source = entries[path][0];
  const packaged = unpackedEntries[path];

  return (
    source.length !== packaged.length ||
    source.some((byte, index) => byte !== packaged[index])
  );
});

if (mismatchedFiles.length > 0) {
  throw new Error(
    `Release archive contents did not match the source files: ${mismatchedFiles.join(
      ", ",
    )}`,
  );
}

const outputName = `ai-visualizer-${manifest.version}.zip`;

await writeFile(join(PROJECT_ROOT, outputName), archive);

console.log(
  `Created and verified ${outputName} (${RELEASE_FILES.length} files)`,
);
