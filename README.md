<div align="center">

<img src="./assets/logo.svg" alt="Divide & Conquer Max Subarray Logo" width="76" height="76" />

# Divide & Conquer — Maximum Subarray Visualizer

**An interactive, step-by-step recursion tree visualizer for the Maximum Subarray Problem ($O(n \log n)$).**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://divide-conquer-max-subarray-visualizer.vercel.app)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](./js/app.js)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](./index.html)
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)](./js/renderer.js)
[![Time Complexity](https://img.shields.io/badge/Time-O(n%20log%20n)-4f46e5?style=for-the-badge)](#how-the-algorithm-works)

[Live Demo](https://divide-conquer-max-subarray-visualizer.vercel.app) · [Features](#-features) · [How It Works](#-how-the-algorithm-works) · [Controls](#-controls--shortcuts) · [Run Locally](#-running-locally)

</div>

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| **🌳 Interactive Recursion Tree** | Dynamically builds and renders the full binary recursion tree on an HTML5 Canvas with auto-sized nodes and smooth edge routing. |
| **⏯️ Step-by-Step Playback** | Walk forward or backward through every **Divide**, **Base Case**, and **Merge** event using the toolbar or keyboard arrows. |
| **🔀 Cross-Subarray Junction Pills** | Displays Left (`L`), Right (`R`), and Crossing (`C`) subarray sums directly along edges and arrow junctions as each subproblem resolves. |
| **🔍 Smart Zoom & Auto-Fit** | Automatically scales the tree to fit your viewport, with manual zoom (`40%`–`160%`) and one-click `Fit` controls. |
| **⚡ Custom Array Input** | Test any comma-separated list of positive, negative, or zero integers (up to 14 elements) and watch the tree rebuild instantly. |

---

## 🧠 How the Algorithm Works

The **Divide & Conquer** approach solves the Maximum Subarray Problem in $O(n \log n)$ time and $O(\log n)$ recursion stack space by splitting the array at `mid = Math.floor((lo + hi) / 2)` and comparing three candidates at every merge step:

```mermaid
flowchart TD
    A["Array [lo .. hi]"] --> B{"lo == hi?"}
    B -- Yes --> C["Base Case: return arr[lo]"]
    B -- No --> D["Divide at mid"]
    D --> E["Left Subarray [lo .. mid]"]
    D --> F["Right Subarray [mid+1 .. hi]"]
    D --> G["Cross Subarray (spanning mid)"]
    E --> H["Merge: max(L, R, C)"]
    F --> H
    G --> H
```

1. **Divide**: Split `[lo, hi]` into left `[lo, mid]` and right `[mid + 1, hi]` halves until single-element base cases are reached.
2. **Conquer (Base Case)**: A single element `a[lo]` has a maximum subarray sum equal to itself.
3. **Combine (Merge)**: Compute `computeCrossSum` by scanning outward from `mid` (leftward for `leftBest`, rightward for `rightBest`) and pick `max(L, R, C)` as the winning sum.

### 🎨 Visual Legend

| Color / Badge | Meaning |
| :--- | :--- |
| 🟣 **Indigo** | Root node & Crossing (`C`) subarray sum winner |
| 🟢 **Emerald** | Left recursion branch (`L`) |
| 🟡 **Amber** | Right recursion branch (`R`) |
| **`C` Pill** | Cross-subarray sum rendered at the parent-child junction |

---

## ⌨️ Controls & Shortcuts

- **Run Custom Array**: Enter comma-separated integers in `[ ]` and press `Enter` or click **Run**.
- **Step Navigation**: Use **First**, **Prev**, **Next**, **Last** buttons—or press `←` and `→` arrow keys anywhere outside the input box.
- **Canvas Zoom**: Click `-`, `+`, or **Fit** to adjust the tree scale.

---

## 📁 Project Structure

```text
divide-conquer-max-subarray-visualizer/
├── index.html          # Semantic HTML5 layout, SEO metadata, and Tailwind UI
├── site.webmanifest    # Web app manifest
├── robots.txt          # Search engine crawler directives
├── sitemap.xml         # XML sitemap for indexing
├── vercel.json         # Static hosting headers and caching rules
├── assets/
│   └── logo.svg        # Custom vector logo & favicon
├── css/
│   └── styles.css      # Dot-grid background & custom scrollbar styles
└── js/
    ├── algorithm.js    # Tree builder, computeCrossSum, and step generator
    ├── renderer.js     # HTML5 Canvas layout engine, edges, pills & node styling
    └── app.js          # State management, DOM bindings, keyboard & zoom controls
```

---

## 🚀 Running Locally

Because the scripts use native ES Modules (`type="module"`), serve the project over a local HTTP server:

```bash
# Python 3
python3 -m http.server 8080

# Or Node.js
npx serve .
```

Then open **`http://localhost:8080`** in your browser.

---

<div align="center">
Built with Vanilla JavaScript, HTML5 Canvas, and Tailwind CSS.
</div>
