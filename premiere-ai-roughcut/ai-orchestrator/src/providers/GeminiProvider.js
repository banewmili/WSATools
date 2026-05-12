// Google Gemini Provider Implementation

const BaseProvider = require('./BaseProvider');

class GeminiProvider extends BaseProvider {
    constructor(config = {}) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
        this.defaultModel = 'gemini-1.5-pro';
    }

    /**
     * Validate Gemini API key
     */
    async validateKey() {
        if (!this.apiKey) {
            return false;
        }
        
        // Simple format check - Gemini keys are typically 39 characters
        return this.apiKey.length >= 30;
    }

    /**
     * List available Gemini models
     */
    async listModels() {
        const models = [
            'gemini-2.0-flash',
            'gemini-2.0-flash-lite',
            'gemini-1.5-pro',
            'gemini-1.5-flash',
            'gemini-1.5-flash-8b'
        ];
        return models;
    }

    /**
     * Analyze segments using Gemini API
     */
    async analyzeSegments(payload) {
        const model = payload.model || this.defaultModel;
        const promptData = JSON.parse(this.buildPrompt(payload));
        
        const url = `${this.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`;
        
        const requestBody = {
            contents: [{
                parts: [{
                    text: promptData.user
                }]
            }],
            generationConfig: {
                temperature: 0.2,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 4096,
                responseMimeType: 'application/json'
            }
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody),
                timeout: this.timeout
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`);
            }

            const result = await response.json();
            
            // Extract text from Gemini response
            const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
            
            if (!textResponse) {
                throw new Error('No response text from Gemini');
            }

            const parsedResponse = this.parseResponse(textResponse);
            
            if (!this.validateResponse(parsedResponse)) {
                throw new Error('Invalid response structure from Gemini');
            }

            return {
                success: true,
                provider: 'gemini',
                model: model,
                ...parsedResponse
            };

        } catch (error) {
            console.error('Gemini analysis failed:', error);
            throw error;
        }
    }
}

module.exports = GeminiProvider;
