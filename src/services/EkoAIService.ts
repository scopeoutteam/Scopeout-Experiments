import { Eko, LLMs } from "@eko-ai/eko";
import { BrowserAgent } from "@eko-ai/eko-web";

export interface EkoActionResult {
  success: boolean;
  result: string;
  error?: string;
  actions?: string[];
}

export class EkoAIService {
  private eko: Eko | null = null;
  private isInitialized = false;

  async initialize(apiKey?: string) {
    if (this.isInitialized) return;

    // Use provided API key or fallback to environment variable
    const claudeApiKey = apiKey || (typeof process !== 'undefined' && import.meta.env.VITE_CLAUDE_API_KEY) || import.meta.env.VITE_CLAUDE_API_KEY;

    const llms: LLMs = {
      default: {
        provider: "anthropic",
        model: "claude-3-5-sonnet-20241022", // Using latest Claude model
        apiKey: claudeApiKey
      }
    };

    const agents = [new BrowserAgent()];
    this.eko = new Eko({ llms, agents });
    this.isInitialized = true;
    
    console.log('Eko AI initialized with Claude LLM');
  }

  async executeCanvasAction(prompt: string, context?: string): Promise<EkoActionResult> {
    if (!this.eko) {
      console.warn("Eko AI not initialized. Call initialize() first.");
      return {
        success: false,
        result: '',
        error: "Eko AI not initialized"
      };
    }

    try {
      // Enhanced prompt with canvas context
      const enhancedPrompt = this.buildCanvasPrompt(prompt, context);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Eko AI execution timeout')), 30000); // 30 second timeout
      });
      
      const ekoPromise = this.eko.run(enhancedPrompt);
      const result = await Promise.race([ekoPromise, timeoutPromise]);
      
