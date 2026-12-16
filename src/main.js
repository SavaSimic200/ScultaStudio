import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import "./style.css";

// -----------------------------------------
// DOM ELEMENTS
// -----------------------------------------

const viewport = document.getElementById("viewport");
const commandInput = document.getElementById("commandInput");
const generateButton = document.getElementById("generateButton");
const downloadButton = document.getElementById("downloadButton");
const exportFormat = document.getElementById("exportFormat");
const resetViewButton = document.getElementById("resetViewButton");
const statusElement = document.getElementById("status");
const emptyState = document.getElementById("emptyState");

const captureButton = document.getElementById("captureButton");
const captureBackground = document.getElementById("captureBackground");
const captureResolution = document.getElementById("captureResolution");
const hideGridCheckbox = document.getElementById("hideGrid");

const languageSelect = document.getElementById("languageSelect");

// Parts Manager
const partsList = document.getElementById("partsList");
const partsCount = document.getElementById("partsCount");
const partDetails = document.getElementById("partDetails");
const partDetailsTitle = document.getElementById("partDetailsTitle");
const partDimensions = document.getElementById("partDimensions");
const partVolume = document.getElementById("partVolume");
const partSurfaceArea = document.getElementById("partSurfaceArea");
const partGeometryStatus = document.getElementById("partGeometryStatus");

// -----------------------------------------
// TRANSLATIONS
// -----------------------------------------

const translations = {
    en: {
        engineReady: "ENGINE READY",
        commandEditor: "01 / COMMAND EDITOR",
        commandLabel: "3D Model Commands",
        commandHint: "Enter Sculta commands to create or modify geometry. Press Ctrl + Enter to generate.",
        generateModel: "GENERATE 3D MODEL",
        exportFormat: "Export Format",
        saveModel: "SAVE MODEL",
        commandExamples: "COMMAND EXAMPLES",
        cuboid: "Cuboid",
        sphere: "Sphere",
        cylinder: "Cylinder",
        sidebarFooter: "SCULTA ENGINE · LOCAL WORKSPACE",

        viewportTitle: "02 / 3D VIEWPORT",
        resetView: "RESET VIEW",
        workspaceTitle: "3D WORKSPACE",
        workspaceHint: "Generate a model to display it here.",

        saveModelImage: "Save model image",
        takePhoto: "TAKE PHOTO",
        imageResolution: "Image Resolution",
        imageBackground: "Image Background",
        darkBackground: "Dark",
        whiteBackground: "White",
        transparentBackground: "Transparent",
        hideGrid: "Hide Grid",

        readyStatus: "Ready to generate.",
        viewportControls: "ROTATE · ZOOM · PAN",

        enterCommand: "Enter a Sculta command.",
        generatingModel: "Generating model...",
        generationFailed: "Model generation failed.",
        modelGenerated: "Model generated successfully.",
        modelLoadFailed: "Error loading the 3D model.",

        preparingExport: "Preparing {format} file...",
        exportFailed: "Model export failed.",
        modelSaved: "Model saved in {format} format.",

        unknownResolution: "Unknown image resolution.",
        unknownBackground: "Unknown background.",
        preparingImage: "Preparing {resolution} image...",
        pngCreationFailed: "PNG image creation failed.",
        imageSaved: "Image saved in {resolution} resolution.",
        photoFailed: "An error occurred while taking the screenshot.",

        partsManager: "PARTS MANAGER",
        noParts: "No parts generated yet.",
        dimensions: "Dimensions",
        volume: "Volume",
        surfaceArea: "Surface Area",
        geometryStatus: "Geometry",
        watertight: "Watertight",
        notWatertight: "Not watertight",
        partsLoadFailed: "Model generated, but part information could not be loaded.",
        partMoved: "{part} moved. Position saved in Sculta commands."
    },

    sr: {
        engineReady: "POGON SPREMAN",
        commandEditor: "01 / UREĐIVAČ KOMANDI",
        commandLabel: "Komande za 3D model",
        commandHint: "Unesi Sculta komande za kreiranje ili izmenu geometrije. Pritisni Ctrl + Enter za generisanje.",
        generateModel: "GENERŠI 3D MODEL",
        exportFormat: "Format za izvoz",
        saveModel: "SAČUVAJ MODEL",
        commandExamples: "PRIMERI KOMANDI",
        cuboid: "Kvadar",
        sphere: "Lopta",
        cylinder: "Cilindar",
        sidebarFooter: "SCULTA ENGINE · LOKALNO OKRUŽENJE",

        viewportTitle: "02 / 3D PRIKAZ",
        resetView: "RESETUJ POGLED",
        workspaceTitle: "3D RADNI PROSTOR",
        workspaceHint: "Generiši model da bi se prikazao ovde.",

        saveModelImage: "Sačuvaj sliku modela",
        takePhoto: "SLIKAJ",
        imageResolution: "Rezolucija slike",
        imageBackground: "Pozadina slike",
        darkBackground: "Tamna",
        whiteBackground: "Bela",
        transparentBackground: "Providna",
        hideGrid: "Sakrij mrežu",

        readyStatus: "Spremno za generisanje.",
        viewportControls: "ROTIRANJE · ZOOM · POMERANJE",

        enterCommand: "Unesi Sculta komandu.",
        generatingModel: "Generisanje modela...",
        generationFailed: "Generisanje modela nije uspelo.",
        modelGenerated: "Model je uspešno generisan.",
        modelLoadFailed: "Greška pri učitavanju 3D modela.",

        preparingExport: "Priprema {format} fajla...",
        exportFailed: "Izvoz modela nije uspeo.",
        modelSaved: "Model je sačuvan u {format} formatu.",

        unknownResolution: "Nepoznata rezolucija slike.",
        unknownBackground: "Nepoznata pozadina.",
        preparingImage: "Priprema slike u {resolution} rezoluciji...",
        pngCreationFailed: "Pravljenje PNG slike nije uspelo.",
        imageSaved: "Slika je sačuvana u {resolution} rezoluciji.",
        photoFailed: "Došlo je do greške prilikom fotografisanja.",

        partsManager: "UPRAVLJANJE DELOVIMA",
        noParts: "Još nema generisanih delova.",
        dimensions: "Dimenzije",
        volume: "Zapremina",
        surfaceArea: "Površina",
        geometryStatus: "Geometrija",
        watertight: "Zatvorena geometrija",
        notWatertight: "Nije zatvorena geometrija",
        partsLoadFailed: "Model je generisan, ali podaci o delovima nisu učitani.",
        partMoved: "Deo {part} je pomeren. Položaj je sačuvan u Sculta komandama."
    }
};

