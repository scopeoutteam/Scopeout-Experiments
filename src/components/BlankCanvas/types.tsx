export interface BlockItem {
    id: string;
    name: string;
    description: string;
    category: string; // e.g., 'Quick Access', 'Workspaces', 'Integrations'
    icon?: React.ReactNode;
    group?: string; // For sub-grouping like 'Code', 'Analytics', etc.
}