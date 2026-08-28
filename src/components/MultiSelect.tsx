import { useState, useRef, useId, useEffect, KeyboardEvent } from 'react';
import './MultiSelect.css';

export type Option = {
    id: string;
    label: string;
};

export interface MultiSelectProps {
    options: Option[];
    selectedIds: string[];
    onChange: (selectedIds: string[]) => void;
    placeholder?: string;
}

export function MultiSelect({
    options,
    selectedIds,
    onChange,
    placeholder = "Select options..."
}: MultiSelectProps) {
    // 1. Internal State
    const [isOpen, setIsOpen] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(-1);

    // 2. Refs & IDs
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listboxId = useId();

    // 3. Handle clicking outside the component to close it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Reset focus when closed
    useEffect(() => {
        if (!isOpen) setFocusedIndex(-1);
    }, [isOpen]);

    const toggleSelection = (optionId: string) => {
        const isSelected = selectedIds.includes(optionId);
        onChange(isSelected
            ? selectedIds.filter(id => id !== optionId)
            : [...selectedIds, optionId]
        );
    };

    // 4. Keyboard Accessibility Routing
    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (!isOpen) {
            // Open menu on Enter, Space, or ArrowDown
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                setIsOpen(true);
                setFocusedIndex(0);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setFocusedIndex(prev => (prev < options.length - 1 ? prev + 1 : 0));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setFocusedIndex(prev => (prev > 0 ? prev - 1 : options.length - 1));
                break;
            case 'Home':
                e.preventDefault();
                setFocusedIndex(0);
                break;
            case 'End':
                e.preventDefault();
                setFocusedIndex(options.length - 1);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (focusedIndex >= 0 && focusedIndex < options.length) {
                    toggleSelection(options[focusedIndex].id);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                triggerRef.current?.focus(); // Return focus to button
                break;
            case 'Tab':
                setIsOpen(false); // Let standard Tab behavior move focus away naturally
                break;
        }
    };

    const activeDescendantId = focusedIndex >= 0 ? `${listboxId}-option-${focusedIndex}` : undefined;

    // 5. Semantic HTML & ARIA Structure
    return (
        <div
            className="multi-select-container"
            ref={containerRef}
            onKeyDown={handleKeyDown}
        >
            <button
                ref={triggerRef}
                className="multi-select-trigger"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
                onClick={() => setIsOpen(!isOpen)}
            >
                {selectedIds.length > 0 ? `${selectedIds.length} selected` : placeholder}
            </button>

            {isOpen && (
                <ul
                    id={listboxId}
                    className="multi-select-listbox"
                    role="listbox"
                    aria-multiselectable="true"
                    aria-activedescendant={activeDescendantId}
                    tabIndex={-1}
                >
                    {options.map((option, index) => {
                        const isSelected = selectedIds.includes(option.id);
                        const isFocused = focusedIndex === index;

                        return (
                            <li
                                key={option.id}
                                id={`${listboxId}-option-${index}`}
                                className={`multi-select-option ${isFocused ? 'focused' : ''}`}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => toggleSelection(option.id)}
                            >
                                <div className="checkbox-custom" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                </div>
                                {option.label}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}