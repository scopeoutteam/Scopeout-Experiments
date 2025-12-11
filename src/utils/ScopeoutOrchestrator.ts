import { Node, Edge } from '@xyflow/react';
import OpenAIService from '../services/OpenAIService';

export interface WorkflowStep {
  id: string;
  type: 'canvas' | 'ask' | 'agentic' | 'tldraw';
  title: string;
  description: string;
  intent: string;
  designMethod?: string;
  framework?: string;
  keyQuestions?: string[];
  nextStepHints?: string[];
}

export interface WorkflowPlan {
  intent: string;
  confidence: number;
  steps: WorkflowStep[];
  reasoning: string;
}

export interface ProgressiveWorkflowPlan {
  intent: string;
  confidence: number;
  initialStep: WorkflowStep;
  reasoning: string;
  currentStep: number;
  totalSteps: number;
  userResponses: string[];
  completedSteps: WorkflowStep[];
}

export interface GeneratedNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: any;
}

export interface GeneratedEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export class ScopeoutOrchestrator {
  private nodeCounter = 0;
  private edgeCounter = 0;

  async generateProgressiveWorkflow(prompt: string, intent: string, confidence: number, onGenerateProgressiveWorkflow?: (prompt: string) => void, onOpenTldrawCanvas?: (nodeId: string, nodeTitle: string) => void): Promise<{ 
    nodes: GeneratedNode[]; 
    edges: GeneratedEdge[]; 
    plan: ProgressiveWorkflowPlan 
  }> {
    console.log('=== generateProgressiveWorkflow called ===');
    console.log('Prompt:', prompt);
    console.log('Intent:', intent);
    console.log('Confidence:', confidence);
    
    // Generate the initial step using the new progressive approach
    const progressivePlan = await OpenAIService.generateProgressiveWorkflowPlan(prompt, intent);
    console.log('Progressive plan received:', progressivePlan);
    
    if (!progressivePlan.initialStep) {
      console.error('No initialStep in progressive plan:', progressivePlan);
      throw new Error('Failed to generate initial step for progressive workflow');
    }
    
    const plan: ProgressiveWorkflowPlan = {
      intent,
      confidence,
      initialStep: progressivePlan.initialStep,
      reasoning: progressivePlan.reasoning,
      currentStep: 1,
      totalSteps: 1, // Start with 1 step, will grow dynamically
      userResponses: [],
      completedSteps: []
    };

    console.log('Created plan:', plan);

    // Create the initial node
    const initialNode = this.createProgressiveNode(plan.initialStep, 0, prompt, onGenerateProgressiveWorkflow, onOpenTldrawCanvas);
    console.log('Created initial node:', initialNode);
    
    const nodes = [initialNode]; // Wrap single node in array
    const edges: GeneratedEdge[] = [];

    console.log('Returning nodes array:', nodes);
    return { nodes, edges, plan };
  }

  async generateNextStep(
    currentPlan: ProgressiveWorkflowPlan, 
    userResponse: string, 
    prompt: string
  ): Promise<{ 
    nodes: GeneratedNode[]; 
    edges: GeneratedEdge[]; 
    updatedPlan: ProgressiveWorkflowPlan 
  }> {
    // Add user response to the plan
    const updatedResponses = [...currentPlan.userResponses, userResponse];
    
    // Generate the next step based on context and responses
    const nextStepData = await OpenAIService.generateNextWorkflowStep(
      prompt,
      `Current step: ${currentPlan.currentStep}, Intent: ${currentPlan.intent}`,
      updatedResponses,
      currentPlan.completedSteps
    );

    // Create the next step
    const nextStep: WorkflowStep = {
      id: nextStepData.nextStep.id,
      type: nextStepData.nextStep.type,
      title: nextStepData.nextStep.title,
      description: nextStepData.nextStep.description,
      intent: nextStepData.nextStep.intent,
      designMethod: nextStepData.nextStep.designMethod,
      framework: nextStepData.nextStep.framework
    };

    // Update the plan
    const updatedPlan: ProgressiveWorkflowPlan = {
      ...currentPlan,
      currentStep: currentPlan.currentStep + 1,
      totalSteps: nextStepData.shouldContinue ? currentPlan.totalSteps + 1 : currentPlan.totalSteps,
      userResponses: updatedResponses,
      completedSteps: [...currentPlan.completedSteps, currentPlan.initialStep],
      reasoning: nextStepData.reasoning
    };

    // Create the new node
    const newNode = this.createProgressiveNode(nextStep, currentPlan.currentStep, prompt);
    
    // Create edge from previous node to new node
    const newEdge: GeneratedEdge = {
      id: this.generateEdgeId(),
      source: currentPlan.completedSteps.length > 0 
        ? currentPlan.completedSteps[currentPlan.completedSteps.length - 1].id 
        : currentPlan.initialStep.id,
      target: nextStep.id,
      type: 'default'
    };

    return { 
      nodes: [newNode], 
      edges: [newEdge], 
      updatedPlan 
    };
  }

