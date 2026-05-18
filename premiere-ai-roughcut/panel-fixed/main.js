// Premiere AI Rough Cut - Panel UI Logic
// CEP/UXP Panel JavaScript

(function() {
    'use strict';

    // Preset categories and data (loaded from storage-logs)
    const PRESET_CATEGORIES = [
        { id: 'interview', name: 'Interview & Talk Show', icon: '🎙️' },
        { id: 'vlog', name: 'Vlog & Personal Content', icon: '📹' },
        { id: 'news', name: 'News & Documentary', icon: '📰' },
        { id: 'education', name: 'Educational & Tutorial', icon: '📚' },
        { id: 'corporate', name: 'Corporate & Business', icon: '💼' },
        { id: 'creative', name: 'Creative & Entertainment', icon: '🎬' },
        { id: 'social', name: 'Social Media Native', icon: '📱' },
        { id: 'live', name: 'Live Stream & Webinar', icon: '🔴' }
    ];

    const GLOBAL_PRESETS = [
        { id: 'ultra-safe', name: 'Ultra Safe (Minimal Cuts)', mode: 'safe' },
        { id: 'maximum-compression', name: 'Maximum Compression', mode: 'aggressive' },
        { id: 'accessibility-first', name: 'Accessibility First', mode: 'safe' }
    ];

    // State management
    const state = {
        currentSequence: null,
        segments: [],
        cutPlan: null,
        isAnalyzing: false,
        provider: 'gemini',
        apiKey: '',
        model: '',
        loadedPresets: null
    };

    // DOM Elements
    const elements = {
        sequenceName: document.getElementById('sequenceName'),
        provider: document.getElementById('provider'),
        model: document.getElementById('model'),
        apiKey: document.getElementById('apiKey'),
        projectGoal: document.getElementById('projectGoal'),
        userPrompt: document.getElementById('userPrompt'),
        presetPrompt: document.getElementById('presetPrompt'),
        targetMinutes: document.getElementById('targetMinutes'),
        targetSeconds: document.getElementById('targetSeconds'),
        tolerance: document.getElementById('tolerance'),
        minClip: document.getElementById('minClip'),
        maxClip: document.getElementById('maxClip'),
        keepMarkers: document.getElementById('keepMarkers'),
        removeSilence: document.getElementById('removeSilence'),
        removeFiller: document.getElementById('removeFiller'),
        preserveOrder: document.getElementById('preserveOrder'),
        keepSpeakers: document.getElementById('keepSpeakers'),
        btnAnalyze: document.getElementById('btnAnalyze'),
        btnPreview: document.getElementById('btnPreview'),
        btnApply: document.getElementById('btnApply'),
        btnRefresh: document.getElementById('btnRefresh'),
        btnTestConnection: document.getElementById('btnTestConnection'),
        loadingOverlay: document.getElementById('loadingOverlay'),
        loadingText: document.getElementById('loadingText'),
        progressBar: document.getElementById('progressBar'),
        errorToast: document.getElementById('errorToast'),
        errorMessage: document.getElementById('errorMessage'),
        successToast: document.getElementById('successToast'),
        successMessage: document.getElementById('successMessage'),
        previewSummary: document.getElementById('previewSummary'),
        segmentsList: document.getElementById('segmentsList'),
        navItems: document.querySelectorAll('.nav-item'),
        views: document.querySelectorAll('.view')
    };

    // Preset prompts
    const presets = {
        youtube: {
            name: 'YouTube Video',
            goal: 'Create engaging YouTube content with strong hook and retention',
            prompt: 'Keep the hook in the first 15 seconds, maintain high energy throughout, remove long pauses and filler words. Preserve key information and call-to-action at the end.'
        },
        interview: {
            name: 'Interview',
            goal: 'Create concise interview highlights while preserving key insights',
            prompt: 'Keep both interviewer questions and interviewee answers intact. Remove long pauses, umms, ahhs, and off-topic tangents. Preserve emotional moments and key quotes.'
        },
        vlog: {
            name: 'Vlog',
            goal: 'Create engaging vlog with good pacing',
            prompt: 'Keep establishing shots, key activities, and personal commentary. Remove walking transitions, setup time, and repetitive content. Maintain story arc from beginning to end.'
        },
        news: {
            name: 'News Package',
            goal: 'Create tight news package with clear narrative',
            prompt: 'Keep lead-in, key soundbites, B-roll sequences, and sign-off. Remove reporter standups that drag, redundant information, and technical difficulties. Maintain journalistic integrity.'
        },
        talkshow: {
            name: 'Talk Show',
            goal: 'Create entertaining talk show segment',
            prompt: 'Keep host monologue, guest introductions, key conversation moments, and comedic beats. Remove dead air, awkward pauses, and failed jokes. Preserve audience reactions.'
        }
    };

    // Initialize panel
    function init() {
        setupEventListeners();
        loadSavedSettings();
        refreshSequenceInfo();
        loadPresetCategories();
        
        // Set default model based on provider
        updateModelPlaceholder();
    }

    // Setup event listeners
    function setupEventListeners() {
        // Navigation
        elements.navItems.forEach(item => {
            item.addEventListener('click', () => switchView(item.dataset.view));
        });

        // Provider change
        elements.provider.addEventListener('change', () => {
            state.provider = elements.provider.value;
            updateModelPlaceholder();
            saveSettings();
        });

        // Model input
        elements.model.addEventListener('input', saveSettings);

        // API key input
        elements.apiKey.addEventListener('input', saveSettings);

        // Preset prompt selection
        elements.presetPrompt.addEventListener('change', (e) => {
            const presetKey = e.target.value;
            if (presetKey && presets[presetKey]) {
                const preset = presets[presetKey];
                elements.projectGoal.value = preset.goal;
                elements.userPrompt.value = preset.prompt;
            }
        });

        // Action buttons
        elements.btnAnalyze.addEventListener('click', analyzeSequence);
        elements.btnPreview.addEventListener('click', showPreview);
        elements.btnApply.addEventListener('click', applyCuts);
        elements.btnRefresh.addEventListener('click', refreshSequenceInfo);
        elements.btnTestConnection.addEventListener('click', testConnection);

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter to analyze
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                if (!state.isAnalyzing && elements.btnAnalyze.disabled === false) {
                    analyzeSequence();
                }
            }
            // Escape to close toasts
            if (e.key === 'Escape') {
                hideErrorToast();
                hideSuccessToast();
            }
        });
    }

    // Switch view
    function switchView(viewName) {
        elements.navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.view === viewName);
        });
        
        elements.views.forEach(view => {
            view.classList.toggle('active', view.id === `view-${viewName}`);
        });
    }

    // Update model placeholder based on provider
    function updateModelPlaceholder() {
        const provider = elements.provider.value;
        const placeholders = {
            gemini: 'e.g., gemini-1.5-pro, gemini-2.0-flash',
            openai: 'e.g., gpt-4o, gpt-4-turbo, gpt-3.5-turbo',
            grok: 'e.g., grok-2, grok-2-vision',
            qwen: 'e.g., qwen-max, qwen-plus, qwen-turbo'
        };
        elements.model.placeholder = placeholders[provider] || '';
        
        // Set default model
        const defaults = {
            gemini: 'gemini-1.5-pro',
            openai: 'gpt-4o',
            grok: 'grok-2',
            qwen: 'qwen-max'
        };
        elements.model.value = defaults[provider] || '';
    }

    // Load saved settings from localStorage
    function loadSavedSettings() {
        try {
            const saved = localStorage.getItem('premiere-ai-roughcut-settings');
            if (saved) {
                const settings = JSON.parse(saved);
                elements.provider.value = settings.provider || 'gemini';
                elements.model.value = settings.model || '';
                elements.apiKey.value = settings.apiKey || '';
                state.provider = elements.provider.value;
            }
        } catch (e) {
            console.warn('Could not load saved settings:', e);
        }
    }

    // Load preset categories and populate dropdown
    function loadPresetCategories() {
        try {
            // Build category options for preset dropdown
            const presetSelect = elements.presetPrompt;
            
            // Clear existing options
            presetSelect.innerHTML = '<option value="">-- Select a Preset --</option>';
            
            // Add category groups
            PRESET_CATEGORIES.forEach(category => {
                const optgroup = document.createElement('optgroup');
                optgroup.label = `${category.icon} ${category.name}`;
                
                // Get presets for this category from storage-logs
                // In production, this would fetch from presets.json
                const categoryPresets = getCategoryPresets(category.id);
                
                categoryPresets.forEach(preset => {
                    const option = document.createElement('option');
                    option.value = `${category.id}:${preset.id}`;
                    option.textContent = `  ${preset.name} (${preset.mode})`;
                    optgroup.appendChild(option);
                });
                
                presetSelect.appendChild(optgroup);
            });
            
            // Add global presets group
            const globalGroup = document.createElement('optgroup');
            globalGroup.label = '⚙️ Global Presets';
            
            GLOBAL_PRESETS.forEach(preset => {
                const option = document.createElement('option');
                option.value = `global:${preset.id}`;
                option.textContent = `  ${preset.name}`;
                globalGroup.appendChild(option);
            });
            
            presetSelect.appendChild(globalGroup);
            
            console.log(`[UI] Loaded ${PRESET_CATEGORIES.length} preset categories`);
        } catch (e) {
            console.error('[UI] Failed to load preset categories:', e);
        }
    }

    // Get presets for a category (mock data - would load from presets.json)
    function getCategoryPresets(categoryId) {
        const presetData = {
            interview: [
                { id: 'interview-clean', name: 'Clean Interview', mode: 'balanced' },
                { id: 'interview-highlights', name: 'Best Moments', mode: 'aggressive' },
                { id: 'interview-deep', name: 'Deep Dive Preserved', mode: 'safe' }
            ],
            vlog: [
                { id: 'vlog-pacing', name: 'Fast-Paced Vlog', mode: 'aggressive' },
                { id: 'vlog-story', name: 'Storytelling Vlog', mode: 'balanced' },
                { id: 'vlog-travel', name: 'Travel Montage Style', mode: 'aggressive' }
            ],
            news: [
                { id: 'news-package', name: 'TV News Package', mode: 'balanced' },
                { id: 'docu-narrative', name: 'Documentary Narrative', mode: 'safe' },
                { id: 'news-social', name: 'Social Media News Clip', mode: 'aggressive' }
            ],
            education: [
                { id: 'tutorial-step', name: 'Step-by-Step Tutorial', mode: 'safe' },
                { id: 'lecture-condense', name: 'Lecture Condensed', mode: 'balanced' },
                { id: 'course-promo', name: 'Course Preview/Trailer', mode: 'aggressive' }
            ],
            corporate: [
                { id: 'meeting-exec', name: 'Executive Meeting Summary', mode: 'balanced' },
                { id: 'presentation-polish', name: 'Presentation Polish', mode: 'safe' },
                { id: 'training-compliance', name: 'Compliance Training Complete', mode: 'safe' }
            ],
            creative: [
                { id: 'short-film', name: 'Short Film Pacing', mode: 'balanced' },
                { id: 'comedy-sketch', name: 'Comedy Sketch Timing', mode: 'aggressive' },
                { id: 'music-video', name: 'Music Video Rhythm', mode: 'aggressive' }
            ],
            social: [
                { id: 'tiktok-hook', name: 'TikTok Viral Hook', mode: 'aggressive' },
                { id: 'youtube-shorts', name: 'YouTube Shorts Format', mode: 'aggressive' },
                { id: 'instagram-reel', name: 'Instagram Reel Aesthetic', mode: 'balanced' },
                { id: 'linkedin-professional', name: 'LinkedIn Professional Post', mode: 'balanced' }
            ],
            live: [
                { id: 'stream-highlights', name: 'Stream Highlights Package', mode: 'aggressive' },
                { id: 'webinar-ondemand', name: 'Webinar On-Demand Version', mode: 'balanced' },
                { id: 'podcast-live', name: 'Live Podcast to Regular Episode', mode: 'safe' }
            ]
        };
        
        return presetData[categoryId] || [];
    }

    // Save settings to localStorage
    function saveSettings() {
        try {
            const settings = {
                provider: elements.provider.value,
                model: elements.model.value,
                apiKey: elements.apiKey.value
            };
            localStorage.setItem('premiere-ai-roughcut-settings', JSON.stringify(settings));
        } catch (e) {
            console.warn('Could not save settings:', e);
        }
    }

    // Refresh sequence info from Premiere
    function refreshSequenceInfo() {
        // In CEP, this would call CSInterface to communicate with Premiere
        // For now, simulate with mock data
        console.log('Refreshing sequence info...');
        
        // Simulate getting sequence from Premiere
        setTimeout(() => {
            state.currentSequence = {
                name: 'Sequence 01',
                duration: 720, // 12 minutes in seconds
                tracks: 3,
                clips: 45
            };
            
            elements.sequenceName.textContent = `${state.currentSequence.name} (${formatDuration(state.currentSequence.duration)})`;
            showSuccessToast(`Loaded sequence: ${state.currentSequence.name}`);
        }, 500);
    }

    // Test API connection
    async function testConnection() {
        const apiKey = elements.apiKey.value.trim();
        const provider = elements.provider.value;
        const model = elements.model.value.trim();

        if (!apiKey) {
            showErrorToast('Please enter an API key');
            return;
        }

        elements.btnTestConnection.disabled = true;
        elements.btnTestConnection.textContent = 'Testing...';

        try {
            // In production, this would make actual API call
            // Simulating for now
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            showSuccessToast('Connection successful!');
        } catch (error) {
            showErrorToast(`Connection failed: ${error.message}`);
        } finally {
            elements.btnTestConnection.disabled = false;
            elements.btnTestConnection.textContent = 'Test';
        }
    }

    // Analyze sequence
    async function analyzeSequence() {
        if (state.isAnalyzing) return;

        const apiKey = elements.apiKey.value.trim();
        if (!apiKey) {
            showErrorToast('Please enter an API key');
            return;
        }

        state.isAnalyzing = true;
        showLoading(true, 'Reading sequence data...', 10);

        try {
            // Step 1: Get sequence data from Premiere
            updateLoading('Reading sequence data...', 20);
            const sequenceData = await getSequenceData();
            
            // Step 2: Prepare request payload
            updateLoading('Preparing analysis request...', 40);
            const payload = prepareAnalysisPayload(sequenceData);
            
            // Step 3: Send to AI provider
            updateLoading('Sending to AI provider...', 60);
            const analysisResult = await sendToAIProvider(payload);
            
            // Step 4: Process results
            updateLoading('Processing results...', 80);
            state.segments = analysisResult.segments;
            state.cutPlan = analysisResult.cutPlan;
            
            // Step 5: Enable preview button
            updateLoading('Analysis complete!', 100);
            elements.btnPreview.disabled = false;
            elements.btnApply.disabled = false;
            
            setTimeout(() => {
                showLoading(false);
                showSuccessToast(`Analyzed ${state.segments.length} segments`);
                switchView('preview');
            }, 500);

        } catch (error) {
            console.error('Analysis failed:', error);
            showErrorToast(`Analysis failed: ${error.message}`);
            showLoading(false);
        } finally {
            state.isAnalyzing = false;
        }
    }

    // Get sequence data from Premiere (mock implementation)
    async function getSequenceData() {
        // In CEP, this would use CSInterface to call ExtendScript
        // For demo, return mock data
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    sequenceName: 'Sequence 01',
                    totalDuration: 720,
                    segments: generateMockSegments()
                });
            }, 1000);
        });
    }

    // Generate mock segments for demo
    function generateMockSegments() {
        const segments = [];
        let currentTime = 0;
        const speakers = ['Host', 'Guest', 'Narrator'];
        
        for (let i = 0; i < 50; i++) {
            const duration = Math.random() * 20 + 5;
            const text = generateMockTranscript();
            
            segments.push({
                id: `seg_${String(i).padStart(3, '0')}`,
                start: currentTime,
                end: currentTime + duration,
                duration: duration,
                speaker: speakers[Math.floor(Math.random() * speakers.length)],
                text: text,
                shotType: ['closeup', 'medium', 'wide'][Math.floor(Math.random() * 3)],
                hasMarker: Math.random() > 0.9,
                markerType: Math.random() > 0.9 ? 'important' : null
            });
            
            currentTime += duration;
        }
        
        return segments;
    }

    // Generate mock transcript text
    function generateMockTranscript() {
        const phrases = [
            "Welcome back to the show everyone",
            "Today we're going to discuss something really interesting",
            "Let me tell you about my experience with this",
            "That's a great question actually",
            "I think the most important thing to remember is",
            "So what happened next was completely unexpected",
            "This changed everything for us",
            "Let's take a look at some examples",
            "The key takeaway here is really simple",
            "Before we move on I want to emphasize"
        ];
        
        return phrases[Math.floor(Math.random() * phrases.length)];
    }

    // Prepare analysis payload
    function prepareAnalysisPayload(sequenceData) {
        const cutMode = document.querySelector('input[name="cutMode"]:checked').value;
        
        return {
            projectGoal: elements.projectGoal.value.trim(),
            targetDuration: parseInt(elements.targetMinutes.value) * 60 + parseInt(elements.targetSeconds.value),
            tolerance: parseInt(elements.tolerance.value),
            segments: sequenceData.segments.map(seg => ({
                id: seg.id,
                start: seg.start,
                end: seg.end,
                duration: seg.duration,
                speaker: seg.speaker,
                text: seg.text,
                shotType: seg.shotType,
                hasMarker: seg.hasMarker,
                markerType: seg.markerType
            })),
            rules: {
                keepMarkers: elements.keepMarkers.checked,
                keepSpeakers: elements.keepSpeakers.value.split(',').map(s => s.trim()).filter(s => s),
                removeSilence: elements.removeSilence.checked,
                removeFiller: elements.removeFiller.checked,
                preserveOrder: elements.preserveOrder.checked,
                minClipDuration: parseInt(elements.minClip.value),
                maxClipDuration: parseInt(elements.maxClip.value)
            },
            userPrompt: elements.userPrompt.value.trim(),
            mode: cutMode,
            provider: state.provider,
            model: elements.model.value
        };
    }

    // Send to AI provider (mock implementation)
    async function sendToAIProvider(payload) {
        // In production, this would call the bridge service
        // which communicates with the actual AI provider
        console.log('Sending to AI provider:', payload);
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock response
                const selectedIds = payload.segments
                    .filter(() => Math.random() > 0.3)
                    .map(s => s.id);
                
                const segments = payload.segments.map(seg => ({
                    ...seg,
                    keep: selectedIds.includes(seg.id),
                    importanceScore: Math.random(),
                    reason: seg.hasMarker ? 'Has marker' : (selectedIds.includes(seg.id) ? 'High relevance' : 'Low relevance')
                }));
                
                const cutPlan = {
                    selectedSegmentIds: selectedIds,
                    estimatedDuration: segments.filter(s => s.keep).reduce((sum, s) => sum + s.duration, 0),
                    confidence: 0.85,
                    summaryReason: 'Selected segments based on relevance and target duration'
                };
                
                resolve({ segments, cutPlan });
            }, 2000);
        });
    }

    // Show preview
    function showPreview() {
        if (!state.cutPlan) {
            showErrorToast('No analysis results to preview');
            return;
        }

        // Update summary
        const keptSegments = state.segments.filter(s => s.keep);
        const cutSegments = state.segments.filter(s => !s.keep);
        const originalDuration = state.segments.reduce((sum, s) => sum + s.duration, 0);
        const finalDuration = keptSegments.reduce((sum, s) => sum + s.duration, 0);
        
        elements.previewSummary.innerHTML = `
            <div class="summary-stat">Original: <strong>${formatDuration(originalDuration)}</strong></div>
            <div class="summary-stat">Final: <strong>${formatDuration(finalDuration)}</strong></div>
            <div class="summary-stat">Kept: <strong>${keptSegments.length}</strong> segments</div>
            <div class="summary-stat">Cut: <strong>${cutSegments.length}</strong> segments</div>
            <div class="summary-stat">Confidence: <strong>${Math.round(state.cutPlan.confidence * 100)}%</strong></div>
        `;

        // Render segments list
        elements.segmentsList.innerHTML = state.segments.map(seg => `
            <div class="segment-item ${seg.keep ? 'keep' : 'cut'}">
                <div class="segment-time">${formatTime(seg.start)} - ${formatTime(seg.end)}</div>
                <div class="segment-text">${seg.text}</div>
                <div class="segment-reason">${seg.reason}</div>
            </div>
        `).join('');

        switchView('preview');
    }

    // Apply cuts
    async function applyCuts() {
        if (!state.cutPlan) {
            showErrorToast('No cut plan to apply');
            return;
        }

        if (!confirm('This will create a duplicate sequence with the applied cuts. Continue?')) {
            return;
        }

        showLoading(true, 'Creating duplicate sequence...', 20);

        try {
            updateLoading('Applying cuts to sequence...', 50);
            
            // In CEP, this would call ExtendScript to:
            // 1. Duplicate the current sequence
            // 2. Apply the cut plan by removing/trimming clips
            // 3. Generate a report
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            updateLoading('Generating report...', 80);
            await new Promise(resolve => setTimeout(resolve, 500));
            
            updateLoading('Complete!', 100);
            
            setTimeout(() => {
                showLoading(false);
                showSuccessToast('Cuts applied successfully! New sequence created.');
                
                // Save to history
                saveToHistory();
                
                // Reset buttons
                elements.btnPreview.disabled = true;
                elements.btnApply.disabled = true;
            }, 500);

        } catch (error) {
            console.error('Apply cuts failed:', error);
            showErrorToast(`Failed to apply cuts: ${error.message}`);
            showLoading(false);
        }
    }

    // Save job to history
    function saveToHistory() {
        try {
            const history = JSON.parse(localStorage.getItem('premiere-ai-roughcut-history') || '[]');
            const job = {
                id: Date.now(),
                date: new Date().toISOString(),
                sequenceName: state.currentSequence?.name || 'Unknown',
                provider: state.provider,
                model: elements.model.value,
                originalDuration: state.segments.reduce((sum, s) => sum + s.duration, 0),
                finalDuration: state.cutPlan.estimatedDuration,
                segmentsKept: state.segments.filter(s => s.keep).length,
                segmentsTotal: state.segments.length
            };
            history.unshift(job);
            // Keep only last 50 jobs
            history.splice(50);
            localStorage.setItem('premiere-ai-roughcut-history', JSON.stringify(history));
        } catch (e) {
            console.warn('Could not save to history:', e);
        }
    }

    // Loading overlay controls
    function showLoading(show, text = '', progress = 0) {
        if (show) {
            elements.loadingText.textContent = text;
            elements.progressBar.value = progress;
            elements.loadingOverlay.classList.remove('hidden');
        } else {
            elements.loadingOverlay.classList.add('hidden');
        }
    }

    function updateLoading(text, progress) {
        elements.loadingText.textContent = text;
        elements.progressBar.value = progress;
    }

    // Toast notifications
    function showErrorToast(message) {
        elements.errorMessage.textContent = message;
        elements.errorToast.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(hideErrorToast, 5000);
    }

    function hideErrorToast() {
        elements.errorToast.classList.add('hidden');
    }

    function showSuccessToast(message) {
        elements.successMessage.textContent = message;
        elements.successToast.classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(hideSuccessToast, 3000);
    }

    function hideSuccessToast() {
        elements.successToast.classList.add('hidden');
    }

    // Utility functions
    function formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, '0')}`;
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const frames = Math.floor((seconds % 1) * 30); // Assuming 30fps
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
    }

    // Make toast functions globally available for inline handlers
    window.hideErrorToast = hideErrorToast;
    window.hideSuccessToast = hideSuccessToast;

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
