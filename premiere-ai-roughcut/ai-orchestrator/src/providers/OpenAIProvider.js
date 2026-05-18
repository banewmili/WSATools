// OpenAI Provider Implementation

const BaseProvider = require('./BaseProvider');

class OpenAIProvider extends BaseProvider {
    constructor(config = {}) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
        this.defaultModel = 'gpt-4o';
    }

    /**
     * Validate OpenAI API key
     */
    async validateKey() {
        if (!this.apiKey) {
            return false;
        }
        
        // OpenAI keys start with 'sk-'
        return this.apiKey.startsWith('sk-') && this.apiKey.length >= 20;
    }

    /**
     * List available OpenAI models
     */
    async listModels() {
        const models = [
            'gpt-4o',
            'gpt-4o-mini',
            'gpt-4-turbo',
            'gpt-4',
            'gpt-3.5-turbo'
        ];
        return models;
    }

    /**
     * Analyze segments using OpenAI API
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
            response_format: { type: 'json_object' }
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
                throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
            }

            const result = await response.json();
            
            // Extract text from OpenAI response
            const textResponse = result.choices?.[0]?.message?.content;
            
            if (!textResponse) {
                throw new Error('No response text from OpenAI');
            }

            const parsedResponse = this.parseResponse(textResponse);
            
            if (!this.validateResponse(parsedResponse)) {
                throw new Error('Invalid response structure from OpenAI');
            }

            return {
                success: true,
                provider: 'openai',
                model: model,
                usage: result.usage,
                ...parsedResponse
            };

        } catch (error) {
            console.error('OpenAI analysis failed:', error);
            throw error;
        }
    }
}

module.exports = OpenAIProvider;