// -----------------------------------------
// LANGUAGE SETTINGS
// -----------------------------------------

let currentLanguage = "en";

try {
    const savedLanguage = localStorage.getItem("sculta-language");

    if (savedLanguage && translations[savedLanguage]) {
        currentLanguage = savedLanguage;
    }
} catch (error) {
    console.warn("Language preference could not be loaded.", error);
}

let currentStatusKey = "readyStatus";
let currentStatusValues = {};
let currentStatusText = null;

function translate(key, values = {}) {
    const languageDictionary = translations[currentLanguage];

    const template =
        languageDictionary[key] ??
        translations.en[key] ??
        key;

    return template.replace(/\{(\w+)\}/g, (match, name) => {
        return values[name] ?? match;
    });
}

function setStatus(key, values = {}) {
    currentStatusKey = key;
    currentStatusValues = values;
    currentStatusText = null;

    statusElement.textContent = translate(key, values);
}

function setStatusText(message) {
    currentStatusKey = null;
    currentStatusText = String(message);
    currentStatusValues = {};

    statusElement.textContent = currentStatusText;
}

function applyLanguage(language) {
    if (!translations[language]) {
        language = "en";
    }

    currentLanguage = language;
    document.documentElement.lang = language;

    if (languageSelect) {
        languageSelect.value = language;
    }

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;

        if (key) {
            element.textContent = translate(key);
        }
    });

    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
        const key = element.dataset.i18nTitle;

        if (key) {
            element.title = translate(key);
        }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
        const key = element.dataset.i18nAria;

        if (key) {
            element.setAttribute("aria-label", translate(key));
        }
    });

    if (currentStatusKey) {
        statusElement.textContent = translate(
            currentStatusKey,
            currentStatusValues
        );
    } else if (currentStatusText !== null) {
        statusElement.textContent = currentStatusText;
    }
}

