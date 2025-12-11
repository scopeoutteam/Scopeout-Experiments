import { Node } from '@xyflow/react';

export interface QuickActionResult {
    isQuickAction: boolean;
    action: 'color' | 'text' | 'size' | 'position' | 'delete' | 'none';
    value: any;
    confidence: number;
    reasoning: string;
}

/**
 * Classify if a prompt is a quick action that can be executed immediately
 */
export async function classifyQuickAction(
    prompt: string,
    selectedElements: any[]
): Promise<QuickActionResult> {
    const promptLower = prompt.toLowerCase();

    // No selection = not a quick action
    if (!selectedElements || selectedElements.length === 0) {
        return {
            isQuickAction: false,
            action: 'none',
            value: null,
            confidence: 0,
            reasoning: 'No elements selected'
        };
    }

    // Color change detection
    const colorMap: Record<string, string> = {
        'yellow': '#FDE047',
        'red': '#EF4444',
        'green': '#10B981',
        'blue': '#3B82F6',
        'purple': '#A855F7',
        'pink': '#EC4899',
        'orange': '#F97316',
        'gray': '#6B7280',
        'grey': '#6B7280'
    };

    // Check for color keywords
    for (const [colorName, colorValue] of Object.entries(colorMap)) {
        if (promptLower.includes(colorName)) {
            // Check for action verbs
            const hasActionVerb = ['change', 'swap', 'make', 'set', 'turn', 'color'].some(verb =>
                promptLower.includes(verb)
            );

            if (hasActionVerb || promptLower.includes('to ' + colorName)) {
                return {
                    isQuickAction: true,
                    action: 'color',
                    value: colorValue,
                    confidence: 0.95,
                    reasoning: `Detected color change to ${colorName}`
                };
            }
        }
    }

    // Text addition detection
    if ((promptLower.includes('add') || promptLower.includes('write')) &&
        (promptLower.includes('name') || promptLower.includes('text'))) {
        return {
            isQuickAction: true,
            action: 'text',
            value: 'append:Pranjal',
            confidence: 0.9,
            reasoning: 'Detected text addition request'
        };
    }

    // Size change detection
    if (promptLower.includes('bigger') || promptLower.includes('larger') ||
        promptLower.includes('increase size')) {
        return {
            isQuickAction: true,
            action: 'size',
            value: 'increase:20%',
            confidence: 0.85,
            reasoning: 'Detected size increase request'
        };
    }

    if (promptLower.includes('smaller') || promptLower.includes('decrease size')) {
        return {
            isQuickAction: true,
            action: 'size',
            value: 'decrease:20%',
            confidence: 0.85,
            reasoning: 'Detected size decrease request'
        };
    }

    // Delete detection
    if (promptLower.includes('delete') || promptLower.includes('remove')) {
        return {
            isQuickAction: true,
            action: 'delete',
            value: true,
            confidence: 0.9,
            reasoning: 'Detected delete request'
        };
    }

    // Not a quick action
    return {
        isQuickAction: false,
        action: 'none',
        value: null,
        confidence: 0,
        reasoning: 'No quick action patterns detected'
    };
}

/**
 * Execute a quick action immediately
 */
export async function executeQuickAction(
    actionResult: QuickActionResult,
    selectedElements: any[],
    setNodes: (updater: (nodes: Node[]) => Node[]) => void
): Promise<void> {
    if (!actionResult.isQuickAction || selectedElements.length === 0) {
        return;
    }

    const element = selectedElements[0];
    console.log(`⚡ Executing quick action: ${actionResult.action} on element ${element.id}`);

    switch (actionResult.action) {
        case 'color':
            setNodes(prev => prev.map(node =>
                node.id === element.id
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            color: actionResult.value
                        }
                    }
                    : node
            ));
            console.log(`✅ Color changed to ${actionResult.value}`);
            break;

        case 'text':
            const [operation, value] = actionResult.value.split(':');
            setNodes(prev => prev.map(node =>
                node.id === element.id
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            content: operation === 'append'
                                ? (node.data.content || '') + '\n' + value
                                : value
                        }
                    }
                    : node
            ));
            console.log(`✅ Text updated`);
            break;

        case 'size':
            const [sizeOp] = actionResult.value.split(':');
            const multiplier = sizeOp === 'increase' ? 1.2 : 0.8;

            setNodes(prev => prev.map(node =>
                node.id === element.id
                    ? {
                        ...node,
                        style: {
                            ...node.style,
                            width: ((node.style?.width as number) || 200) * multiplier,
                            height: ((node.style?.height as number) || 100) * multiplier
                        }
                    }
                    : node
            ));
            console.log(`✅ Size ${sizeOp}d`);
            break;

        case 'delete':
            setNodes(prev => prev.filter(node => node.id !== element.id));
            console.log(`✅ Element deleted`);
            break;
    }
}
