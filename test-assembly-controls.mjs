import { loadSculta } from "sculta-3d";

const engine = await loadSculta();
const session = engine.createSession();

try {
    const first = session.eval(`
        units("mm")
        base = box(40, 30, 5, z0=0)
        shaft = cyl(2, 10, z0=5)
    `, { strict: true });

    console.log("INITIAL:");
    console.log(first.text);

    const moved = session.eval(`
        shaft = shaft | move(5, 0, 0)
    `, { strict: true });

    console.log("\nAFTER MOVING SHAFT:");
    console.log(moved.text);

    const deleted = session.eval(`
        del("shaft")
    `, { strict: true });

    console.log("\nAFTER REMOVING SHAFT:");
    console.log(deleted.text);

} finally {
    session.free();
}