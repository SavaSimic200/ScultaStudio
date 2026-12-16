import { evalPipe } from "sculta-3d";

const observation = await evalPipe(
  "part = box(2, 2, 1)",
  { strict: true }
);

console.log("Sculta radi!");
console.log(JSON.stringify(observation, null, 2));
