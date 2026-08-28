import { useState, useMemo } from 'react';
import { MultiSelect, type Option } from './components/MultiSelect';
import { SortableList } from './components/SortableList';
import { VirtualizedList } from './components/VirtualizedList';

const TECH_STACK: Option[] = [
  { id: 'react', label: 'React' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'node', label: 'Node.js' },
  { id: 'accessibility', label: 'W3C ARIA' },
  { id: 'css', label: 'Vanilla CSS' },
];

const INITIAL_TASKS = [
  "Write documentation",
  "Setup CI/CD pipeline",
  "Refactor components",
  "Update dependencies",
  "Run accessibility audit"
];

export default function App() {
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [tasks, setTasks] = useState<string[]>(INITIAL_TASKS);

  // Generate 10,000 dummy items for the virtualized list
  const massiveList = useMemo(() => {
    return Array.from({ length: 10000 }, (_, i) => `User Record #${i + 1}`);
  }, []);

  return (
    <main style={{ width: '100%', maxWidth: '600px', padding: '40px 20px' }}>
      <h2>1. Accessible Dropdown</h2>
      <MultiSelect
        options={TECH_STACK}
        selectedIds={selectedTech}
        onChange={setSelectedTech}
      />

      <div style={{ marginBottom: '12px', fontSize: '0.85rem', color: '#4b5563' }}>
        <strong>Output:</strong> {' '}
        {selectedTech.length > 0
          ? TECH_STACK
            .filter(option => selectedTech.includes(option.id))
            .map(option => option.label)
            .join(', ')
          : 'Nothing selected'}
      </div>

      <h2 style={{ marginTop: '3rem' }}>2. Accessible Sortable List</h2>
      <SortableList
        items={tasks}
        onReorder={setTasks}
      />

      <h2 style={{ marginTop: '3rem', marginBottom: '1rem' }}>
        3. Virtualized Long List (10,000 items)
      </h2>
      <VirtualizedList
        items={massiveList}
        itemHeight={35}
        containerHeight={350}
      />
    </main>
  );
}