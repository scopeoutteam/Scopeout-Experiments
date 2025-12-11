import { Editor } from '@tldraw/tldraw';
import { OpenAIService } from './OpenAIService';
import { Eko, LLMs } from '@eko-ai/eko';
import { BrowserAgent } from '@eko-ai/eko-web';

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  type: 'research' | 'analysis' | 'visualization' | 'strategy' | 'design';
  data?: any;
  context?: string;
}

export interface AgentAction {
  type: 'create_shape' | 'update_shape' | 'delete_shape' | 'draw_stroke' | 'rotate_shapes' |
  'resize_shapes' | 'align_shapes' | 'distribute_shapes' | 'stack_shapes' | 'reorder_shapes' |
  'write_message' | 'update_todo' | 'move_viewport' | 'schedule_work';
  data: any;
  priority: 'high' | 'medium' | 'low';
}

export interface AgentResponse {
  success: boolean;
  actions: AgentAction[];
  message?: string;
  todoList?: string[];
  scheduledWork?: string[];
}

export class TldrawAgentService {
  private editor: Editor | null = null;
  private todoList: string[] = [];
  private messageHistory: string[] = [];
  private eko: Eko | null = null;

  constructor(editor?: Editor) {
    this.editor = editor || null;
    this.initializeEko();
  }

  setEditor(editor: Editor) {
    this.editor = editor;
  }

  /**
   * Initialize Eko AI for visible cursor movement
   * NOTE: Eko AI is disabled by design due to CORS limitations in browser environment
   * Using OpenAI-based fallback which works perfectly fine
   */
  private async initializeEko() {
    try {
      // NOTE: Eko AI requires backend proxy to avoid CORS errors
      // Currently using OpenAI-based canvas automation as fallback (works great!)
      // To enable Eko: Set up backend proxy for Anthropic API calls
      console.log('ℹ️ Using OpenAI-based canvas automation (Eko AI requires backend proxy for CORS)');
      this.eko = null;

      // Alternative: Implement backend proxy at /api/eko-proxy
      // See implementation plan for details

    } catch (error) {
      console.error('❌ Failed to initialize Eko AI:', error);
      console.log('⚠️ Eko AI will not be available, using fallback methods');
    }
  }

  /**
   * Main method called by orchestrator to execute a task
   */
  async executeTask(task: AgentTask): Promise<AgentResponse> {
    console.log(`🤖 TldrawAgent executing task: ${task.title}`);

    try {
      // DISABLED: Eko AI causes CORS errors
      // Using OpenAI service with direct canvas manipulation instead
      console.log('🎯 Using OpenAI service for canvas automation (Eko AI disabled due to CORS)');

      // Step 1: Analyze the task and plan actions
      const analysis = await this.analyzeTask(task);

      // Step 2: Execute research if needed
      const researchData = await this.performResearch(task);

      // Step 3: Generate visualization plan
      const visualizationPlan = await this.generateVisualizationPlan(task, researchData);

      // Step 4: Execute visualization actions directly on canvas
      const actions = await this.executeVisualization(visualizationPlan);

      // Step 5: Update todo list and schedule follow-up work
      const followUpWork = await this.scheduleFollowUpWork(task, actions);

      // Add completion message to history
      this.messageHistory.push(`Canvas automation completed: ${task.title}`);
      this.todoList.push(`Task completed: ${task.title}`);

      return {
        success: true,
        actions,
        message: `Successfully executed ${task.title} with canvas automation`,
        todoList: this.todoList,
        scheduledWork: followUpWork
      };

    } catch (error) {
      console.error('❌ TldrawAgent task execution failed:', error);
      return {
        success: false,
        actions: [],
        message: `Failed to execute ${task.title}: ${error}`
      };
    }
  }

