const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const sourceDirectory = path.join(projectRoot, "src");
const outputDirectory = path.join(projectRoot, "dist");

fs.mkdirSync(outputDirectory, { recursive: true });

for (const fileName of ["hello.js", "add.js"]) {
  fs.copyFileSync(
    path.join(sourceDirectory, fileName),
    path.join(outputDirectory, fileName)
  );
}