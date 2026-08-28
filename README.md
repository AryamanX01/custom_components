# Accessible UI Primitives

A collection of complex, highly interactive UI components built completely from scratch in React and TypeScript. This project focuses strictly on **W3C ARIA specifications**, keyboard accessibility, and performance optimization—without relying on any external component libraries.

## Deployed Link

** [View Live Demo](https://aryamanx01.github.io/custom_components/)**

##  Components Built

### 1. Multi-Select Dropdown
A fully accessible dropdown menu that manages virtual focus without moving the actual browser focus.
* **Accessibility:** Uses `aria-activedescendant` for seamless screen-reader navigation.
* **Interactions:** Full keyboard support (`Space`/`Enter` to toggle, `Arrows` to navigate, `Escape` to close).
  

### 2. Sortable List (Drag & Drop)
A reorderable list that supports both native mouse dragging and strict keyboard manipulation.
* **Accessibility:** Implements an `aria-live` region to announce grab/drop/move events directly to screen readers.
* **Mouse:** HTML5 Drag and Drop API with visual drop-target indicators.
* **Keyboard:** Press `Space` to grab, `Up/Down` arrows to reorder, and `Space` to drop.

### 3. Virtualized Long List
A highly performant list designed to render 10,000+ items without lagging the DOM.
* **Performance:** Calculates scroll positions mathematically to only render the ~10 nodes visible on the screen.
* **Accessibility:** Injects W3C "ARIA lies" (`aria-setsize` and `aria-posinset`) so screen readers correctly identify the list as having 10,000 items, despite only 10 existing in the DOM.
* **Auto-Scroll:** Custom mathematical keyboard logic pushes the scrollbar down automatically as the user arrows through the list.

## 🛠️ Tech Stack
* **Framework:** React 18
* **Language:** TypeScript
* **Styling:** Vanilla CSS (Custom Blue/Green Gradient Theme)
* **Build Tool:** Vite
* **Deployment:** GitHub Actions -> GitHub Pages