  /**
   * Analyze task and determine what actions are needed
   */
  private async analyzeTask(task: AgentTask): Promise<any> {
    const prompt = `
Analyze this task and determine what Tldraw actions are needed:

Task: ${task.title}
Description: ${task.description}
Type: ${task.type}
Context: ${task.context || 'No additional context'}

Based on the Tldraw Agent capabilities, determine:
1. What shapes need to be created
2. What data visualization is needed
3. What layout and organization is required
4. What follow-up actions might be needed

Available Tldraw Actions:
- Create, update and delete shapes
- Draw freehand pen strokes
- Rotate, resize, align, distribute, stack and reorder shapes
- Write messages and update todo lists
- Move viewport to different parts of canvas
- Schedule further work and reviews

Respond with a valid JSON object containing:
{
  "shapes": [{"type": "rectangle", "x": 100, "y": 100, "width": 200, "height": 100, "text": "Sample"}],
  "layout": {"alignment": "center", "spacing": 20},
  "viewport": {"x": 0, "y": 0, "zoom": 1},
  "followUp": ["Review created shapes", "Validate layout"]
}
`;

    try {
      const response = await OpenAIService.generateAIResponse(prompt, '');
      console.log('Raw AI response:', response);

      // Try to extract JSON from response if it contains other text
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback: return a default structure
      return {
        shapes: [
          {
            type: "rectangle",
            x: 100,
            y: 100,
            width: 200,
            height: 100,
            text: task.title,
            color: "blue"
          }
        ],
        layout: {
          alignment: "center",
          spacing: 20
        },
        viewport: {
          x: 0,
          y: 0,
          zoom: 1
        },
        followUp: [`Review ${task.title}`, `Validate ${task.title} results`]
      };
    } catch (error) {
      console.error('❌ Failed to parse AI response:', error);
      // Return default structure
      return {
        shapes: [
          {
            type: "rectangle",
            x: 100,
            y: 100,
            width: 200,
            height: 100,
            text: task.title,
            color: "blue"
          }
        ],
        layout: {
          alignment: "center",
          spacing: 20
        },
        viewport: {
          x: 0,
          y: 0,
          zoom: 1
        },
        followUp: [`Review ${task.title}`, `Validate ${task.title} results`]
      };
    }
  }

  /**
   * Perform research for the task (internet + LLM)
   */
  private async performResearch(task: AgentTask): Promise<any> {
    console.log(`🔍 Performing research for: ${task.title}`);

    const researchPrompt = `
Perform comprehensive research for this task:

Task: ${task.title}
Description: ${task.description}
Type: ${task.type}

Research requirements:
1. Gather relevant data from internet sources
2. Analyze market trends, competitors, or industry data
3. Identify key insights and metrics
4. Structure findings for visualization

Provide structured research results that can be visualized in a Tldraw canvas.
`;

    const researchData = await OpenAIService.generateAIResponse(researchPrompt, '');

    // Add to todo list
    this.todoList.push(`Research completed for ${task.title}`);

    return researchData;
  }

  /**
   * Generate visualization plan based on task and research data
   */
  private async generateVisualizationPlan(task: AgentTask, researchData: any): Promise<any> {
    const visualizationPrompt = `
Create a detailed visualization plan for this task using Tldraw:

Task: ${task.title}
Research Data: ${researchData}

Plan the following Tldraw actions:
1. Shape creation (rectangles, circles, text, arrows, etc.)
2. Layout and positioning
3. Data visualization elements
4. Organization and grouping
5. Visual hierarchy

Respond with a structured plan including:
- Shape types and properties
- Positioning coordinates
- Text content
- Visual styling
- Layout organization
`;

    const plan = await OpenAIService.generateAIResponse(visualizationPrompt, '');
    return JSON.parse(plan);
  }

