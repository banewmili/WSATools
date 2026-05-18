// Duration Target Optimizer
// Core algorithm for selecting segments to meet target duration

class DurationOptimizer {
    constructor(config = {}) {
        this.targetDuration = config.targetDuration || 0;
        this.tolerance = config.tolerance || 15; // ± seconds
        this.minClipDuration = config.minClipDuration || 2;
        this.maxClipDuration = config.maxClipDuration || 120;
        this.preserveOrder = config.preserveOrder !== false;
    }

    /**
     * Optimize segment selection to meet target duration
     * @param {Array} segments - Array of segment objects with importanceScore
     * @param {Object} constraints - Additional constraints
     * @returns {Object} - Optimization result
     */
    optimize(segments, constraints = {}) {
        const mustKeepIds = constraints.mustKeepIds || [];
        const mustRemoveIds = constraints.mustRemoveIds || [];
        const keepSpeakers = constraints.keepSpeakers || [];

        // Filter and prepare segments
        const availableSegments = segments.filter(seg => {
            // Remove segments that must be removed
            if (mustRemoveIds.includes(seg.id)) return false;
            
            // Apply duration constraints
            if (seg.duration < this.minClipDuration) return false;
            
            return true;
        });

        // Identify must-keep segments
        const mustKeepSegments = availableSegments.filter(seg => {
            if (mustKeepIds.includes(seg.id)) return true;
            if (seg.hasMarker && constraints.keepMarkers) return true;
            if (keepSpeakers.length > 0 && keepSpeakers.includes(seg.speaker)) return true;
            return false;
        });

        // Calculate must-keep duration
        const mustKeepDuration = mustKeepSegments.reduce((sum, seg) => sum + seg.duration, 0);

        // Check if must-keep segments already exceed target
        if (mustKeepDuration > this.targetDuration + this.tolerance) {
            console.warn('Must-keep segments exceed target duration');
        }

        // Get optional segments (not must-keep)
        const optionalSegments = availableSegments.filter(seg => {
            return !mustKeepSegments.find(mk => mk.id === seg.id);
        });

        // Sort optional segments by importance score (descending)
        const sortedOptional = [...optionalSegments].sort((a, b) => {
            return b.importanceScore - a.importanceScore;
        });

        // Greedy selection to reach target duration
        const selectedSegments = [...mustKeepSegments];
        let currentDuration = mustKeepDuration;
        const targetMin = this.targetDuration - this.tolerance;
        const targetMax = this.targetDuration + this.tolerance;

        for (const segment of sortedOptional) {
            // Check if adding this segment would exceed max
            if (currentDuration + segment.duration <= targetMax) {
                selectedSegments.push(segment);
                currentDuration += segment.duration;
                
                // Stop if we've reached the target range
                if (currentDuration >= targetMin) {
                    break;
                }
            }
        }

        // If still below target, try to add more segments even if slightly over
        if (currentDuration < targetMin) {
            for (const segment of sortedOptional) {
                if (!selectedSegments.find(s => s.id === segment.id)) {
                    selectedSegments.push(segment);
                    currentDuration += segment.duration;
                    
                    if (currentDuration >= targetMin) {
                        break;
                    }
                }
            }
        }

        // Sort selected segments by start time to preserve order
        if (this.preserveOrder) {
            selectedSegments.sort((a, b) => a.start - b.start);
        }

        // Generate trim instructions for fine-tuning
        const trimInstructions = this.generateTrimInstructions(selectedSegments, currentDuration);

        // Apply trims
        const finalDuration = this.applyTrims(selectedSegments, trimInstructions);

        return {
            success: true,
            selectedSegmentIds: selectedSegments.map(s => s.id),
            selectedSegments: selectedSegments,
            originalDuration: segments.reduce((sum, s) => sum + s.duration, 0),
            optimizedDuration: finalDuration,
            targetDuration: this.targetDuration,
            tolerance: this.tolerance,
            segmentsKept: selectedSegments.length,
            segmentsRemoved: segments.length - selectedSegments.length,
            trimInstructions: trimInstructions,
            withinTarget: finalDuration >= targetMin && finalDuration <= targetMax,
            confidence: this.calculateConfidence(selectedSegments, segments)
        };
    }