  private createProgressiveNode(step: WorkflowStep, stepIndex: number, originalPrompt: string, onGenerateProgressiveWorkflow?: (prompt: string) => void, onOpenTldrawCanvas?: (nodeId: string, nodeTitle: string) => void): GeneratedNode {
    console.log('=== createProgressiveNode called ===');
    console.log('Step:', step);
    console.log('StepIndex:', stepIndex);
    console.log('OriginalPrompt:', originalPrompt);
    console.log('Step keyQuestions:', step.keyQuestions);
    console.log('Step type:', step.type); // Added debug log for node type
    console.log('Step nextStepHints:', step.nextStepHints);
    
    if (!step || !step.id) {
      console.error('Invalid step provided to createProgressiveNode:', step);
      throw new Error('Invalid step provided to createProgressiveNode');
    }
    
    const nodeId = step.id;
    const position = {
      x: 200 + (stepIndex * 300),
      y: 200 + (Math.random() - 0.5) * 100,
    };

    let nodeType = 'blankNode';
    let nodeData: any = {
      id: nodeId,
      title: step.title,
      stepDescription: step.description,
      stepIntent: step.intent,
      originalPrompt,
      designMethod: step.designMethod,
      framework: step.framework,
      isProgressiveWorkflow: true,
      onDelete: (id: string) => {
        // This will be handled by the parent component
      },
      onTitleChange: (newTitle: string) => {
        // This will be handled by the parent component
      },
      onOpenTldrawCanvas: onOpenTldrawCanvas, // Add the callback
    };

    // Set the appropriate node type based on step type
    switch (step.type) {
      case 'canvas':
        nodeData.blockType = 'canvas';
        break;
      case 'ask':
        nodeType = 'askMode';
        nodeData = {
          id: nodeId,
          title: step.title,
          mode: 'ask',
          stepDescription: step.description,
          stepIntent: step.intent,
          originalPrompt,
          designMethod: step.designMethod,
          framework: step.framework,
          isProgressiveWorkflow: true,
          keyQuestions: step.keyQuestions || [],
          nextStepHints: step.nextStepHints || [],
          onDelete: (id: string) => {
            // This will be handled by the parent component
          },
          onTitleChange: (newTitle: string) => {
            // This will be handled by the parent component
          },
          onGenerateProgressiveWorkflow,
          onOpenTldrawCanvas, // Add the callback
        };
        break;
      case 'agentic':
        nodeType = 'askMode';
        nodeData = {
          id: nodeId,
          title: step.title,
          mode: 'agentic',
          stepDescription: step.description,
          stepIntent: step.intent,
          originalPrompt,
          designMethod: step.designMethod,
          framework: step.framework,
          isProgressiveWorkflow: true,
          onDelete: (id: string) => {
            // This will be handled by the parent component
          },
          onTitleChange: (newTitle: string) => {
            // This will be handled by the parent component
          },
        };
        break;
      case 'tldraw':
        nodeType = 'tldrawPersonaCanvas';
        nodeData = {
          id: nodeId,
          title: step.title,
          stepDescription: step.description,
          stepIntent: step.intent,
          originalPrompt,
          designMethod: step.designMethod,
          framework: step.framework,
          isProgressiveWorkflow: true,
          onDelete: (id: string) => {
            // This will be handled by the parent component
          },
          onTitleChange: (newTitle: string) => {
            // This will be handled by the parent component
          },
        };
        break;
    }

    console.log('Final nodeData for AskMode:', nodeData);
    console.log('Final nodeType:', nodeType);
    console.log('NodeData keyQuestions:', nodeData.keyQuestions);
    console.log('NodeData isProgressiveWorkflow:', nodeData.isProgressiveWorkflow);

    return {
      id: nodeId,
      type: nodeType,
      position,
      data: nodeData,
    };
  }

