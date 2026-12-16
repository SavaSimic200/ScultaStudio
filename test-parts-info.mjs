import { loadSculta } from "sculta-3d";

const engine = await loadSculta();
const session = engine.createSession();

try {
    const result = session.eval(`
        units("mm")
        base = box(40, 30, 5)
        shaft = cyl(2, 10, z0=5)
    `, { strict: true });

    console.log("PARTS:");
    console.dir(result.parts, { depth: 5 });

} finally {
    session.free();
}