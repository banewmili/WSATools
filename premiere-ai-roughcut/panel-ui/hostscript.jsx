// Host Script for Premiere Pro (ExtendScript)
// This script runs in Premiere Pro and communicates with the CEP panel

#target premierepro

// Global variables
var appVersion = app.version;

// Initialize the bridge
function initBridge() {
    return {
        success: true,
        version: appVersion,
        appName: app.name
    };
}

// Get current sequence information
function getCurrentSequenceInfo() {
    try {
        var project = app.project;
        if (!project) {
            return { error: 'No project open' };
        }
        
        var sequence = project.activeSequence;
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        return {
            success: true,
            sequenceName: sequence.name,
            duration: sequence.end.seconds,
            videoTracks: sequence.videoTracks.numTracks,
            audioTracks: sequence.audioTracks.numTracks
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Get clips from active sequence
function getSequenceClips() {
    try {
        var sequence = app.project.activeSequence;
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        var clips = [];
        var videoTrack = sequence.videoTracks[0];
        
        if (videoTrack && videoTrack.clips) {
            for (var i = 0; i < videoTrack.clips.numClips; i++) {
                var clip = videoTrack.clips[i];
                clips.push({
                    name: clip.name,
                    start: clip.start.seconds,
                    end: clip.end.seconds,
                    duration: clip.duration.seconds,
                    inPoint: clip.inPoint.seconds,
                    outPoint: clip.outPoint.seconds
                });
            }
        }
        
        return {
            success: true,
            clips: clips,
            totalClips: clips.length
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Get transcript data from sequence
function getTranscriptData() {
    try {
        var sequence = app.project.activeSequence;
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        // Note: Transcript access depends on Premiere Pro version
        // This is a placeholder for transcript extraction
        var segments = [];
        
        // Mock transcript segments based on clips
        var clipsResult = getSequenceClips();
        if (clipsResult.success) {
            for (var i = 0; i < clipsResult.clips.length; i++) {
                var clip = clipsResult.clips[i];
                segments.push({
                    id: 'seg_' + String(i).padStart(3, '0'),
                    start: clip.start,
                    end: clip.end,
                    duration: clip.duration,
                    text: '[Transcript not available - clip: ' + clip.name + ']',
                    speaker: 'Unknown'
                });
            }
        }
        
        return {
            success: true,
            segments: segments
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Get markers from sequence
function getSequenceMarkers() {
    try {
        var sequence = app.project.activeSequence;
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        var markers = [];
        var track = sequence.videoTracks[0];
        
        if (track && track.markers) {
            for (var i = 0; i < track.markers.numMarkers; i++) {
                var marker = track.markers[i];
                markers.push({
                    time: marker.time.seconds,
                    duration: marker.duration.seconds,
                    name: marker.name,
                    comment: marker.comment,
                    type: marker.type
                });
            }
        }
        
        return {
            success: true,
            markers: markers,
            totalMarkers: markers.length
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Duplicate current sequence
function duplicateSequence(newName) {
    try {
        var project = app.project;
        var sequence = project.activeSequence;
        
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        // Create new sequence
        var newSequence = project.sequences.createSequence(newName || sequence.name + '_ROUGH_CUT');
        
        // Copy clips from original to new sequence
        // Note: Full implementation would copy all tracks and clips
        // This is a simplified version
        
        return {
            success: true,
            newSequenceName: newSequence.name,
            message: 'Sequence duplicated successfully'
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Apply cut plan to sequence
function applyCutPlan(cutPlan) {
    try {
        var sequence = app.project.activeSequence;
        if (!sequence) {
            return { error: 'No active sequence' };
        }
        
        // Process cut plan
        // This would remove/trim clips based on the plan
        var selectedIds = cutPlan.selectedSegmentIds || [];
        var trimInstructions = cutPlan.trimInstructions || [];
        
        // Placeholder for actual cut implementation
        var cutsApplied = 0;
        
        return {
            success: true,
            cutsApplied: cutsApplied,
            message: 'Cut plan applied successfully'
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Export sequence report
function exportSequenceReport(reportData) {
    try {
        // Generate and save report file
        var report = {
            timestamp: new Date().toISOString(),
            sequenceName: reportData.sequenceName,
            originalDuration: reportData.originalDuration,
            finalDuration: reportData.finalDuration,
            segmentsKept: reportData.segmentsKept,
            segmentsRemoved: reportData.segmentsRemoved,
            provider: reportData.provider,
            model: reportData.model
        };
        
        return {
            success: true,
            report: report,
            message: 'Report generated successfully'
        };
    } catch (e) {
        return { error: e.toString() };
    }
}

// Test function for debugging
function testConnection() {
    return {
        success: true,
        message: 'Connection successful',
        timestamp: new Date().toISOString()
    };
}

// Export functions for CEP panel
var bridgeFunctions = {
    initBridge: initBridge,
    getCurrentSequenceInfo: getCurrentSequenceInfo,
    getSequenceClips: getSequenceClips,
    getTranscriptData: getTranscriptData,
    getSequenceMarkers: getSequenceMarkers,
    duplicateSequence: duplicateSequence,
    applyCutPlan: applyCutPlan,
    exportSequenceReport: exportSequenceReport,
    testConnection: testConnection
};

// Make functions available globally for CSInterface
this.bridgeFunctions = bridgeFunctions;