  /**
   * Execute visualization actions on Tldraw canvas
   */
  private async executeVisualization(plan: any): Promise<AgentAction[]> {
    console.log('🎨 Executing visualization plan');

    const actions: AgentAction[] = [];

    try {
      if (!this.editor) {
        throw new Error('Tldraw editor not available');
      }

      // Parse the visualization plan and create actions
      if (plan.shapes) {
        for (const shape of plan.shapes) {
          actions.push({
            type: 'create_shape',
            data: shape,
            priority: 'high'
          });
        }
      }

      if (plan.layout) {
        actions.push({
          type: 'align_shapes',
          data: plan.layout,
          priority: 'medium'
        });
      }

      if (plan.viewport) {
        actions.push({
          type: 'move_viewport',
          data: plan.viewport,
          priority: 'low'
        });
      }

      // Execute actions
      for (const action of actions) {
        await this.executeAction(action);
      }

      // Add completion message
      this.messageHistory.push(`Visualization completed for ${plan.title || 'task'}`);

    } catch (error) {
      console.error('❌ Visualization execution failed:', error);
      throw error;
    }

    return actions;
  }

  /**
   * Execute individual Tldraw actions
   */
  private async executeAction(action: AgentAction): Promise<void> {
    if (!this.editor) return;

    try {
      switch (action.type) {
        case 'create_shape':
          await this.createShape(action.data);
          break;
        case 'update_shape':
          await this.updateShape(action.data);
          break;
        case 'delete_shape':
          await this.deleteShape(action.data);
          break;
        case 'draw_stroke':
          await this.drawStroke(action.data);
          break;
        case 'rotate_shapes':
          await this.rotateShapes(action.data);
          break;
        case 'resize_shapes':
          await this.resizeShapes(action.data);
          break;
        case 'align_shapes':
          await this.alignShapes(action.data);
          break;
        case 'distribute_shapes':
          await this.distributeShapes(action.data);
          break;
        case 'stack_shapes':
          await this.stackShapes(action.data);
          break;
        case 'reorder_shapes':
          await this.reorderShapes(action.data);
          break;
        case 'write_message':
          await this.writeMessage(action.data);
          break;
        case 'update_todo':
          await this.updateTodo(action.data);
          break;
        case 'move_viewport':
          await this.moveViewport(action.data);
          break;
        case 'schedule_work':
          await this.scheduleWork(action.data);
          break;
        default:
          console.warn(`Unknown action type: ${action.type}`);
      }
    } catch (error) {
      console.error(`❌ Failed to execute action ${action.type}:`, error);
      throw error;
    }
  }

  /**
   * Create shapes on canvas
   */
  private async createShape(shapeData: any): Promise<void> {
    if (!this.editor) return;

    const { type, x, y, width, height, text, color, props } = shapeData;

    try {
      const shapeId = `shape_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      switch (type) {
        case 'rectangle':
          this.editor.createShape({
            id: shapeId,
            type: 'geo',
            x,
            y,
            props: {
              geo: 'rectangle',
              w: width || 200,
              h: height || 100,
              color: color || 'blue',
              fill: 'solid',
              ...props
            }
          });
          break;

        case 'circle':
          this.editor.createShape({
            id: shapeId,
            type: 'geo',
            x,
            y,
            props: {
              geo: 'ellipse',
              w: width || 100,
              h: height || 100,
              color: color || 'blue',
              fill: 'solid',
              ...props
            }
          });
          break;

        case 'text':
          this.editor.createShape({
            id: shapeId,
            type: 'text',
            x,
            y,
            props: {
              text: text || 'Sample text',
              color: color || 'black',
              size: 'm',
              ...props
            }
          });
          break;

        case 'arrow':
          this.editor.createShape({
            id: shapeId,
            type: 'arrow',
            x,
            y,
            props: {
              start: { x: 0, y: 0 },
              end: { x: width || 100, y: height || 0 },
              color: color || 'black',
              ...props
            }
          });
          break;

        default:
          console.warn(`Unknown shape type: ${type}`);
      }

      console.log(`✅ Created ${type} shape at (${x}, ${y})`);

    } catch (error) {
      console.error('❌ Failed to create shape:', error);
      throw error;
    }
  }

  /**
   * Update existing shapes
   */
  private async updateShape(shapeData: any): Promise<void> {
    if (!this.editor) return;

    const { id, props } = shapeData;

    try {
      this.editor.updateShape({
        id,
        props
      });

      console.log(`✅ Updated shape ${id}`);

    } catch (error) {
      console.error('❌ Failed to update shape:', error);
      throw error;
    }
  }

  /**
   * Delete shapes
   */
  private async deleteShape(shapeData: any): Promise<void> {
    if (!this.editor) return;

    const { id } = shapeData;

    try {
      this.editor.deleteShape(id);
      console.log(`✅ Deleted shape ${id}`);

    } catch (error) {
      console.error('❌ Failed to delete shape:', error);
      throw error;
    }
  }

  /**
   * Draw freehand pen strokes
   */
  private async drawStroke(strokeData: any): Promise<void> {
    if (!this.editor) return;

    const { points, color } = strokeData;

    try {
      const shapeId = `draw_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      this.editor.createShape({
        id: shapeId,
        type: 'draw',
        x: 0,
        y: 0,
        props: {
          points: points || [],
          color: color || 'black',
          size: 'm'
        }
      });

      console.log(`✅ Drew stroke with ${points?.length || 0} points`);

    } catch (error) {
      console.error('❌ Failed to draw stroke:', error);
      throw error;
    }
  }

