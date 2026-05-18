// Alibaba Qwen Provider Implementation

const BaseProvider = require('./BaseProvider');

class QwenProvider extends BaseProvider {
    constructor(config = {}) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://dashscope.aliyuncs.com/api/v1';
        this.defaultModel = 'qwen-max';
    }

    /**
     * Validate Qwen API key
     */
    async validateKey() {
        if (!this.apiKey) {
            return false;
        }
        
        // Qwen keys are typically long strings
        return this.apiKey.length >= 20;
    }

    /**
     * List available Qwen models
     */
    async listModels() {
        const models = [
            'qwen-max',
            'qwen-max-longcontext',
            'qwen-plus',
            'qwen-turbo',
            'qwen-vl-max'
        ];
        return models;
    }

    /**
     * Analyze segments using Qwen API
     */
    async analyzeSegments(payload) {
        const model = payload.model || this.defaultModel;
        const promptData = JSON.parse(this.buildPrompt(payload));
        
        const url = `${this.baseUrl}/services/aigc/text-generation/generation`;
        
        const requestBody = {
            model: model,
            input: {
                messages: [
                    {
                        role: 'system',
                        content: promptData.system
                    },
                    {
                        role: 'user',
                        content: promptData.user
                    }
                ]
            },
            parameters: {
                temperature: 0.2,
                max_tokens: 4096,
                result_format: 'json'
            }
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
                throw new Error(`Qwen API error: ${errorData.message || response.statusText}`);
            }

            const result = await response.json();
            
            // Extract text from Qwen response
            const textResponse = result.output?.choices?.[0]?.message?.content;
            
            if (!textResponse) {
                throw new Error('No response text from Qwen');
            }

            const parsedResponse = this.parseResponse(textResponse);
            
            if (!this.validateResponse(parsedResponse)) {
                throw new Error('Invalid response structure from Qwen');
            }

            return {
                success: true,
                provider: 'qwen',
                model: model,
                usage: result.usage,
                ...parsedResponse
            };

        } catch (error) {
            console.error('Qwen analysis failed:', error);
            throw error;
        }
    }
}

module.exports = QwenProvider;