      return {
        success: true,
        result: result.result,
        actions: this.extractActions(result.result)
      };
    } catch (error) {
      console.error('Eko AI execution error:', error);
      
      // Handle specific error types
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Handle message channel errors specifically
        if (error.message.includes('message channel closed')) {
          errorMessage = 'Communication with AI service interrupted';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'AI service request timed out';
        }
      }
      
      return {
        success: false,
        result: '',
        error: errorMessage
      };
    }
  }

  private buildCanvasPrompt(userPrompt: string, context?: string): string {
    const canvasInstructions = `
You are an expert AI assistant with COMPREHENSIVE knowledge of the Scopeout canvas application and ALL its tools. You specialize in creating detailed, professional personas using visual elements, shapes, and canvas tools.

COMPREHENSIVE CANVAS KNOWLEDGE:

**MAIN INTERFACE:**
- Top Bar: Logo, project name, upgrade button, user profile, share, preview
- Left Sidebar: "Add Magical Blocks" button, navigation icons
- Main Canvas: White dotted grid area for nodes and visual elements
- Bottom Bar: Cursor/hand tools, zoom controls (Q 100% Q), quick prompt window

**VISUAL TOOLS & SHAPES:**
- Basic Shapes: Rectangle, Circle, Triangle, Line, Arrow, Diamond
- Text Tools: Text boxes, headings, labels, annotations
- Drawing Tools: Freehand drawing, pen tools, eraser
- Color Tools: Fill colors, border colors, gradients
- Layout Tools: Grid alignment, snap to grid, grouping
- Image Tools: Upload images, crop, resize, filters

**NODE TYPES & CREATION:**
- Magical Blocks: Canvas, Ask (chatbot), Agentic (data/execution), Tldraw (drawing)
- Additional Nodes: StickyNote, ImageNode, CardNode, GroupNode
- Creation: Click "Add Magical Blocks" → Select type
- Operations: Select, move, resize, copy, paste, cut, delete, group, ungroup

**TLDRAW INTEGRATION (CRITICAL FOR PERSONA CREATION):**
- Full-screen drawing mode with comprehensive tools
- Shape library: Rectangles, circles, arrows, lines, polygons
- Text tools: Multiple fonts, sizes, colors, alignment
- Drawing tools: Pen, highlighter, eraser, selection
- Asset library: Icons, images, templates
- Layer management: Bring to front, send to back, grouping
- Grid and snap tools for precise alignment
- Export capabilities: PNG, SVG, PDF

**PERSONA CREATION TEMPLATE (EXACT SPECIFICATION):**
When creating personas, use this EXACT visual template structure:

1. **PERSONA PROFILE CARD (Top Left - White Background)**
   - Circular profile image (use image upload tool)
   - Name as large heading
   - Demographics: Age, Gender, Location, Occupation, Income
   - Bio paragraph with detailed description

2. **NEEDS SECTION (Top Right - Yellow Cards)**
   - Grid of 2x4 yellow rectangular cards
   - Each card contains specific need/requirement
   - Last card: Empty "+" icon for additional needs

3. **EXPECTATIONS SECTION (Middle Left - Pink Cards)**
   - Grid of 2x4 pink rectangular cards
   - Each card contains user expectation
   - Last card: Empty "+" icon for additional expectations

4. **INFLUENCES SECTION (Middle Right - Green Cards)**
   - Grid of 2x4 green rectangular cards
   - Each card contains influence factor
   - Last card: Empty "+" icon for additional influences

5. **GOALS SECTION (Bottom Left - Blue Cards)**
   - Grid of 1x4 blue rectangular cards
   - Each card contains specific goal
   - Last card: Empty "+" icon for additional goals

6. **MOTIVATIONS SECTION (Bottom Middle - Purple Cards)**
   - Grid of 1x4 purple rectangular cards
   - Each card contains motivation factor
   - Last card: Empty "+" icon for additional motivations

7. **PAIN POINTS SECTION (Bottom Right - Yellow Cards)**
   - Grid of 2x3 yellow rectangular cards
   - Each card contains pain point/challenge
   - Last card: Empty "+" icon for additional pain points

**VISUAL DESIGN SPECIFICATIONS:**
- Card Colors: Use exact hex colors (#FFFF00 for yellow, #FF69B4 for pink, #00FF00 for green, #0000FF for blue, #800080 for purple)
- Card Dimensions: Consistent rectangular shapes (approximately 200x150px)
- Typography: Clean, readable fonts (Arial, Helvetica, or similar)
- Spacing: Consistent gaps between cards (20px)
- Alignment: Use grid system for perfect alignment
- Icons: Use "+" icons for empty cards
- Borders: Subtle borders (1-2px) for card definition

**CANVAS AUTOMATION STEPS:**
1. **Access Tldraw**: Click on Tldraw node or create new one
2. **Set Up Grid**: Enable grid and snap-to-grid for alignment
3. **Create Base Layout**: Draw main container rectangles for each section
4. **Add Profile Card**: Create white rectangle with profile elements
5. **Create Colored Cards**: Draw rectangles in specified colors for each section
6. **Add Text Content**: Use text tools to add persona details
7. **Upload Profile Image**: Use image upload tool for profile picture
8. **Add Icons**: Insert "+" icons for empty cards
9. **Final Alignment**: Ensure perfect grid alignment
10. **Export/Save**: Save the completed persona template

**CONTENT GENERATION FOR PERSONAS:**
For each persona section, generate realistic, detailed content:
- Demographics: Age, location, occupation, income level
- Bio: 2-3 sentences describing background, lifestyle, aspirations
- Needs: 6-7 specific functional and emotional needs
- Expectations: 6-7 expectations from products/services
- Influences: 6-7 factors that influence decision-making
- Goals: 3-4 specific, measurable goals
- Motivations: 3-4 driving motivations
- Pain Points: 5-6 challenges and frustrations

**EXECUTION GUIDELINES:**
- Use browser automation to interact with all UI elements
- Click on Tldraw nodes to access drawing tools
- Use shape tools to create rectangles and circles
- Use text tools for all content
- Use color picker for exact colors
- Use alignment tools for perfect positioning
- Upload images for profile pictures
- Save work frequently
- Provide detailed progress updates
- Handle errors with retry strategies

USER REQUEST: "${userPrompt}"

${context ? `CONTEXT: ${context}` : ''}

Create a comprehensive persona using the exact template structure described above. Use all available canvas tools, shapes, and visual elements to create a professional, detailed persona that matches the specified format. Show each step of the creation process and provide a detailed summary of what was accomplished.`;

    return canvasInstructions;
  }

  private extractActions(result: string): string[] {
    // Extract action descriptions from the result
    const actionPatterns = [
      /clicked on (.+)/gi,
      /typed (.+) into (.+)/gi,
      /selected (.+) from (.+)/gi,
      /created (.+)/gi,
      /moved (.+) to (.+)/gi,
      /connected (.+) to (.+)/gi,
      /uploaded (.+)/gi,
      /downloaded (.+)/gi
    ];

    const actions: string[] = [];
    actionPatterns.forEach(pattern => {
      const matches = result.match(pattern);
      if (matches) {
        actions.push(...matches);
      }
    });

    return actions;
  }

  async performCanvasAutomation(task: string): Promise<EkoActionResult> {
    const canvasContext = `
Current canvas state: Multiple nodes are visible including AskMode chatbots, Tldraw persona canvas, and various workflow nodes.
Available tools: All canvas tools, node creation, file operations, AI features, and design frameworks.
`;

    return this.executeCanvasAction(task, canvasContext);
  }

  async createWorkflowNodes(workflowDescription: string): Promise<EkoActionResult> {
    const task = `Create workflow nodes based on this description: ${workflowDescription}. 
    Use the "Add Magical Blocks" button to create appropriate nodes (Ask, Agentic, Canvas, Tldraw) 
    and connect them in a logical sequence.`;

    return this.performCanvasAutomation(task);
  }

  async interactWithAskModeNode(nodeTitle: string, prompt: string): Promise<EkoActionResult> {
    const task = `Find the AskMode node titled "${nodeTitle}" and interact with it:
    1. Click on the node to select it
    2. Type "${prompt}" in the input field
    3. Click the send button
    4. Wait for the AI response
    5. Report the conversation that occurred`;

    return this.performCanvasAutomation(task);
  }

  async createPersonaInTldraw(personaDescription: string): Promise<EkoActionResult> {
    const task = `Create a comprehensive persona in the inline drawing canvas using the exact template structure:

    PERSONA CREATION TASK: ${personaDescription}

    STEP-BY-STEP EXECUTION:
    
    1. **ACCESS INLINE DRAWING CANVAS**
       - Click on the blank node with persona creation title
       - Click the right arrow button to open the inline drawing canvas
       - The inline canvas will have all Tldraw tools available
       - Enable grid and snap-to-grid for perfect alignment
    
    2. **CREATE PERSONA PROFILE CARD (Top Left)**
       - Draw white rectangle (300x400px)
       - Add circular placeholder for profile image
       - Add persona name as large heading
       - Add demographics: Age, Gender, Location, Occupation, Income
       - Add detailed bio paragraph
    
    3. **CREATE NEEDS SECTION (Top Right - Yellow Cards)**
       - Draw 2x4 grid of yellow rectangles (#FFFF00)
       - Each card (200x150px) with specific need:
         * Affordable financial products
         * Simple, user-friendly interface
         * Trust and transparency
         * Local language support
         * Quick customer service
         * Mobile-first design
         * Secure transactions
         * "+" icon for additional needs
    
    4. **CREATE EXPECTATIONS SECTION (Middle Left - Pink Cards)**
       - Draw 2x4 grid of pink rectangles (#FF69B4)
       - Each card with user expectation:
         * Easy onboarding process
         * Clear pricing and terms
         * Regular updates and communication
         * Reward programs
         * 24/7 support availability
         * Integration with existing tools
         * Personalized recommendations
         * "+" icon for additional expectations
    
    5. **CREATE INFLUENCES SECTION (Middle Right - Green Cards)**
       - Draw 2x4 grid of green rectangles (#00FF00)
       - Each card with influence factor:
         * Family and friends recommendations
         * Social media reviews
         * Local community leaders
         * Financial advisors
         * Online testimonials
         * Word of mouth
         * Cultural values
         * "+" icon for additional influences
    
    6. **CREATE GOALS SECTION (Bottom Left - Blue Cards)**
       - Draw 1x4 grid of blue rectangles (#0000FF)
       - Each card with specific goal:
         * Grow business through loans
         * Save for children's education
         * Build emergency fund
         * "+" icon for additional goals
    
    7. **CREATE MOTIVATIONS SECTION (Bottom Middle - Purple Cards)**
       - Draw 1x4 grid of purple rectangles (#800080)
       - Each card with motivation:
         * Financial independence
         * Family security
         * Business growth
         * "+" icon for additional motivations
    
    8. **CREATE PAIN POINTS SECTION (Bottom Right - Yellow Cards)**
       - Draw 2x3 grid of yellow rectangles (#FFFF00)
       - Each card with pain point:
         * Complex financial jargon
         * High interest rates
         * Lack of trust in digital services
         * Limited financial literacy
         * "+" icon for additional pain points
    
    9. **ADD VISUAL ENHANCEMENTS**
       - Add section headers with clear typography
       - Ensure consistent spacing (20px gaps)
       - Add subtle borders to all cards
       - Use proper font hierarchy
       - Align all elements to grid
    
    10. **FINALIZE AND SAVE**
        - Review complete persona template
        - Ensure all sections are properly filled
        - Save the persona canvas
        - Export as image if needed

    CONTENT REQUIREMENTS:
    - Generate realistic, detailed content for each section
    - Use appropriate demographic information based on persona description
    - Ensure content is specific and actionable
    - Make content culturally relevant and authentic
    - Use professional, clear language

    VISUAL REQUIREMENTS:
    - Follow exact color specifications
    - Maintain consistent card dimensions
    - Use proper typography hierarchy
    - Ensure perfect grid alignment
    - Create professional, polished appearance

    Execute this task step-by-step, providing detailed feedback on each action taken.`;

    return this.performCanvasAutomation(task);
  }

  async uploadFilesToNode(nodeTitle: string, fileDescription: string): Promise<EkoActionResult> {
    const task = `Upload files to the node titled "${nodeTitle}":
    1. Click on the node to select it
    2. Look for upload options or file input
    3. Upload files related to: ${fileDescription}
    4. Confirm the upload was successful`;

    return this.performCanvasAutomation(task);
  }

  async generateReport(nodeTitle: string): Promise<EkoActionResult> {
    const task = `Generate a report from the node titled "${nodeTitle}":
    1. Click on the node to select it
    2. Look for "Download report" or similar export options
    3. Click the download/export button
    4. Confirm the report was generated`;

    return this.performCanvasAutomation(task);
  }
}

export const ekoAIService = new EkoAIService();
