interface AIResponse {
    content: string;
    model: string;
    timestamp: string;
}

interface AIContext {
    selectedElement?: any;
    canvasState?: any;
    mode: 'ask' | 'agentic';
    prompt?: string;
}

class AIService {
    private openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    private claudeKey = import.meta.env.VITE_CLAUDE_API_KEY;
    private geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    constructor() {
        // Validate that API keys are available
        if (!this.openaiKey) {
            console.warn('OpenAI API key not found in environment variables');
        }
        if (!this.claudeKey) {
            console.warn('Claude API key not found in environment variables');
        }
        if (!this.geminiKey) {
            console.warn('Gemini API key not found in environment variables');
        }
    }

    async askOpenAI(prompt: string, context?: AIContext): Promise<AIResponse> {
        if (!this.openaiKey) {
            throw new Error('OpenAI API key not configured');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.openaiKey}`,
                },
                body: JSON.stringify({
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: this.buildSystemPrompt(context)
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 1000,
                    temperature: 0.7,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return {
                content: data.choices[0].message.content,
                model: 'GPT-4',
                timestamp: new Date().toISOString(),
            };
        } catch (error) {
            console.error('OpenAI API error:', error);
            throw new Error('Failed to get response from OpenAI');
        }
    }

    async askClaude(prompt: string, context?: AIContext): Promise<AIResponse> {
        if (!this.claudeKey) {
            throw new Error('Claude API key not configured');
        }

        try {
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.claudeKey,
                    'anthropic-version': '2023-06-01',
                },
                body: JSON.stringify({
                    model: 'claude-3-sonnet-20240229',
                    max_tokens: 1000,
                    messages: [
                        {
                            role: 'user',
                            content: `${this.buildSystemPrompt(context)}\n\nUser: ${prompt}`
                        }
                    ],
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Claude API error: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return {
                content: data.content[0].text,
                model: 'Claude 3',
                timestamp: new Date().toISOString(),
            };
        } catch (error) {
            console.error('Claude API error:', error);
            throw new Error('Failed to get response from Claude');
        }
    }

    async askGemini(prompt: string, context?: AIContext): Promise<AIResponse> {
        if (!this.geminiKey) {
            throw new Error('Gemini API key not configured');
        }

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `${this.buildSystemPrompt(context)}\n\nUser: ${prompt}`
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        maxOutputTokens: 1000,
                        temperature: 0.7,
                    },
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return {
                content: data.candidates[0].content.parts[0].text,
                model: 'Gemini 1.5',
                timestamp: new Date().toISOString(),
            };
        } catch (error) {
            console.error('Gemini API error:', error);
            throw new Error('Failed to get response from Gemini');
        }
    }

    private buildSystemPrompt(context?: AIContext): string {
        let systemPrompt = `You are an AI assistant for a design and collaboration tool called Scopeout. You help users with design thinking, product development, and canvas-based workflows.

Current context:
- Mode: ${context?.mode || 'ask'}
- Canvas elements: ${context?.canvasState?.nodes?.length || 0} nodes
- Selected element: ${context?.selectedElement ? `${context.selectedElement.type} - ${context.selectedElement.data?.title || 'Untitled'}` : 'None'}

Instructions:
`;

        if (context?.mode === 'agentic') {
            systemPrompt += `
You are in AGENTIC mode. You can take actions on the canvas:
- If a specific element is selected, suggest modifications or improvements
- If no element is selected, suggest new elements to create
- Provide actionable suggestions that can be implemented
- Be specific about what changes to make
- Focus on design thinking and product development workflows
`;
        } else {
            systemPrompt += `
You are in ASK mode. Provide helpful answers and guidance:
- Answer questions about design thinking methodologies
- Explain product development concepts
- Provide tips for using the canvas effectively
- Help with brainstorming and ideation
- Be conversational and supportive
`;
        }

        return systemPrompt;
    }

    async getAIResponse(prompt: string, model: string, context?: AIContext): Promise<AIResponse> {
        switch (model.toLowerCase()) {
            case 'gpt-4':
                return this.askOpenAI(prompt, context);
            case 'claude-3':
            case 'claude 3':
                return this.askClaude(prompt, context);
            case 'gemini-1.5':
            case 'gemini 1.5':
                return this.askGemini(prompt, context);
            default:
                return this.askOpenAI(prompt, context); // Default to OpenAI
        }
    }

    async generateAgenticAction(prompt: string, context: AIContext): Promise<{
        action: string;
        description: string;
        modifications?: any;
    }> {
        const aiResponse = await this.getAIResponse(
            `Based on this prompt: "${prompt}", what action should I take? 
      If an element is selected, suggest specific modifications.
      If no element is selected, suggest new elements to create.
      Respond with a clear action plan.`,
            'gpt-4',
            { ...context, mode: 'agentic' }
        );

        // Parse the AI response to extract action details
        const actionMatch = aiResponse.content.match(/action:\s*(.+)/i);
        const descriptionMatch = aiResponse.content.match(/description:\s*(.+)/i);

        return {
            action: actionMatch ? actionMatch[1].trim() : 'modify_element',
            description: descriptionMatch ? descriptionMatch[1].trim() : aiResponse.content,
            modifications: this.parseModifications(aiResponse.content),
        };
    }

    private parseModifications(content: string): any {
        // Simple parsing logic - in a real implementation, you'd want more sophisticated parsing
        const modifications: any = {};

        if (content.toLowerCase().includes('title')) {
            modifications.title = 'AI Modified Title';
        }
        if (content.toLowerCase().includes('color')) {
            modifications.color = '#2B776E';
        }
        if (content.toLowerCase().includes('content')) {
            modifications.content = 'AI generated content based on your prompt';
        }

        return modifications;
    }
}

export const aiService = new AIService();
export type { AIResponse, AIContext };
