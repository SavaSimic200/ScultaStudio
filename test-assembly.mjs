import { loadSculta } from "sculta-3d";

const engine = await loadSculta();
const session = engine.createSession();

const script = `
units("mm")

base = box(40, 30, 5, z0=0)

shaft = cyl(2, 10, z0=5)
`;

try {
    const result = session.eval(script, {
        strict: true
    });

    console.log("EVALUATION:", result.ok);
    console.log("SCULTA RESULT:");
    console.log(result.text);
    console.log("PART NAMES:");
    console.log(Object.keys(result.parts || {}));

    const formats = [
        "glb", "stl", "obj", "3mf",
        "step", "stp", "png", "svg"
    ];

    console.log("\nSCENE EXPORT TEST:");

    for (const format of formats) {
        try {
            const data = session.exportSceneBytes(format);
            const bytes = Buffer.from(data);

            console.log(
                `${format.toUpperCase()}: ${bytes.length} bytes`
            );
        } catch (error) {
            console.log(
                `${format.toUpperCase()}: ERROR - ${error.message}`
            );
        }
    }

    const glb = Buffer.from(session.exportSceneBytes());

    if (glb.toString("ascii", 0, 4) === "glTF") {
        const jsonLength = glb.readUInt32LE(12);
        const json = JSON.parse(
            glb.subarray(20, 20 + jsonLength).toString("utf8").trim()
        );

        console.log("\nGLB SCENE NODES:");
        console.log(json.nodes.map(node => node.name));
    }

} finally {
    session.free();
}