  generateWorkflow(prompt: string, plan: WorkflowPlan): { nodes: GeneratedNode[]; edges: GeneratedEdge[] } {
    const nodes: GeneratedNode[] = [];
    const edges: GeneratedEdge[] = [];
    
    const startX = 200;
    const startY = 200;
    const nodeSpacing = 300;

    // Create nodes for each step with progressive context
    let previousNodeContext = '';
    
    plan.steps.forEach((step, index) => {
      const nodeId = this.generateNodeId();
      const position = {
        x: startX + (index * nodeSpacing),
        y: startY + (Math.random() - 0.5) * 100, // Add some vertical variation
      };

      let nodeType = 'blankNode';
      let nodeData: any = {
        id: nodeId,
        title: step.title,
        previousNodeContext: previousNodeContext,
        workflowStage: index + 1,
        totalStages: plan.steps.length,
        isFirstNode: index === 0,
        isLastNode: index === plan.steps.length - 1,
        conversationState: 'initial',
        onDelete: (id: string) => {
          // This will be handled by the parent component
        },
        onTitleChange: (newTitle: string) => {
          // This will be handled by the parent component
        },
      };

      // Set the appropriate node type and data based on step type
      switch (step.type) {
        case 'canvas':
          nodeData.blockType = 'canvas';
          break;
        case 'ask':
          nodeType = 'askMode';
          nodeData = {
            id: nodeId,
            title: step.title,
            mode: 'ask',
            onDelete: (id: string) => {
              // This will be handled by the parent component
            },
            onTitleChange: (newTitle: string) => {
              // This will be handled by the parent component
            },
          };
          break;
        case 'agentic':
          nodeType = 'askMode';
          nodeData = {
            id: nodeId,
            title: step.title,
            mode: 'agentic',
            onDelete: (id: string) => {
              // This will be handled by the parent component
            },
            onTitleChange: (newTitle: string) => {
              // This will be handled by the parent component
            },
          };
          break;
        case 'tldraw':
          nodeType = 'tldrawPersona';
          nodeData = {
            id: nodeId,
            title: step.title,
            onDelete: (id: string) => {
              // This will be handled by the parent component
            },
            onTitleChange: (newTitle: string) => {
              // This will be handled by the parent component
            },
          };
          break;
      }

      // Add step-specific data
      nodeData.stepDescription = step.description;
      nodeData.stepIntent = step.intent;
      nodeData.originalPrompt = prompt;
      nodeData.designMethod = step.designMethod;
      nodeData.framework = step.framework;

      nodes.push({
        id: nodeId,
        type: nodeType,
        position,
        data: nodeData,
      });

      // Create edges between consecutive steps
      if (index > 0) {
        const edgeId = this.generateEdgeId();
        edges.push({
          id: edgeId,
          source: nodes[index - 1].id,
          target: nodeId,
          type: 'smoothstep',
        });
      }
      
      // Update context for next node
      previousNodeContext = `Previous node: ${step.title} - ${step.description}. This node should build upon the information gathered in the previous step.`;
    });

    return { nodes, edges };
  }

  private generateNodeId(): string {
    return `orchestrator-node-${++this.nodeCounter}`;
  }

  private generateEdgeId(): string {
    return `orchestrator-edge-${++this.edgeCounter}`;
  }

  // Method to create a clarification AskMode node when confidence is low
  createClarificationNode(prompt: string, missingContext: string[]): GeneratedNode {
    const nodeId = this.generateNodeId();
    
    return {
      id: nodeId,
      type: 'askMode',
      position: { x: 400, y: 300 },
      data: {
        id: nodeId,
        title: 'Clarification Needed',
        onDelete: (id: string) => {
          // This will be handled by the parent component
        },
        onTitleChange: (newTitle: string) => {
          // This will be handled by the parent component
        },
        clarificationPrompt: prompt,
        missingContext,
        isClarificationNode: true,
      },
    };
  }

  // Method to create a summary/next steps node
  createSummaryNode(plan: WorkflowPlan, results: any[]): GeneratedNode {
    const nodeId = this.generateNodeId();
    
    return {
      id: nodeId,
      type: 'askMode',
      position: { x: 600, y: 400 },
      data: {
        id: nodeId,
        title: 'Next Steps & Summary',
        onDelete: (id: string) => {
          // This will be handled by the parent component
        },
        onTitleChange: (newTitle: string) => {
          // This will be handled by the parent component
        },
        summaryData: {
          originalIntent: plan.intent,
          completedSteps: results.length,
          nextSteps: this.generateNextSteps(plan.intent),
          insights: this.generateInsights(results),
        },
        isSummaryNode: true,
      },
    };
  }

  private generateNextSteps(intent: string): string[] {
    const nextStepsMap: { [key: string]: string[] } = {
      Design: [
        'Validate designs with users',
        'Create high-fidelity prototypes',
        'Develop implementation guidelines',
      ],
      Plan: [
        'Execute the planned strategy',
        'Monitor progress and metrics',
        'Iterate based on results',
      ],
      Analyze: [
        'Present findings to stakeholders',
        'Create action items from insights',
        'Monitor key metrics over time',
      ],
      Validate: [
        'Implement recommended changes',
        'Set up ongoing monitoring',
        'Document lessons learned',
      ],
      Optimize: [
        'Implement optimization changes',
        'Measure impact of improvements',
        'Plan next optimization cycle',
      ],
      Decide: [
        'Communicate decision to team',
        'Create implementation plan',
        'Monitor decision outcomes',
      ],
      Communicate: [
        'Deliver presentation/materials',
        'Gather feedback from audience',
        'Follow up on action items',
      ],
      Persona: [
        'Validate personas with real users',
        'Create user journey maps',
        'Develop design guidelines based on personas',
      ],
    };

    return nextStepsMap[intent] || [
      'Review and refine the solution',
      'Implement recommended actions',
      'Monitor progress and iterate',
    ];
  }

  private async generateInsights(results: any[]): Promise<string[]> {
    try {
      return await OpenAIService.generateActionableInsights(results);
    } catch (error) {
      console.error('Error generating insights:', error);
      return [
        'Workflow completed successfully',
        'All planned steps executed',
        'Ready for next phase of work',
      ];
    }
  }
}

export const orchestrator = new ScopeoutOrchestrator();