if (languageSelect) {
    applyLanguage(currentLanguage);

    languageSelect.addEventListener("change", () => {
        const selectedLanguage = languageSelect.value;

        applyLanguage(selectedLanguage);
        renderParts(currentParts);

        try {
            localStorage.setItem("sculta-language", selectedLanguage);
        } catch (error) {
            console.warn("Language preference could not be saved.", error);
        }
    });
} else {
    console.error("Language selector was not found.");
}

// -----------------------------------------
// THREE.JS SCENE
// -----------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color("#101722");

const camera = new THREE.PerspectiveCamera(
    45,
    viewport.clientWidth / viewport.clientHeight,
    0.01,
    1000
);

camera.position.set(5, 4, 6);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(viewport.clientWidth, viewport.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

// Mouse-based movement gizmo.
const transformControls = new TransformControls(
    camera,
    renderer.domElement
);

transformControls.setMode("translate");
transformControls.setSpace("world");
transformControls.setSize(0.85);

const transformHelper = transformControls.getHelper();
scene.add(transformHelper);

transformControls.addEventListener("dragging-changed", (event) => {
    controls.enabled = !event.value;

    if (event.value) {
        transformInteractionOccurred = true;
    }
});

transformControls.addEventListener("mouseDown", () => {
    if (!transformControls.object || !selectedPartName) {
        return;
    }

    dragStartPosition = new THREE.Vector3();
    transformControls.object.getWorldPosition(dragStartPosition);

    dragStartPartName = selectedPartName;
});

transformControls.addEventListener("mouseUp", () => {
    void commitPartMove();
});

scene.add(new THREE.HemisphereLight("#ffffff", "#34445b", 2));

const light = new THREE.DirectionalLight("#ffffff", 3);
light.position.set(5, 8, 6);
scene.add(light);

const grid = new THREE.GridHelper(20, 20, "#506078", "#29364a");
grid.material.transparent = true;
grid.material.opacity = 0.45;
scene.add(grid);

const loader = new GLTFLoader();

let currentModel = null;
let currentBlob = null;
let isCapturing = false;

// Parts data
let currentParts = {};
let selectedPartName = null;
let currentUnit = "";

const partObjects = new Map();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let pointerDownPosition = null;
let transformInteractionOccurred = false;
let dragStartPosition = null;
let dragStartPartName = null;

// -----------------------------------------
// PARTS MANAGER
// -----------------------------------------

function extractUnit(script) {
    const match = script.match(
        /\bunits\s*\(\s*["']([^"']+)["']\s*\)/i
    );

    return match ? match[1].trim() : "";
}

function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "-";
    }

    return new Intl.NumberFormat(
        currentLanguage === "sr" ? "sr-RS" : "en-US",
        {
            maximumFractionDigits: 3
        }
    ).format(number);
}

function formatDimensions(size) {
    if (!Array.isArray(size) || size.length !== 3) {
        return "-";
    }

    const dimensions = size.map(formatNumber).join(" × ");

    return currentUnit
        ? `${dimensions} ${currentUnit}`
        : dimensions;
}

function formatVolume(value) {
    if (value === undefined || value === null) {
        return "-";
    }

    const unit = currentUnit ? ` ${currentUnit}³` : "";

    return `${formatNumber(value)}${unit}`;
}

function formatSurfaceArea(value) {
    if (value === undefined || value === null) {
        return "-";
    }

    const unit = currentUnit ? ` ${currentUnit}²` : "";

    return `${formatNumber(value)}${unit}`;
}

function updatePartDetails(name) {
    const part = currentParts[name];

    if (!part) {
        partDetails.hidden = true;
        return;
    }

    partDetails.hidden = false;

    partDetailsTitle.textContent = name;
    partDimensions.textContent = formatDimensions(part.size);
    partVolume.textContent = formatVolume(part.volume);
    partSurfaceArea.textContent = formatSurfaceArea(part.surface_area);

    partGeometryStatus.textContent = part.watertight
        ? translate("watertight")
        : translate("notWatertight");
}

