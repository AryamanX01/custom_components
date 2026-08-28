import { useState, KeyboardEvent, DragEvent } from 'react';
import './SortableList.css';

export interface SortableListProps {
    items: string[];
    onReorder: (newItems: string[]) => void;
}

export function SortableList({ items, onReorder }: SortableListProps) {
    // State for KEYBOARD drag
    const [grabbedIndex, setGrabbedIndex] = useState<number | null>(null);
    const [announcement, setAnnouncement] = useState('');

    // State for MOUSE drag
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

    // ==========================================
    // 1. KEYBOARD LOGIC (Unchanged)
    // ==========================================
    const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const isGrabbed = grabbedIndex === index;

        switch (e.key) {
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (isGrabbed) {
                    setGrabbedIndex(null);
                    setAnnouncement(`Dropped ${items[index]} at position ${index + 1} of ${items.length}.`);
                } else {
                    setGrabbedIndex(index);
                    setAnnouncement(`Grabbed ${items[index]} at position ${index + 1} of ${items.length}. Use up and down arrows to change position, spacebar to drop.`);
                }
                break;
            case 'ArrowUp':
                if (isGrabbed) {
                    e.preventDefault();
                    if (index > 0) {
                        const newItems = [...items];
                        [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
                        onReorder(newItems);
                        setGrabbedIndex(index - 1);
                        setAnnouncement(`Moved ${items[index]} to position ${index}.`);
                    }
                }
                break;
            case 'ArrowDown':
                if (isGrabbed) {
                    e.preventDefault();
                    if (index < items.length - 1) {
                        const newItems = [...items];
                        [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
                        onReorder(newItems);
                        setGrabbedIndex(index + 1);
                        setAnnouncement(`Moved ${items[index]} to position ${index + 2}.`);
                    }
                }
                break;
            case 'Escape':
                if (isGrabbed) {
                    e.preventDefault();
                    setGrabbedIndex(null);
                    setAnnouncement(`Drag cancelled. ${items[index]} left at position ${index + 1}.`);
                }
                break;
        }
    };

    // ==========================================
    // 2. MOUSE DRAG & DROP LOGIC (New)
    // ==========================================
    const handleDragStart = (e: DragEvent<HTMLLIElement>, index: number) => {
        setDraggedIndex(index);
        // Required for Firefox
        e.dataTransfer.effectAllowed = 'move';
        // A slight delay prevents the dragging visual from immediately vanishing
        setTimeout(() => setDraggedIndex(index), 0);
    };

    const handleDragOver = (e: DragEvent<HTMLLIElement>, index: number) => {
        e.preventDefault(); // You MUST prevent default to allow a drop
        e.dataTransfer.dropEffect = 'move';
        if (draggedIndex === null || draggedIndex === index) return;
        setDropTargetIndex(index);
    };

    const handleDragLeave = (e: DragEvent<HTMLLIElement>) => {
        e.preventDefault();
        setDropTargetIndex(null);
    };

    const handleDrop = (e: DragEvent<HTMLLIElement>, index: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) {
            setDraggedIndex(null);
            setDropTargetIndex(null);
            return;
        }

        // Splice the array to move the item
        const newItems = [...items];
        const [draggedItem] = newItems.splice(draggedIndex, 1);
        newItems.splice(index, 0, draggedItem);

        onReorder(newItems);

        // Clean up state
        setDraggedIndex(null);
        setDropTargetIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDropTargetIndex(null);
    };

    // ==========================================
    // RENDER
    // ==========================================
    return (
        <div className="sortable-list-container">
            <div aria-live="assertive" className="visually-hidden">
                {announcement}
            </div>

            <ul className="sortable-list">
                {items.map((item, index) => {
                    const isKeyboardGrabbed = grabbedIndex === index;
                    const isMouseDragged = draggedIndex === index;
                    const isDropTarget = dropTargetIndex === index;

                    let dynamicClasses = '';
                    if (isKeyboardGrabbed) dynamicClasses += ' keyboard-grabbed';
                    if (isMouseDragged) dynamicClasses += ' mouse-dragged';
                    if (isDropTarget) dynamicClasses += ' drop-target';

                    return (
                        <li
                            key={item}
                            className={`sortable-item ${dynamicClasses}`}
                            // Add HTML5 Drag attributes to the entire row
                            draggable={!isKeyboardGrabbed} // Disable mouse drag if using keyboard
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, index)}
                            onDragEnd={handleDragEnd}
                        >
                            {item}
                            <button
                                type="button"
                                className="drag-handle"
                                aria-label={`Reorder ${item}. ${isKeyboardGrabbed ? 'Currently grabbed.' : 'Press Space to grab.'}`}
                                aria-pressed={isKeyboardGrabbed}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="9" cy="12" r="1" /><circle cx="9" cy="5" r="1" /><circle cx="9" cy="19" r="1" />
                                    <circle cx="15" cy="12" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="19" r="1" />
                                </svg>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}