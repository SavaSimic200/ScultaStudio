const express = require("express");

const app = express();
const PORT = 3001;

app.use(express.json({ limit: "32kb" }));

let scultaEngine;

const formats = {
    glb: "model/gltf-binary",
    stl: "model/stl",
    obj: "text/plain",
    "3mf": "application/vnd.ms-3mfdocument",
    step: "application/step",
    stp: "application/step",
    png: "image/png",
    svg: "image/svg+xml"
};

function validateScript(script) {
    return (
        typeof script === "string" &&
        script.trim().length > 0 &&
        script.length <= 10000
    );
}

app.post("/api/generate", async (req, res) => {
    const script = req.body?.script;

    if (!validateScript(script)) {
        return res.status(400).json({
            error: "Neispravna ili prazna Sculta komanda."
        });
    }

    const session = scultaEngine.createSession();

    try {
        const observation = session.eval(script, {
            strict: true
        });

        if (!observation.ok) {
            return res.status(400).json({
                error: observation.text || "Greška u Sculta komandama."
            });
        }

        const glb = session.exportSceneBytes("glb");

        res.set("Content-Type", formats.glb);
        res.send(Buffer.from(glb));

    } catch (error) {
        console.error(error);

        res.status(400).json({
            error: error.message || "Greška pri generisanju."
        });

    } finally {
        session.free();
    }

});
    app.post("/api/parts", async (req, res) => {
    const script = req.body?.script;

    if (!validateScript(script)) {
        return res.status(400).json({
            error: "Invalid or empty Sculta command."
        });
    }

    const session = scultaEngine.createSession();

    try {
        const observation = session.eval(script, {
            strict: true
        });

        if (!observation.ok) {
            return res.status(400).json({
                error: observation.text || "Sculta evaluation failed."
            });
        }

        res.json({
            parts: observation.parts || {}
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            error: error.message || "Could not retrieve model parts."
        });

    } finally {
        session.free();
    }
});
app.post("/api/export", async (req, res) => {
    const script = req.body?.script;
    const format = req.body?.format?.toLowerCase();

    if (!validateScript(script)) {
        return res.status(400).json({
            error: "Neispravna ili prazna Sculta komanda."
        });
    }

    if (!formats[format]) {
        return res.status(400).json({
            error: "Izabrani format nije podržan."
        });
    }

    const session = scultaEngine.createSession();

    try {
        const observation = session.eval(script, {
            strict: true
        });

        if (!observation.ok) {
            return res.status(400).json({
                error: observation.text || "Greška u Sculta komandama."
            });
        }

        const data = session.exportSceneBytes(format);

        res.set({
            "Content-Type": formats[format],
            "Content-Disposition": `attachment; filename="sculta-model.${format}"`
        });

        res.send(Buffer.from(data));

    } catch (error) {
        console.error(error);

        res.status(400).json({
            error: error.message || "Izvoz modela nije uspeo."
        });

    } finally {
        session.free();
    }
});

async function start() {
    const { loadSculta } = await import("sculta-3d");

    scultaEngine = await loadSculta();

    app.listen(PORT, "127.0.0.1", () => {
        console.log(`Sculta Studio server radi na portu ${PORT}`);
    });
}

start().catch(error => {
    console.error("Sculta nije mogla da se pokrene:", error);
    process.exitCode = 1;
});