function renderParts(parts) {
    currentParts = parts && typeof parts === "object"
        ? parts
        : {};

    const names = Object.keys(currentParts);

    partsList.replaceChildren();
    partsCount.textContent = String(names.length);

    if (names.length === 0) {
        selectedPartName = null;
        partDetails.hidden = true;

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "parts-empty";
        emptyMessage.textContent = translate("noParts");

        partsList.appendChild(emptyMessage);
        return;
    }

    if (!names.includes(selectedPartName)) {
        selectedPartName = names[0];
    }

    names.forEach((name) => {
        const part = currentParts[name];

        const button = document.createElement("button");
        button.type = "button";
        button.className = "part-item";

        if (name === selectedPartName) {
            button.classList.add("active");
        }

        button.setAttribute(
            "aria-pressed",
            String(name === selectedPartName)
        );

        const nameElement = document.createElement("span");
        nameElement.className = "part-item-name";
        nameElement.textContent = name;

        const sizeElement = document.createElement("span");
        sizeElement.className = "part-item-size";
        sizeElement.textContent = formatDimensions(part.size);

        button.append(nameElement, sizeElement);

        button.addEventListener("click", () => {
            selectPart(name);
        });

        partsList.appendChild(button);
    });

    updatePartDetails(selectedPartName);
}

function rebuildPartObjects() {
    partObjects.clear();

    if (!currentModel) {
        return;
    }

    currentModel.traverse((object) => {
        if (
            Object.prototype.hasOwnProperty.call(currentParts, object.name) &&
            !partObjects.has(object.name)
        ) {
            partObjects.set(object.name, object);
        }
    });
}

function selectPart(name) {
    if (!Object.prototype.hasOwnProperty.call(currentParts, name)) {
        return;
    }

    selectedPartName = name;

    renderParts(currentParts);

    const object = partObjects.get(name);

    if (object) {
        transformControls.attach(object);
    } else {
        transformControls.detach();
    }
}

function formatMoveValue(value) {
    const rounded = Math.abs(value) < 0.000001
        ? 0
        : Number(value.toFixed(6));

    return String(rounded);
}

async function commitPartMove() {
    const partName = dragStartPartName;
    const startPosition = dragStartPosition;
    const object = transformControls.object;

    dragStartPartName = null;
    dragStartPosition = null;

    if (!partName || !startPosition || !object) {
        return;
    }

    const endPosition = new THREE.Vector3();
    object.getWorldPosition(endPosition);

    const delta = endPosition.sub(startPosition);

    if (
        Math.abs(delta.x) < 0.000001 &&
        Math.abs(delta.y) < 0.000001 &&
        Math.abs(delta.z) < 0.000001
    ) {
        return;
    }

    const moveCommand =
        `${partName} = ${partName} | move(` +
        `${formatMoveValue(delta.x)}, ` +
        `${formatMoveValue(delta.y)}, ` +
        `${formatMoveValue(delta.z)})`;

    const existingScript = commandInput.value.trimEnd();

    commandInput.value =
        `${existingScript}\n\n${moveCommand}\n`;

    const updated = await loadParts(commandInput.value.trim());

    if (updated) {
        setStatus("partMoved", { part: partName });
    }
}

async function loadParts(script) {
    try {
        const response = await fetch("/api/parts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ script })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.error || translate("partsLoadFailed")
            );
        }

        currentUnit = extractUnit(script);

        renderParts(result.parts || {});
        rebuildPartObjects();

        if (selectedPartName && partObjects.has(selectedPartName)) {
            transformControls.attach(partObjects.get(selectedPartName));
        } else {
            transformControls.detach();
        }

        return true;

    } catch (error) {
        console.error("Parts Manager error:", error);

        currentParts = {};
        currentUnit = "";
        selectedPartName = null;

        renderParts({});

        setStatus("partsLoadFailed");
        transformControls.detach();

        return false;
    }
}

// -----------------------------------------
// MODEL MANAGEMENT
// -----------------------------------------

