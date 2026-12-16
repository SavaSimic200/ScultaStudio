import { loadSculta } from "sculta-3d";

const engine = await loadSculta();

for (const format of ["png", "svg", "stp"]) {
    const session = engine.createSession();

    try {
        session.eval("part = box(2, 2, 2)", { strict: true });

        const data = session.exportSceneBytes(format);

        console.log(`${format.toUpperCase()}: RADI (${data.length} bytes)`);
    } catch (error) {
        console.log(`${format.toUpperCase()}: NE RADI - ${error.message}`);
    } finally {
        session.free();
    }
}
