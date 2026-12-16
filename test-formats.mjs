import { loadSculta } from "sculta-3d";

const engine = await loadSculta();

for (const format of ["glb", "stl", "obj", "3mf", "step"]) {
    const session = engine.createSession();

    try {
        session.eval("part = box(2, 2, 2)", {
            strict: true
        });

        const data = session.exportSceneBytes(format);

        console.log(`${format.toUpperCase()}: OK (${data.length} bytes)`);
    } catch (error) {
        console.log(`${format.toUpperCase()}: GREŠKA - ${error.message}`);
    } finally {
        session.free();
    }
}