function disposeModel(object) {
    object.traverse((child) => {
        if (child.geometry) {
            child.geometry.dispose();
        }

        if (child.material) {
            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

            materials.forEach((material) => {
                Object.values(material).forEach((value) => {
                    if (value && value.isTexture) {
                        value.dispose();
                    }
                });

                material.dispose();
            });
        }
    });
}

function focusModel(object) {
    object.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(object);
    const center = bounds.getCenter(new THREE.Vector3());
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());

    const radius = Math.max(sphere.radius, 0.5);

    camera.position.set(
        center.x + radius * 2.8,
        center.y + radius * 2,
        center.z + radius * 3.2
    );

    camera.near = Math.max(radius / 100, 0.001);
    camera.far = radius * 100;
    camera.updateProjectionMatrix();

    controls.target.copy(center);
    controls.update();
}

// -----------------------------------------
// GENERATE MODEL
// -----------------------------------------

async function generateModel() {
    const script = commandInput.value.trim();

    if (!script) {
        setStatus("enterCommand");
        return;
    }

    generateButton.disabled = true;
    downloadButton.disabled = true;
    captureButton.disabled = true;

    setStatus("generatingModel");

    try {
        const response = await fetch("/api/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ script })
        });

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));

            throw new Error(
                result.error || translate("generationFailed")
            );
        }

        const blob = await response.blob();
        const buffer = await blob.arrayBuffer();

        loader.parse(
            buffer,
            "",
            async (gltf) => {
                transformControls.detach();
                partObjects.clear();
                selectedPartName = null;

                if (currentModel) {
                    scene.remove(currentModel);
                    disposeModel(currentModel);
                }

                currentModel = gltf.scene;
                scene.add(currentModel);

                focusModel(currentModel);

                currentBlob = blob;

                downloadButton.disabled = false;
                captureButton.disabled = false;

                emptyState.classList.add("hidden");

                setStatus("modelGenerated");

                generateButton.disabled = false;

                // Load information about all Sculta parts.
                await loadParts(script);
            },
            (error) => {
                console.error(error);

                setStatus("modelLoadFailed");

                generateButton.disabled = false;
                captureButton.disabled = !currentModel;
                downloadButton.disabled = !currentModel;
            }
        );

    } catch (error) {
        console.error(error);

        setStatusText(error.message || translate("generationFailed"));

        generateButton.disabled = false;
        captureButton.disabled = !currentModel;
        downloadButton.disabled = !currentModel;
    }
}

// -----------------------------------------
// EXPORT MODEL
// -----------------------------------------

async function downloadModel() {
    const script = commandInput.value.trim();
    const format = exportFormat.value;

    if (!script) {
        setStatus("enterCommand");
        return;
    }

    downloadButton.disabled = true;

    setStatus("preparingExport", {
        format: format.toUpperCase()
    });

    try {
        const response = await fetch("/api/export", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                script,
                format
            })
        });

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));

            throw new Error(
                result.error || translate("exportFailed")
            );
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `sculta-model.${format}`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        setStatus("modelSaved", {
            format: format.toUpperCase()
        });

    } catch (error) {
        console.error(error);
        setStatusText(error.message);

    } finally {
        downloadButton.disabled = !currentModel;
    }
}

// -----------------------------------------
// SCREENSHOT / CAMERA
// -----------------------------------------

