// Premiere Bridge - Connects CEP Panel with Premiere Pro
// This module handles communication between the panel UI and Premiere's ExtendScript

class PremiereBridge {
    constructor() {
        this.csInterface = null;
        this.isInitialized = false;
    }

    /**
     * Initialize the bridge with CSInterface
     */
    init() {
        if (typeof CSInterface !== 'undefined') {
            this.csInterface = new CSInterface();
            this.isInitialized = true;
            console.log('[PremiereBridge] Initialized with CSInterface');
            return true;
        }
        console.warn('[PremiereBridge] CSInterface not available - running in standalone mode');
        return false;
    }

    /**
     * Call ExtendScript function in Premiere Pro
     * @param {string} functionName - Name of the function to call
     * @param {any} params - Parameters to pass
     * @returns {Promise<any>}
     */
    async callExtendScript(functionName, params = null) {
        return new Promise((resolve, reject) => {
            if (!this.isInitialized) {
                // Standalone mode - return mock data
                console.log(`[PremiereBridge] Mock call: ${functionName}`);
                resolve(this.getMockData(functionName));
                return;
            }

            const script = `
                try {
                    var result = ${functionName}(${params ? JSON.stringify(params) : ''});
                    JSON.stringify(result);
                } catch (e) {
                    JSON.stringify({ error: e.toString() });
                }
            `;

            this.csInterface.evalScript(script, (result) => {
                try {
                    const parsed = JSON.parse(result);
                    if (parsed.error) {
                        reject(new Error(parsed.error));
                    } else {
                        resolve(parsed);
                    }
                } catch (e) {
                    reject(new Error(`Failed to parse result: ${result}`));
                }
            });
        });
    }

    /**
     * Get current sequence info from Premiere
     * @returns {Promise<Object>}
     */
    async getCurrentSequence() {
        return await this.callExtendScript('getCurrentSequenceInfo');
    }

    /**
     * Get all clips from active sequence
     * @returns {Promise<Array>}
     */
    async getSequenceClips() {
        return await this.callExtendScript('getSequenceClips');
    }

    /**
     * Get transcript data from sequence
     * @returns {Promise<Object>}
     */
    async getTranscriptData() {
        return await this.callExtendScript('getTranscriptData');
    }

    /**
     * Get markers from sequence
     * @returns {Promise<Object>}
     */
    async getSequenceMarkers() {
        return await this.callExtendScript('getSequenceMarkers');
    }

    /**
     * Duplicate current sequence
     * @param {string} newName - Name for new sequence
     * @returns {Promise<Object>}
     */
    async duplicateSequence(newName) {
        return await this.callExtendScript('duplicateSequence', [newName]);
    }

    /**
     * Apply cut plan to sequence
     * @param {Object} cutPlan - Cut plan from AI analysis
     * @returns {Promise<Object>}
     */
    async applyCutPlan(cutPlan) {
        return await this.callExtendScript('applyCutPlan', [cutPlan]);
    }

    /**
     * Export sequence report
     * @param {Object} reportData - Report data
     * @returns {Promise<Object>}
     */
    async exportReport(reportData) {
        return await this.callExtendScript('exportSequenceReport', [reportData]);
    }

    /**
     * Test connection to Premiere
     * @returns {Promise<Object>}
     */
    async testConnection() {
        return await this.callExtendScript('testConnection');
    }

    /**
     * Get mock data for standalone testing
     * @param {string} functionName
     * @returns {Object}
     */
    getMockData(functionName) {
        const mockData = {
            getCurrentSequenceInfo: {
                success: true,
                sequenceName: 'Demo Sequence',
                duration: 720,
                videoTracks: 3,
                audioTracks: 5
            },
            getSequenceClips: {
                success: true,
                clips: [
                    { name: 'Clip_001', start: 0, end: 15.5, duration: 15.5, inPoint: 0, outPoint: 15.5 },
                    { name: 'Clip_002', start: 15.5, end: 32.0, duration: 16.5, inPoint: 2.0, outPoint: 18.5 },
                    { name: 'Clip_003', start: 32.0, end: 48.5, duration: 16.5, inPoint: 0, outPoint: 16.5 }
                ],
                totalClips: 3
            },
            getTranscriptData: {
                success: true,
                segments: [
                    { id: 'seg_001', start: 0, end: 15.5, duration: 15.5, text: 'Welcome to our tutorial today.', speaker: 'Host', hasMarker: false },
                    { id: 'seg_002', start: 15.5, end: 32.0, duration: 16.5, text: 'We\'re going to learn something amazing.', speaker: 'Host', hasMarker: true },
                    { id: 'seg_003', start: 32.0, end: 48.5, duration: 16.5, text: 'Let\'s get started with the first step.', speaker: 'Host', hasMarker: false }
                ]
            },
            getSequenceMarkers: {
                success: true,
                markers: [
                    { time: 15.5, duration: 0, name: 'Key Point', comment: 'Important section', type: 'Chapter' }
                ],
                totalMarkers: 1
            },
            duplicateSequence: {
                success: true,
                newSequenceName: 'Demo Sequence_ROUGH_CUT',
                message: 'Sequence duplicated successfully'
            },
            applyCutPlan: {
                success: true,
                cutsApplied: 5,
                message: 'Cut plan applied successfully'
            },
            exportSequenceReport: {
                success: true,
                report: { timestamp: new Date().toISOString() },
                message: 'Report generated successfully'
            },
            testConnection: {
                success: true,
                message: 'Connection successful',
                timestamp: new Date().toISOString()
            }
        };

        return mockData[functionName] || { success: true, data: null };
    }

    /**
     * Convert seconds to timecode format
     * @param {number} seconds
     * @returns {string}
     */
    secondsToTimecode(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        const frames = Math.floor((seconds % 1) * 30);

        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
    }

    /**
     * Convert timecode to seconds
     * @param {string} timecode
     * @returns {number}
     */
    timecodeToSeconds(timecode) {
        const parts = timecode.split(':').map(Number);
        if (parts.length === 4) {
            return parts[0] * 3600 + parts[1] * 60 + parts[2] + parts[3] / 30;
        }
        return 0;
    }
}

// Singleton instance
const bridge = new PremiereBridge();

// Auto-initialize if in CEP environment
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        bridge.init();
    });
}

// Export for different environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PremiereBridge, bridge };
} else if (typeof window !== 'undefined') {
    window.PremiereBridge = PremiereBridge;
    window.bridge = bridge;
}
