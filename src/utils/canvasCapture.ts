import html2canvas from 'html2canvas';

export interface CanvasCaptureOptions {
    width?: number;
    height?: number;
    quality?: number;
    backgroundColor?: string;
}

/**
 * Captures a screenshot of the canvas area and returns it as a base64 string
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<string> - Base64 encoded image data
 */
export const captureCanvasScreenshot = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<string> => {
    const {
        width = 800,
        height = 600,
        quality = 0.8,
        backgroundColor = '#F2F2F3'
    } = options;

    try {
        // Try to find the ReactFlow viewport first
        const reactFlowViewport = canvasElement.querySelector('.react-flow__viewport') as HTMLElement;
        const reactFlowPane = canvasElement.querySelector('.react-flow__pane') as HTMLElement;
        const targetElement = reactFlowViewport || reactFlowPane || canvasElement;

        console.log('Capturing screenshot of element:', targetElement.className);

        const canvas = await html2canvas(targetElement, {
            width: targetElement.offsetWidth || width,
            height: targetElement.offsetHeight || height,
            backgroundColor,
            scale: 1, // Reduced from 2 to 1 for smaller file size
            useCORS: true,
            allowTaint: true,
            foreignObjectRendering: true,
            logging: false,
            scrollX: 0,
            scrollY: 0,
            windowWidth: targetElement.offsetWidth || width,
            windowHeight: targetElement.offsetHeight || height,
            onclone: (clonedDoc) => {
                // Ensure the cloned document has the same styles
                const clonedCanvas = clonedDoc.querySelector('.react-flow__viewport') as HTMLElement;
                if (clonedCanvas) {
                    clonedCanvas.style.transform = 'none';
                    clonedCanvas.style.position = 'relative';
                    clonedCanvas.style.overflow = 'visible';
                }
            }
        });

        // Convert canvas to base64
        const base64Image = canvas.toDataURL('image/jpeg', quality);
        console.log('Screenshot captured successfully, size:', canvas.width, 'x', canvas.height);
        return base64Image;
    } catch (error) {
        console.error('Error capturing canvas screenshot:', error);
        throw new Error('Failed to capture canvas screenshot');
    }
};

/**
 * Captures canvas screenshot and returns as File object
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<File> - File object containing the screenshot
 */
export const captureCanvasAsFile = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<File> => {
    const base64Image = await captureCanvasScreenshot(canvasElement, options);

    // Convert base64 to File
    const response = await fetch(base64Image);
    const blob = await response.blob();

    const file = new File([blob], 'canvas-thumbnail.jpg', {
        type: 'image/jpeg',
        lastModified: Date.now()
    });

    return file;
};

/**
 * Captures canvas screenshot and returns as Blob
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<Blob> - Blob containing the screenshot
 */
export const captureCanvasAsBlob = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<Blob> => {
    const base64Image = await captureCanvasScreenshot(canvasElement, options);

    const response = await fetch(base64Image);
    return response.blob();
};
