// AI Orchestrator - Routes requests to appropriate provider

const GeminiProvider = require('./providers/GeminiProvider');
const OpenAIProvider = require('./providers/OpenAIProvider');
const GrokProvider = require('./providers/GrokProvider');
const QwenProvider = require('./providers/QwenProvider');

class AIOrchestrator {
    constructor() {
        this.providers = new Map();
        this.currentProvider = null;
        this.fallbackOrder = ['gemini', 'openai', 'grok', 'qwen'];
    }

    /**
     * Register a provider
     * @param {string} name 
     * @param {BaseProvider} provider 
     */
    registerProvider(name, provider) {
        this.providers.set(name, provider);
    }

    /**
     * Get or create provider instance
     * @param {string} name 
     * @param {Object} config 
     * @returns {BaseProvider}
     */
    getProvider(name, config = {}) {
        if (this.providers.has(name)) {
            return this.providers.get(name);
        }

        let provider;
        switch (name.toLowerCase()) {
            case 'gemini':
                provider = new GeminiProvider(config);
                break;
            case 'openai':
                provider = new OpenAIProvider(config);
                break;
            case 'grok':
                provider = new GrokProvider(config);
                break;
            case 'qwen':
                provider = new QwenProvider(config);
                break;
            default:
                throw new Error(`Unknown provider: ${name}`);
        }

        this.providers.set(name, provider);
        return provider;
    }

    /**
     * Analyze segments with specified provider
     * @param {string} providerName 
     * @param {Object} payload 
     * @returns {Promise<Object>}
     */
    async analyze(providerName, payload) {
        const provider = this.getProvider(providerName, {
            apiKey: payload.apiKey,
            model: payload.model
        });

        const result = await provider.analyzeSegments(payload);
        return result;
    }

    /**
     * Analyze with automatic fallback to other providers
     * @param {Object} payload 
     * @returns {Promise<Object>}
     */
    async analyzeWithFallback(payload) {
        const attemptedProviders = [];
        
        for (const providerName of this.fallbackOrder) {
            try {
                console.log(`Attempting analysis with ${providerName}...`);
                const result = await this.analyze(providerName, payload);
                console.log(`Success with ${providerName}`);
                return result;
            } catch (error) {
                console.warn(`${providerName} failed:`, error.message);
                attemptedProviders.push({
                    provider: providerName,
                    error: error.message
                });
                
                // Continue to next provider
                continue;
            }
        }

        // All providers failed
        throw new Error(`All providers failed. Attempts: ${JSON.stringify(attemptedProviders)}`);
    }

    /**
     * Validate API key for a provider
     * @param {string} providerName 
     * @param {string} apiKey 
     * @returns {Promise<boolean>}
     */
    async validateKey(providerName, apiKey) {
        const provider = this.getProvider(providerName, { apiKey });
        return await provider.validateKey();
    }

    /**
     * List available models for a provider
     * @param {string} providerName 
     * @returns {Promise<string[]>}
     */
    async listModels(providerName) {
        const provider = this.getProvider(providerName);
        return await provider.listModels();
    }

    /**
     * Set fallback order
     * @param {string[]} order 
     */
    setFallbackOrder(order) {
        this.fallbackOrder = order;
    }

    /**
     * Get current provider
     * @returns {string|null}
     */
    getCurrentProvider() {
        return this.currentProvider;
    }

    /**
     * Set current provider
     * @param {string} name 
     */
    setCurrentProvider(name) {
        this.currentProvider = name;
    }
}

// Export singleton instance
const orchestrator = new AIOrchestrator();

module.exports = {
    AIOrchestrator,
    orchestrator,
    default: orchestrator
};
