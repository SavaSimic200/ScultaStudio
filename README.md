# ScultaStudio

ScultaStudio is a local, browser-based 3D modeling workspace powered by the Sculta 3D engine and Three.js. It lets users create models through Sculta commands, inspect and move individual parts, and export models or images.

> **Current release status:** ScultaStudio currently runs locally through Node.js and a web browser. It is not yet packaged as a standalone Windows installer (`.exe`).

## 1. What You Need

- Windows 10 or Windows 11.
- Node.js installed (npm is included with Node.js).
- A modern browser such as Microsoft Edge, Google Chrome, or Firefox.
- An internet connection for installing project dependencies for the first time.

## 2. Get the Project

Place or extract the `ScultaStudio` project folder somewhere on your computer, for example:

```text
C:\Users\YourName\Desktop\ScultaStudio
```

Open PowerShell in that folder. One way is to open the folder in File Explorer, click the address bar, type `powershell`, and press Enter.

## 3. Install Dependencies

Run this command in PowerShell:

```powershell
npm.cmd install
```

This installs the packages listed in `package.json`. You normally only need to do this once per project copy, or again after dependencies have changed.

## 4. Start ScultaStudio

The current development setup uses two processes: an Express backend and a Vite frontend. Start each one in a separate PowerShell window.

### 4.1 Start the backend

In the first PowerShell window, from the project folder, run:

```powershell
node .\server.cjs
```

Keep this window open. The backend receives Sculta commands, generates the 3D model, provides part information, and handles exports.

### 4.2 Start the frontend

Open a second PowerShell window in the same project folder and run:

```powershell
npm.cmd run dev
```

Keep this window open as well. Vite serves the application interface locally.

### 4.3 Open the application

Open this address in your browser:

<http://127.0.0.1:5173>

ScultaStudio should now be available in the browser.

## 5. Create a 3D Model

1. Enter Sculta commands in the **Command Editor**.
2. Click **Generate 3D Model**, or press **Ctrl + Enter** while the command editor is focused.
3. The generated model appears in the **3D Viewport**.

Example command script:

```text
units("mm")

base = box(40, 30, 5)
shaft = cyl(2, 20, z0=5)
top = cyl(8, 4, z0=25)
```

This example creates three named parts: `base`, `shaft`, and `top`.

## 6. Select and Move Parts

The **Parts Manager** lists the parts detected in the generated model.

- Select a part by clicking its name in the Parts Manager.
- You can also select a part by clicking it directly in the 3D Viewport.
- The transform gizmo appears on the selected part.
- Drag the gizmo to move the selected part.
- After a move, the corresponding Sculta movement command is added to the command editor.

The Parts Manager also displays available geometric information for a selected part, including dimensions, volume, surface area, and watertight status.

## 7. Navigate the 3D Viewport

The viewport supports the following mouse controls:

- **Rotate:** hold the left mouse button and drag.
- **Zoom:** use the mouse wheel.
- **Pan:** hold the right mouse button and drag.
- **Move a selected part:** drag the transform gizmo displayed on the selected part.

Use **Reset View** to reposition the camera so the model is in view.

## 8. Export a Model

1. Choose a format in the **Export Format** selector.
2. Click **Save Model**.
3. The browser downloads the exported file.

The application currently exposes these export formats:

- GLB
- STL
- OBJ
- 3MF
- STEP
- STP
- PNG
- SVG

The exact availability of a format depends on the installed Sculta engine version and the backend implementation.

## 9. Capture a Model Image

Use the camera controls in the viewport to save an image of the current model.

Available image resolutions:

- 1080p
- 2K
- 4K

Available backgrounds:

- Dark
- White
- Transparent

You can also choose whether the grid is visible in the captured image. Images are saved as PNG files.

## 10. Change the Interface Language

ScultaStudio supports English and Serbian interface text. Choose the preferred language using the language selector. The selected language is stored in the browser when local storage is available.

## 11. Stop the Application

To stop ScultaStudio:

1. Go to the backend PowerShell window and press **Ctrl + C**.
2. Go to the frontend PowerShell window and press **Ctrl + C**.

Both processes must be stopped separately.

To use ScultaStudio again, repeat the startup steps in Section 4. You do not need to run `npm.cmd install` every time.

## 12. Project Architecture

ScultaStudio has three main parts:

### Frontend

- HTML and CSS provide the application interface.
- JavaScript manages the interface and user interactions.
- Three.js displays and manipulates the 3D scene.
- Vite serves the frontend during development.

### Backend

- Node.js runs the backend server.
- Express provides the local API used by the frontend.

### 3D modeling engine

- The Sculta 3D engine interprets modeling commands, creates geometry, provides part information, and produces supported exports.

### Main API endpoints

- `POST /api/generate` — generates a 3D model.
- `POST /api/parts` — returns information about model parts.
- `POST /api/export` — exports a model in the requested format.

## 13. Troubleshooting

**The browser cannot connect to the application**

- Check that the frontend process is still running in its PowerShell window.
- Check that you opened <http://127.0.0.1:5173>.

**Model generation or export fails**

- Check that the backend process is still running.
- Check the backend PowerShell window for error messages.
- Check that the commands entered in the editor use valid Sculta syntax.

**A dependency or package cannot be found**

- Open PowerShell in the project folder.
- Run `npm.cmd install` again.

## 14. Windows Desktop Installer

The current version is a local web application that runs using Node.js, Express, Vite, and a browser. It is not currently distributed as a one-click Windows setup program. To install it like a conventional desktop application, a separate desktop packaging step (for example, creating an installer) still needs to be implemented.

## Project Goal

The goal of ScultaStudio is to provide a practical command-based 3D modeling environment with part selection, transformation, geometry inspection, visualization, and export capabilities.