async function captureImage() {
    if (!currentModel || isCapturing) {
        return;
    }

    const resolutions = {
        "1080": {
            width: 1920,
            height: 1080,
            label: "1080p"
        },
        "2k": {
            width: 2560,
            height: 1440,
            label: "2K"
        },
        "4k": {
            width: 3840,
            height: 2160,
            label: "4K"
        }
    };

    const resolution = resolutions[captureResolution.value];

    if (!resolution) {
        setStatus("unknownResolution");
        return;
    }

    const backgroundModes = {
        dark: "#101722",
        white: "#ffffff",
        transparent: null
    };

    const selectedBackground = captureBackground.value;

    if (!(selectedBackground in backgroundModes)) {
        setStatus("unknownBackground");
        return;
    }

    const previousSize = renderer.getSize(new THREE.Vector2());
    const previousPixelRatio = renderer.getPixelRatio();
    const previousAspect = camera.aspect;

    const previousBackground = scene.background;
    const previousClearColor = renderer.getClearColor(new THREE.Color());
    const previousClearAlpha = renderer.getClearAlpha();
    const previousGridVisibility = grid.visible;
    const previousTransformHelperVisibility = transformHelper.visible;

    const backgroundColor = backgroundModes[selectedBackground];

    isCapturing = true;
    captureButton.disabled = true;

    setStatus("preparingImage", {
        resolution: resolution.label
    });

    try {
        controls.update();

        grid.visible = !hideGridCheckbox.checked;
        transformHelper.visible = false;

        if (backgroundColor === null) {
            scene.background = null;
            renderer.setClearColor(0x000000, 0);
        } else {
            scene.background = new THREE.Color(backgroundColor);
            renderer.setClearColor(backgroundColor, 1);
        }

        camera.aspect = resolution.width / resolution.height;
        camera.updateProjectionMatrix();

        renderer.setPixelRatio(1);
        renderer.setSize(
            resolution.width,
            resolution.height,
            false
        );

        renderer.render(scene, camera);

        const blob = await new Promise((resolve) => {
            renderer.domElement.toBlob(resolve, "image/png");
        });

        if (!blob) {
            throw new Error(translate("pngCreationFailed"));
        }

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download =
            `sculta-model-${resolution.label.toLowerCase()}.png`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        setStatus("imageSaved", {
            resolution: resolution.label
        });

    } catch (error) {
        console.error(error);

        setStatusText(
            error.message || translate("photoFailed")
        );

    } finally {
        scene.background = previousBackground;
        grid.visible = previousGridVisibility;
        transformHelper.visible = previousTransformHelperVisibility;

        renderer.setClearColor(
            previousClearColor,
            previousClearAlpha
        );

        renderer.setPixelRatio(previousPixelRatio);

        renderer.setSize(
            previousSize.x,
            previousSize.y,
            false
        );

        camera.aspect = previousAspect;
        camera.updateProjectionMatrix();

        isCapturing = false;
        captureButton.disabled = !currentModel;

        renderer.render(scene, camera);
    }
}

// -----------------------------------------
// VIEW CONTROLS
// -----------------------------------------

function resetView() {
    if (currentModel) {
        focusModel(currentModel);
    } else {
        camera.position.set(5, 4, 6);
        controls.target.set(0, 0, 0);
        controls.update();
    }
}

// -----------------------------------------
// EVENT LISTENERS
// -----------------------------------------

renderer.domElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
        return;
    }

    pointerDownPosition = {
        x: event.clientX,
        y: event.clientY
    };
});

renderer.domElement.addEventListener("pointerup", (event) => {
    if (!pointerDownPosition) {
        return;
    }

    const distance = Math.hypot(
        event.clientX - pointerDownPosition.x,
        event.clientY - pointerDownPosition.y
    );

    pointerDownPosition = null;

    if (distance > 5 || transformInteractionOccurred) {
        transformInteractionOccurred = false;
        return;
    }

    if (!currentModel) {
        return;
    }

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObject(currentModel, true);
    let object = intersections.length > 0
        ? intersections[0].object
        : null;

    let clickedPartName = null;

    while (object && object !== currentModel) {
        if (partObjects.get(object.name) === object) {
            clickedPartName = object.name;
            break;
        }

        object = object.parent;
    }

    if (clickedPartName) {
        selectPart(clickedPartName);
    }
});

generateButton.addEventListener("click", generateModel);
downloadButton.addEventListener("click", downloadModel);
resetViewButton.addEventListener("click", resetView);
captureButton.addEventListener("click", captureImage);

commandInput.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") {
        generateModel();
    }
});

document.querySelectorAll(".example-button").forEach((button) => {
    button.addEventListener("click", () => {
        commandInput.value = button.dataset.command;
    });
});

window.addEventListener("resize", () => {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});

// -----------------------------------------
// ANIMATION LOOP
// -----------------------------------------

function animate() {
    requestAnimationFrame(animate);

    if (!isCapturing) {
        controls.update();
        renderer.render(scene, camera);
    }
}

animate();

generateModel();
