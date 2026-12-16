import { writeFile } from "node:fs/promises";
import { exportMesh } from "sculta-3d";

const code = "part = box(2, 2, 1)";

const glb = await exportMesh(code, "glb", {
  strict: true
});

await writeFile("test-model.glb", glb);

console.log("Uspešan izvoz 3D modela!");
console.log("Veličina fajla:", glb.length, "bytes");
