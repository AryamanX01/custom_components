import { useState, UIEvent, useMemo, useRef, KeyboardEvent, useId } from 'react';
import './VirtualizedList.css';

export interface VirtualizedListProps {
    items: string[];
    itemHeight: number;
    containerHeight: number;
}

export function VirtualizedList({ items, itemHeight, containerHeight }: VirtualizedListProps) {
    const [scrollTop, setScrollTop] = useState(0);
    const [focusedIndex, setFocusedIndex] = useState(-1);

    const containerRef = useRef<HTMLDivElement>(null);
    const listboxId = useId();

    // --- VIRTUALIZATION MATH ---
    const totalHeight = items.length * itemHeight;
    const visibleItemCount = Math.ceil(containerHeight / itemHeight);
    const startIndex = Math.floor(scrollTop / itemHeight);
    const overscan = 2;
    const startNode = Math.max(0, startIndex - overscan);
    const endNode = Math.min(items.length, startIndex + visibleItemCount + overscan);

    const visibleItems = useMemo(() => {
        return items.slice(startNode, endNode).map((item, index) => {
            const absoluteIndex = startNode + index;
            return { item, absoluteIndex };
        });
    }, [items, startNode, endNode]);

    // --- SCROLL EVENTS ---
    const handleScroll = (e: UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    // --- KEYBOARD & AUTO-SCROLL LOGIC ---
    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        let nextIndex = focusedIndex;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                nextIndex = Math.min(focusedIndex + 1, items.length - 1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                nextIndex = Math.max(focusedIndex - 1, 0);
                break;
            case 'Home':
                e.preventDefault();
                nextIndex = 0;
                break;
            case 'End':
                e.preventDefault();
                nextIndex = items.length - 1;
                break;
            default:
                return; // Let other keys behave normally
        }

        setFocusedIndex(nextIndex);

        // Auto-scroll logic: keep the focused item perfectly in view
        if (containerRef.current) {
            const itemTop = nextIndex * itemHeight;
            const itemBottom = itemTop + itemHeight;
            const scrollBoxTop = containerRef.current.scrollTop;
            const scrollBoxBottom = scrollBoxTop + containerHeight;

            if (itemTop < scrollBoxTop) {
                // If the item is above our current view, push scrollbar up
                containerRef.current.scrollTop = itemTop;
            } else if (itemBottom > scrollBoxBottom) {
                // If the item is below our current view, push scrollbar down
                containerRef.current.scrollTop = itemBottom - containerHeight;
            }
        }
    };

    const activeDescendantId = focusedIndex >= 0 ? `${listboxId}-opt-${focusedIndex}` : undefined;

    return (
        <div
            ref={containerRef}
            className="virtual-list-container"
            style={{ height: `${containerHeight}px` }}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            // ARIA: Make it focusable and define it as a listbox
            tabIndex={0}
            role="listbox"
            aria-label="Virtualized list of users"
            aria-activedescendant={activeDescendantId}
        >
            <div style={{ height: `${totalHeight}px`, position: 'relative' }}>

                {visibleItems.map(({ item, absoluteIndex }) => {
                    const isFocused = focusedIndex === absoluteIndex;

                    return (
                        <div
                            key={absoluteIndex}
                            id={`${listboxId}-opt-${absoluteIndex}`}
                            className={`virtual-list-item ${isFocused ? 'focused' : ''}`}
                            style={{
                                position: 'absolute',
                                top: `${absoluteIndex * itemHeight}px`,
                                height: `${itemHeight}px`,
                                width: '100%'
                            }}
                            // ARIA: The "Lie" that keeps screen readers accurate
                            role="option"
                            aria-selected={isFocused}
                            aria-setsize={items.length}
                            aria-posinset={absoluteIndex + 1}
                            onClick={() => setFocusedIndex(absoluteIndex)}
                        >
                            {item}
                        </div>
                    );
                })}

            </div>
        </div>
    );
}