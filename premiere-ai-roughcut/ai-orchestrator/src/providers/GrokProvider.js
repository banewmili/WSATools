// xAI Grok Provider Implementation

const BaseProvider = require('./BaseProvider');

class GrokProvider extends BaseProvider {
    constructor(config = {}) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://api.x.ai/v1';
        this.defaultModel = 'grok-2';
    }

    /**
     * Validate Grok API key
     */
    async validateKey() {
        if (!this.apiKey) {
            return false;
        }
        
        // Grok keys are typically long strings
        return this.apiKey.length >= 20;
    }

    /**
     * List available Grok models
     */
    async listModels() {
        const models = [
            'grok-2',
            'grok-2-vision',
            'grok-beta'
        ];
        return models;
    }

    /**
     * Analyze segments using Grok API
     */
    async analyzeSegments(payload) {
        const model = payload.model || this.defaultModel;
        const promptData = JSON.parse(this.buildPrompt(payload));
        
        const url = `${this.baseUrl}/chat/completions`;
        
        const requestBody = {
            model: model,
            messages: [
                {
                    role: 'system',
                    content: promptData.system
                },
                {
                    role: 'user',
                    content: promptData.user
                }
            ],
            temperature: 0.2,
            max_tokens: 4096,
            stream: false
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(requestBody),
                timeout: this.timeout
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Grok API error: ${errorData.error?.message || response.statusText}`);
            }

            const result = await response.json();
            
            // Extract text from Grok response
            const textResponse = result.choices?.[0]?.message?.content;
            
            if (!textResponse) {
                throw new Error('No response text from Grok');
            }

            const parsedResponse = this.parseResponse(textResponse);
            
            if (!this.validateResponse(parsedResponse)) {
                throw new Error('Invalid response structure from Grok');
            }

            return {
                success: true,
                provider: 'grok',
                model: model,
                ...parsedResponse
            };

        } catch (error) {
            console.error('Grok analysis failed:', error);
            throw error;
        }
    }
}

module.exports = GrokProvider;
