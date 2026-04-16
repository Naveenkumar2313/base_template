# Parc Virtual Labs & Admin Dashboard

Parc Virtual Labs is a sophisticated software suite that unifies a Material Design-based React Admin Dashboard with interactive Virtual Laboratory experiences for Engineering and Computer Science disciplines.

This project goes beyond a generic admin template—it provides a fully functional, browser-based **Code Execution Environment** and detailed **Electronics Laboratories**, tightly integrated with an administrative interface.

## Table of Contents
- [Features](#features)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Core Modules](#core-modules)
- [Code Execution Engine](#code-execution-engine)
- [Installation & Setup](#installation--setup)
- [Available Scripts](#available-scripts)

---

## Features

- **Interactive Programming Lab:** Integrated Monaco Editor with an XTerm.js console for a full in-browser IDE experience. Supports **C, C++, Java, and Python**.
- **Data Visualization Integration:** Python execution natively supports Matplotlib, generating and rendering plots directly inside the web browser.
- **Electronics Labs:** Dedicated modules for Analog Electronics, Digital Electronics, and IoT.
- **Robust Admin Dashboard:** Includes UI layouts, charts (Echarts, Chart.js), fully functional apps (eCommerce, Scrum board, Event Calendar, Chat, Inbox), CRUD lists, Forms (validation, Rich text, Wizard), and responsive Map views.
- **State Management:** Fully integrated Redux for global application state management.
- **Theme & UI:** Beautiful, customizable, Material-UI (MUI v6) based theming with horizontal and vertical navigation options.

---

## System Architecture

The application is structured as a monolithic repository that simultaneously runs a frontend React application and a Python-based execution server.

- **Frontend:** Built with React 18, Vite, and MUI v6. The routing engine dynamically imports lab models such as the CS Dashboard (`CS/Dashboard.jsx`) which interfaces with Monaco and XTerm.js.
- **Backend (Code Execution Server):** A Flask-based (`server.py`) bridge. It interfaces with the **Piston API** for sandboxed, remote code execution (C, C++, Java, regular Python) and executes Matplotlib-based Python code **locally** to safely capture plot figures returning them as Base64 strings to the frontend terminal.

---

## Tech Stack

### Frontend
* **Core:** React 18, Vite, React-Router v6
* **UI Framework:** Material-UI (MUI) v6, Emotion
* **Text Editor:** `@monaco-editor/react`
* **Terminal:** `xterm.js`
* **Charts:** Chart.js, Echarts
* **State Management:** Redux (implied), React Context, Custom Hooks
* **Authentication:** Auth0, Firebase

### Backend (Execution Engine)
* **Server Framework:** Python 3, Flask, Flask-CORS
* **Execution APIs:** Remote execution via [Piston API](https://github.com/engineer-man/piston), local subprocessing for Matplotlib
* **Data Processing Libraries:** NumPy, Pandas, Matplotlib

---

## Core Modules

### 1. Computer Science Labs
Provides an environment directly accessible from the dashboard to write, compile, and run code.
- Pre-loaded code snippets and problem statements corresponding to standard university lab experiments (e.g., Tower of Hanoi, Infix to Postfix, Class Inheritance).
- Displays live standard output (`stdout`), standard error (`stderr`), and build errors directly within the browser's XTerm component.
- Supports providing interactive `stdin` and raw Command Line Arguments (specifically for Java).

### 2. Electronics Labs
Interactive engineering environments built natively into the UI:
- **Analog Electronics**
- **Digital Electronics**
- **IoT Lab**

### 3. Administrative Interface Components
A dense collection of ready-to-use business components:
- File Uploads, complex Form validations
- Data Tables with infinite scrolling and CRUD setups
- Dashboards with statistical visualizations

---

## Code Execution Engine
The Node server relies on `server.py` running in tandem. `server.py` listens by default on `http://localhost:5000` and provides endpoints like `/execute`, `/health`, and `/languages`.
- For standard C, C++, Java, and vanilla Python code, it securely brokers requests to `emkc.org/api/v2/piston`.
- For Python scripts containing visualizations (e.g., `import matplotlib`), the script execution is managed locally utilizing the host's Python execution runtime. Plots are rendered headlessly (`Agg` backend), encoded to `base64`, and sent back for download/view in the UI terminal structure.

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v16+ recommended)
- [Python 3.8+](https://www.python.org/downloads/)
- Python dependencies: `pip install flask flask-cors requests matplotlib numpy pandas`

### 1. Initialize the project
Clone the repository, then install NPM dependencies for the frontend application:
\`\`\`bash
npm install
\`\`\`

### 2. Start the Application
The `package.json` provides an easy, single-command run utility using `concurrently` that boots both Vite (frontend) and Flask (backend) on the same terminal:
\`\`\`bash
npm run dev
\`\`\`
The Web UI will be available at `http://localhost:5173` (by Vite default), and the code execution engine runs at `http://localhost:5000`.

---

## Available Scripts

In the project directory, you can run the following scripts:

- **\`npm run dev\`**: Starts both the Vite frontend and Python execution server concurrently.
- **\`npm run dev:frontend\`**: Runs only the Vite server.
- **\`npm run dev:backend\`**: Manually boots `server.py`.
- **\`npm run build\`**: Builds the React app for production to the `dist` folder via Vite.
- **\`npm run lint\`**: Runs ESLint configuration manually.
- **\`npm run preview\`**: Previews the production build locally.
- **\`npm run ghp\`**: Used exclusively for building and pushing the bundled application directly to GitHub Pages.