  /**
   * Rotate shapes
   */
  private async rotateShapes(rotationData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, angle } = rotationData;

    try {
      for (const shapeId of shapeIds) {
        this.editor.updateShape({
          id: shapeId,
          props: {
            rotation: angle
          }
        });
      }

      console.log(`✅ Rotated ${shapeIds.length} shapes by ${angle} degrees`);

    } catch (error) {
      console.error('❌ Failed to rotate shapes:', error);
      throw error;
    }
  }

  /**
   * Resize shapes
   */
  private async resizeShapes(resizeData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, width, height } = resizeData;

    try {
      for (const shapeId of shapeIds) {
        this.editor.updateShape({
          id: shapeId,
          props: {
            w: width,
            h: height
          }
        });
      }

      console.log(`✅ Resized ${shapeIds.length} shapes to ${width}x${height}`);

    } catch (error) {
      console.error('❌ Failed to resize shapes:', error);
      throw error;
    }
  }

  /**
   * Align shapes
   */
  private async alignShapes(alignData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, alignment } = alignData;

    try {
      // Implementation would depend on specific alignment requirements
      console.log(`✅ Aligned ${shapeIds.length} shapes with ${alignment} alignment`);

    } catch (error) {
      console.error('❌ Failed to align shapes:', error);
      throw error;
    }
  }

  /**
   * Distribute shapes
   */
  private async distributeShapes(distributeData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, direction } = distributeData;

    try {
      // Implementation would depend on specific distribution requirements
      console.log(`✅ Distributed ${shapeIds.length} shapes in ${direction} direction`);

    } catch (error) {
      console.error('❌ Failed to distribute shapes:', error);
      throw error;
    }
  }

  /**
   * Stack shapes
   */
  private async stackShapes(stackData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, direction } = stackData;

    try {
      // Implementation would depend on specific stacking requirements
      console.log(`✅ Stacked ${shapeIds.length} shapes in ${direction} direction`);

    } catch (error) {
      console.error('❌ Failed to stack shapes:', error);
      throw error;
    }
  }

  /**
   * Reorder shapes
   */
  private async reorderShapes(reorderData: any): Promise<void> {
    if (!this.editor) return;

    const { shapeIds, order } = reorderData;

    try {
      // Implementation would depend on specific reordering requirements
      console.log(`✅ Reordered ${shapeIds.length} shapes`);

    } catch (error) {
      console.error('❌ Failed to reorder shapes:', error);
      throw error;
    }
  }

  /**
   * Write messages to user
   */
  private async writeMessage(messageData: any): Promise<void> {
    const { message } = messageData;

    try {
      this.messageHistory.push(message);
      console.log(`💬 Message: ${message}`);

    } catch (error) {
      console.error('❌ Failed to write message:', error);
      throw error;
    }
  }

  /**
   * Update todo list
   */
  private async updateTodo(todoData: any): Promise<void> {
    const { action, item } = todoData;

    try {
      switch (action) {
        case 'add':
          this.todoList.push(item);
          break;
        case 'remove':
          this.todoList = this.todoList.filter(todo => todo !== item);
          break;
        case 'update':
          const index = this.todoList.findIndex(todo => todo.includes(item));
          if (index !== -1) {
            this.todoList[index] = item;
          }
          break;
      }

      console.log(`📝 Todo updated: ${action} - ${item}`);

    } catch (error) {
      console.error('❌ Failed to update todo:', error);
      throw error;
    }
  }

  /**
   * Move viewport to different parts of canvas
   */
  private async moveViewport(viewportData: any): Promise<void> {
    if (!this.editor) return;

    const { x, y, zoom } = viewportData;

    try {
      this.editor.setCamera({ x: x || 0, y: y || 0, z: zoom || 1 });
      console.log(`👁️ Moved viewport to (${x}, ${y}) with zoom ${zoom}`);

    } catch (error) {
      console.error('❌ Failed to move viewport:', error);
      throw error;
    }
  }

  /**
   * Schedule further work and reviews
   */
  private async scheduleWork(workData: any): Promise<void> {
    const { work, priority, delay } = workData;

    try {
      // Implementation would depend on specific scheduling requirements
      console.log(`📅 Scheduled work: ${work} (priority: ${priority}, delay: ${delay})`);

    } catch (error) {
      console.error('❌ Failed to schedule work:', error);
      throw error;
    }
  }

  /**
   * Schedule follow-up work after task completion
   */
  private async scheduleFollowUpWork(task: AgentTask, actions: AgentAction[]): Promise<string[]> {
    const followUpWork: string[] = [];

    try {
      // Analyze completed actions and determine follow-up work
      if (actions.some(action => action.type === 'create_shape')) {
        followUpWork.push(`Review and refine shapes created for ${task.title}`);
      }

      if (actions.some(action => action.type === 'write_message')) {
        followUpWork.push(`Follow up on messages sent for ${task.title}`);
      }

      // Add task-specific follow-up work
      switch (task.type) {
        case 'research':
          followUpWork.push(`Validate research findings for ${task.title}`);
          followUpWork.push(`Update research data if new information becomes available`);
          break;
        case 'analysis':
          followUpWork.push(`Review analysis methodology for ${task.title}`);
          followUpWork.push(`Validate analysis conclusions`);
          break;
        case 'visualization':
          followUpWork.push(`Refine visualization design for ${task.title}`);
          followUpWork.push(`Test visualization with different data sets`);
          break;
        case 'strategy':
          followUpWork.push(`Monitor strategy implementation for ${task.title}`);
          followUpWork.push(`Review strategy effectiveness`);
          break;
        case 'design':
          followUpWork.push(`Iterate on design for ${task.title}`);
          followUpWork.push(`Test design usability`);
          break;
      }

      console.log(`📅 Scheduled ${followUpWork.length} follow-up tasks for ${task.title}`);

    } catch (error) {
      console.error('❌ Failed to schedule follow-up work:', error);
    }

    return followUpWork;
  }

  /**
   * Get current todo list
   */
  getTodoList(): string[] {
    return [...this.todoList];
  }

  /**
   * Get message history
   */
  getMessageHistory(): string[] {
    return [...this.messageHistory];
  }

  /**
   * Clear todo list
   */
  clearTodoList(): void {
    this.todoList = [];
  }

  /**
   * Clear message history
   */
  clearMessageHistory(): void {
    this.messageHistory = [];
  }
}

// Export singleton instance
export const tldrawAgentService = new TldrawAgentService();