    /**
     * Generate trim instructions for fine-tuning duration
     * @param {Array} segments 
     * @param {number} currentDuration 
     * @returns {Array}
     */
    generateTrimInstructions(segments, currentDuration) {
        const trimInstructions = [];
        const targetMid = this.targetDuration;
        
        // If we're close enough, no trimming needed
        if (Math.abs(currentDuration - targetMid) <= this.tolerance / 2) {
            return trimInstructions;
        }

        // Calculate how much we need to trim
        const excessDuration = currentDuration - targetMid;
        
        if (excessDuration > 0) {
            // Need to trim down
            const trimPerSegment = excessDuration / segments.length;
            
            for (const segment of segments) {
                // Only trim if segment is long enough
                if (segment.duration > this.minClipDuration + 1) {
                    const trimAmount = Math.min(trimPerSegment, 0.5); // Max 0.5s per segment
                    
                    if (trimAmount > 0.1) {
                        trimInstructions.push({
                            segmentId: segment.id,
                            trimStart: 0,
                            trimEnd: trimAmount,
                            reason: 'Duration optimization',
                            newDuration: segment.duration - trimAmount
                        });
                    }
                }
            }
        }

        return trimInstructions;
    }

    /**
     * Apply trim instructions to segments
     * @param {Array} segments 
     * @param {Array} trimInstructions 
     * @returns {number} - Final duration
     */
    applyTrims(segments, trimInstructions) {
        let totalDuration = 0;
        
        for (const segment of segments) {
            const trim = trimInstructions.find(t => t.segmentId === segment.id);
            if (trim) {
                totalDuration += trim.newDuration;
            } else {
                totalDuration += segment.duration;
            }
        }
        
        return totalDuration;
    }

    /**
     * Calculate confidence score for the optimization
     * @param {Array} selectedSegments 
     * @param {Array} allSegments 
     * @returns {number} - Confidence 0-1
     */
    calculateConfidence(selectedSegments, allSegments) {
        let confidence = 1.0;

        // Reduce confidence if we're far from target
        const totalDuration = selectedSegments.reduce((sum, s) => sum + s.duration, 0);
        const deviation = Math.abs(totalDuration - this.targetDuration) / this.targetDuration;
        confidence -= Math.min(deviation * 0.5, 0.3);

        // Reduce confidence if we had to remove many high-importance segments
        const avgImportance = selectedSegments.reduce((sum, s) => sum + (s.importanceScore || 0.5), 0) / selectedSegments.length;
        confidence *= avgImportance;

        // Reduce confidence if segments are too short on average
        const avgSegmentDuration = totalDuration / selectedSegments.length;
        if (avgSegmentDuration < 5) {
            confidence -= 0.1;
        }

        return Math.max(0.1, Math.min(1.0, confidence));
    }

    /**
     * Run optimization in different modes
     * @param {string} mode - safe, balanced, aggressive, story-preserve
     * @param {Array} segments 
     * @param {Object} constraints 
     * @returns {Object}
     */
    optimizeWithMode(mode, segments, constraints = {}) {
        // Adjust importance scores based on mode
        const adjustedSegments = segments.map(seg => ({
            ...seg,
            importanceScore: this.adjustImportanceByMode(seg, mode, segments)
        }));

        // Add mode-specific constraints
        const modeConstraints = { ...constraints };

        if (mode === 'story-preserve') {
            // Mark first and last segments as must-keep
            if (segments.length > 0) {
                modeConstraints.mustKeepIds = [
                    ...(modeConstraints.mustKeepIds || []),
                    segments[0].id, // Hook
                    segments[segments.length - 1].id // Payoff
                ];
            }
        }

        return this.optimize(adjustedSegments, modeConstraints);
    }

    /**
     * Adjust importance score based on mode
     * @param {Object} segment 
     * @param {string} mode 
     * @param {Array} allSegments 
     * @returns {number}
     */
    adjustImportanceByMode(segment, mode, allSegments) {
        let baseScore = segment.importanceScore || 0.5;
        const positionRatio = segment.start / allSegments[allSegments.length - 1].end;

        switch (mode) {
            case 'safe':
                // Boost segments with markers and speakers
                if (segment.hasMarker) baseScore = Math.min(baseScore + 0.3, 1.0);
                break;

            case 'aggressive':
                // Penalize middle segments more
                if (positionRatio > 0.2 && positionRatio < 0.8) {
                    baseScore *= 0.7;
                }
                break;

            case 'story-preserve':
                // Boost beginning and end segments
                if (positionRatio < 0.15 || positionRatio > 0.85) {
                    baseScore = Math.min(baseScore + 0.2, 1.0);
                }
                break;

            case 'balanced':
            default:
                // No adjustment
                break;
        }

        return baseScore;
    }
}

module.exports = DurationOptimizer;
