// Base Provider Class for AI Providers
// All providers must extend this class

class BaseProvider {
    constructor(config = {}) {
        this.apiKey = config.apiKey || '';
        this.model = config.model || '';
        this.baseUrl = config.baseUrl || '';
        this.timeout = config.timeout || 30000;
    }

    /**
     * Validate API key format
     * @returns {Promise<boolean>}
     */
    async validateKey() {
        throw new Error('validateKey() must be implemented by subclass');
    }

    /**
     * List available models for this provider
     * @returns {Promise<string[]>}
     */
    async listModels() {
        throw new Error('listModels() must be implemented by subclass');
    }

    /**
     * Analyze segments and return cut plan
     * @param {Object} payload - Analysis request payload
     * @returns {Promise<Object>} - Analysis result
     */
    async analyzeSegments(payload) {
        throw new Error('analyzeSegments() must be implemented by subclass');
    }

    /**
     * Build the prompt for AI analysis
     * @param {Object} payload 
     * @returns {string}
     */
    buildPrompt(payload) {
        const { projectGoal, targetDuration, segments, rules, userPrompt, mode } = payload;

        const systemPrompt = `You are an expert video editor assistant. Your task is to analyze video transcript segments and recommend which segments to keep or cut to achieve a target duration while maintaining story coherence.

Output your response in valid JSON format with this structure:
{
  "selectedSegmentIds": ["seg_001", "seg_002", ...],
  "trimInstructions": [
    {"segmentId": "seg_001", "trimStart": 0.5, "trimEnd": 1.2, "reason": "Remove pause"}
  ],
  "summaryReason": "Brief explanation of editing decisions",
  "estimatedDuration": 720,
  "confidence": 0.85,
  "warnings": ["Any concerns about the edit"]
}`;

        const segmentsText = segments.map((seg, idx) => {
            return `[${idx + 1}] ID: ${seg.id} | Time: ${seg.start.toFixed(1)}s-${seg.end.toFixed(1)}s (${seg.duration.toFixed(1)}s) | Speaker: ${seg.speaker || 'Unknown'} | Text: "${seg.text}"${seg.hasMarker ? ' [HAS MARKER]' : ''}`;
        }).join('\n');

        const modeInstructions = {
            safe: 'Conservative approach: Only remove obvious filler, silence, retakes, and off-topic content. Preserve most of the original material.',
            balanced: 'Moderate approach: Summarize content while maintaining narrative flow. Remove redundancies and tangents.',
            aggressive: 'Aggressive approach: Prioritize hitting target duration. Cut anything that isn\'t essential to the core message.',
            'story-preserve': 'Story-first approach: Identify and preserve hook (beginning), context (middle setup), and payoff (conclusion). Trim the middle sections more heavily.'
        };

        const userInstruction = `PROJECT GOAL: ${projectGoal || 'Create a coherent edited video'}
TARGET DURATION: ${this.formatDuration(targetDuration)} (${targetDuration} seconds)
TOLERANCE: ±${rules.tolerance || 15} seconds
EDIT MODE: ${mode || 'balanced'} - ${modeInstructions[mode] || modeInstructions.balanced}

RULES:
- ${rules.keepMarkers ? '✓ Keep all segments with markers' : '✗ Markers can be ignored'}
- ${rules.removeSilence ? '✓ Remove silence gaps' : '✗ Preserve silence'}
- ${rules.removeFiller ? '✓ Remove filler words and pauses' : '✗ Keep natural speech patterns'}
- ${rules.preserveOrder ? '✓ Maintain chronological order' : '✗ Reordering allowed'}
- Minimum clip duration: ${rules.minClipDuration || 2}s
- Maximum clip duration: ${rules.maxClipDuration || 120}s
${rules.keepSpeakers && rules.keepSpeakers.length > 0 ? `- Priority speakers: ${rules.keepSpeakers.join(', ')}` : ''}

SEGMENTS TO ANALYZE (${segments.length} total):
${segmentsText}

USER NOTES: ${userPrompt || 'No additional instructions'}

Analyze these segments and provide your recommended cut plan in JSON format.`;

        return JSON.stringify({
            system: systemPrompt,
            user: userInstruction
        });
    }

    /**
     * Parse response from AI provider
     * @param {string} response 
     * @returns {Object}
     */
    parseResponse(response) {
        try {
            // Try to extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('No valid JSON found in response');
        } catch (e) {
            console.error('Failed to parse AI response:', e);
            throw new Error(`Invalid response format: ${e.message}`);
        }
    }

    /**
     * Format duration for display
     * @param {number} seconds 
     * @returns {string}
     */
    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, '0')}`;
    }

    /**
     * Validate response structure
     * @param {Object} response 
     * @returns {boolean}
     */
    validateResponse(response) {
        const required = ['selectedSegmentIds', 'summaryReason', 'estimatedDuration', 'confidence'];
        return required.every(key => response.hasOwnProperty(key));
    }
}

module.exports = BaseProvider;
