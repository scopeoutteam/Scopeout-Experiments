import { useCallback, useEffect, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';
import { autoSaveCanvas } from '../api/projects';
import { captureCanvasScreenshot } from '../utils/canvasCapture';

interface UseAutoSaveProps {
    projectId: string | null;
    nodes: Node[];
    edges: Edge[];
    comments?: any[];
    isEnabled?: boolean;
    debounceMs?: number;
    canvasElementRef?: React.RefObject<HTMLElement | null>;
}

export const useAutoSave = ({
    projectId,
    nodes,
    edges,
    comments = [],
    isEnabled = true,
    debounceMs = 5000,
    canvasElementRef
}: UseAutoSaveProps) => {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastSavedRef = useRef<{ nodes: Node[]; edges: Edge[]; comments: any[] } | null>(null);

    const saveCanvas = useCallback(async () => {
        if (!projectId || !isEnabled) {
            console.log('Auto-save skipped: projectId =', projectId, 'isEnabled =', isEnabled);
            return;
        }

        try {
            console.log('Auto-saving canvas data...');

            // Capture thumbnail if canvas element is available
            let thumbnail = null;
            if (canvasElementRef?.current) {
                try {
                    console.log('Capturing canvas thumbnail...');
                    thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
                        width: 800,
                        height: 600,
                        quality: 0.9,
                        backgroundColor: '#F2F2F3'
                    });
                    console.log('Thumbnail captured successfully');
                } catch (thumbnailError) {
                    console.warn('Failed to capture thumbnail:', thumbnailError);
                }
            }

            await autoSaveCanvas(projectId, { nodes, edges, comments, thumbnail: thumbnail || undefined });
            lastSavedRef.current = { nodes, edges, comments };
            console.log('Canvas auto-saved successfully');
        } catch (error) {
            console.error('Auto-save failed:', error);
        }
    }, [projectId, nodes, edges, comments, isEnabled, canvasElementRef]);

    const debouncedSave = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            saveCanvas();
        }, debounceMs);
    }, [saveCanvas, debounceMs]);

    // Check if canvas data has changed
    const hasCanvasChanged = useCallback(() => {
        if (!lastSavedRef.current) return true;

        const lastSaved = lastSavedRef.current;
        return (
            JSON.stringify(nodes) !== JSON.stringify(lastSaved.nodes) ||
            JSON.stringify(edges) !== JSON.stringify(lastSaved.edges) ||
            JSON.stringify(comments) !== JSON.stringify(lastSaved.comments)
        );
    }, [nodes, edges, comments]);

    // Auto-save when canvas changes
    useEffect(() => {
        if (hasCanvasChanged() && projectId && isEnabled) {
            console.log('Canvas changed, scheduling auto-save...');
            debouncedSave();
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [nodes, edges, comments, projectId, debouncedSave, hasCanvasChanged, isEnabled]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return {
        saveCanvas,
        hasCanvasChanged
    };
};
