/**
 * Preset Manager - Load and manage prompt presets from storage-logs
 * 
 * This module handles loading, caching, and searching preset prompts
 * from the presets.json file in storage-logs/data/
 */

class PresetManager {
  constructor() {
    this.presets = null;
    this.cache = new Map();
    this.lastLoaded = null;
  }

  /**
   * Load presets from JSON file
   * @param {string} presetPath - Path to presets.json file
   * @returns {Promise<Object>} Loaded presets data
   */
  async loadPresets(presetPath = './storage-logs/data/presets.json') {
    try {
      // In CEP environment, use CSInterface to read file
      if (typeof window !== 'undefined' && window.cep) {
        const response = await fetch(presetPath);
        this.presets = await response.json();
      } else {
        // Node.js environment
        const fs = require('fs');
        const path = require('path');
        const fullPath = path.resolve(__dirname, presetPath);
        const content = fs.readFileSync(fullPath, 'utf8');
        this.presets = JSON.parse(content);
      }
      
      this.lastLoaded = Date.now();
      this.buildCache();
      
      console.log(`[PresetManager] Loaded ${this.getTotalPresetCount()} presets`);
      return this.presets;
    } catch (error) {
      console.error('[PresetManager] Failed to load presets:', error);
      throw error;
    }
  }

  /**
   * Build cache for fast lookups
   */
  buildCache() {
    if (!this.presets) return;

    this.cache.clear();

    // Cache category presets
    if (this.presets.categories) {
      this.presets.categories.forEach(category => {
        if (category.presets) {
          category.presets.forEach(preset => {
            const key = `${category.id}:${preset.id}`;
            this.cache.set(key, {
              ...preset,
              category: category.id,
              categoryName: category.name,
              categoryIcon: category.icon
            });
          });
        }
      });
    }

    // Cache global presets
    if (this.presets.globalPresets) {
      this.presets.globalPresets.forEach(preset => {
        const key = `global:${preset.id}`;
        this.cache.set(key, {
          ...preset,
          category: 'global',
          categoryName: 'Global Presets',
          categoryIcon: '⚙️'
        });
      });
    }

    // Cache custom slots
    if (this.presets.customPromptSlots) {
      this.presets.customPromptSlots.forEach(preset => {
        const key = `custom:${preset.id}`;
        this.cache.set(key, {
          ...preset,
          category: 'custom',
          categoryName: 'Custom Prompts',
          categoryIcon: '✏️'
        });
      });
    }
  }

  /**
   * Get total number of presets
   * @returns {number} Total preset count
   */
  getTotalPresetCount() {
    let count = 0;
    if (this.presets?.categories) {
      this.presets.categories.forEach(cat => {
        count += cat.presets?.length || 0;
      });
    }
    count += this.presets?.globalPresets?.length || 0;
    return count;
  }

  /**
   * Get all categories with their presets
   * @returns {Array} Array of categories with presets
   */
  getCategories() {
    return this.presets?.categories || [];
  }

  /**
   * Get presets by category ID
   * @param {string} categoryId - Category ID
   * @returns {Array} Array of presets in category
   */
  getPresetsByCategory(categoryId) {
    const category = this.presets?.categories?.find(c => c.id === categoryId);
    return category?.presets || [];
  }

  /**
   * Get global presets
   * @returns {Array} Array of global presets
   */
  getGlobalPresets() {
    return this.presets?.globalPresets || [];
  }

  /**
   * Get custom prompt slots
   * @returns {Array} Array of custom prompt slots
   */
  getCustomSlots() {
    return this.presets?.customPromptSlots || [];
  }

  /**
   * Get specific preset by key (category:preset)
   * @param {string} key - Preset key (e.g., "interview:interview-clean")
   * @returns {Object|null} Preset object or null
   */
  getPresetByKey(key) {
    return this.cache.get(key) || null;
  }

  /**
   * Get preset by ID (searches all categories)
   * @param {string} presetId - Preset ID
   * @returns {Object|null} Preset object or null
   */
  getPresetById(presetId) {
    for (const [key, preset] of this.cache.entries()) {
      if (preset.id === presetId) {
        return preset;
      }
    }
    return null;
  }

  /**
   * Search presets by tag
   * @param {string} tag - Tag to search for
   * @returns {Array} Matching presets
   */
  searchByTag(tag) {
    const results = [];
    const searchTag = tag.toLowerCase();
    
    for (const preset of this.cache.values()) {
      if (preset.tags?.some(t => t.toLowerCase().includes(searchTag))) {
        results.push(preset);
      }
    }
    
    return results;
  }

  /**
   * Search presets by keyword in name or prompt
   * @param {string} keyword - Keyword to search for
   * @returns {Array} Matching presets
   */
  searchByKeyword(keyword) {
    const results = [];
    const searchLower = keyword.toLowerCase();
    
    for (const preset of this.cache.values()) {
      const nameMatch = preset.name?.toLowerCase().includes(searchLower);
      const promptMatch = preset.prompt?.toLowerCase().includes(searchLower);
      const categoryMatch = preset.categoryName?.toLowerCase().includes(searchLower);
      
      if (nameMatch || promptMatch || categoryMatch) {
        results.push(preset);
      }
    }
    
    return results;
  }

  /**
   * Get presets by mode (safe/balanced/aggressive)
   * @param {string} mode - Mode filter
   * @returns {Array} Matching presets
   */
  getPresetsByMode(mode) {
    const results = [];
    
    for (const preset of this.cache.values()) {
      if (preset.mode === mode) {
        results.push(preset);
      }
    }
    
    return results;
  }

  /**
   * Save custom prompt to slot
   * @param {string} slotId - Custom slot ID (custom-1, custom-2, etc.)
   * @param {Object} presetData - Preset data to save
   * @returns {boolean} Success status
   */
  async saveCustomPreset(slotId, presetData) {
    if (!this.presets) {
      await this.loadPresets();
    }

    const slotIndex = this.presets.customPromptSlots?.findIndex(
      s => s.id === slotId
    );

    if (slotIndex === -1) {
      console.error('[PresetManager] Custom slot not found:', slotId);
      return false;
    }

    // Update the slot
    this.presets.customPromptSlots[slotIndex] = {
      ...this.presets.customPromptSlots[slotIndex],
      ...presetData,
      lastModified: Date.now()
    };

    // Rebuild cache
    this.buildCache();

    // Save back to file
    try {
      if (typeof window !== 'undefined' && window.cep) {
        // CEP environment - would need bridge to write file
        console.warn('[PresetManager] File write requires bridge in CEP environment');
        return false;
      } else {
        // Node.js environment
        const fs = require('fs');
        const path = require('path');
        const presetPath = path.resolve(__dirname, './storage-logs/data/presets.json');
        fs.writeFileSync(presetPath, JSON.stringify(this.presets, null, 2), 'utf8');
        console.log('[PresetManager] Custom preset saved successfully');
        return true;
      }
    } catch (error) {
      console.error('[PresetManager] Failed to save custom preset:', error);
      return false;
    }
  }

  /**
   * Export presets to JSON string
   * @returns {string} JSON string of presets
   */
  exportPresets() {
    return JSON.stringify(this.presets, null, 2);
  }

  /**
   * Import presets from JSON string
   * @param {string} jsonString - JSON string of presets
   * @returns {boolean} Success status
   */
  importPresets(jsonString) {
    try {
      const imported = JSON.parse(jsonString);
      
      // Validate structure
      if (!imported.categories || !imported.version) {
        throw new Error('Invalid preset format');
      }

      this.presets = imported;
      this.buildCache();
      this.lastLoaded = Date.now();
      
      console.log('[PresetManager] Presets imported successfully');
      return true;
    } catch (error) {
      console.error('[PresetManager] Failed to import presets:', error);
      return false;
    }
  }

  /**
   * Get statistics about presets
   * @returns {Object} Preset statistics
   */
  getStats() {
    const stats = {
      totalPresets: this.getTotalPresetCount(),
      categories: this.presets?.categories?.length || 0,
      globalPresets: this.presets?.globalPresets?.length || 0,
      customSlots: this.presets?.customPromptSlots?.length || 0,
      modes: {
        safe: 0,
        balanced: 0,
        aggressive: 0
      },
      tags: new Set()
    };

    // Count modes and collect tags
    for (const preset of this.cache.values()) {
      if (preset.mode) {
        stats.modes[preset.mode] = (stats.modes[preset.mode] || 0) + 1;
      }
      if (preset.tags) {
        preset.tags.forEach(tag => stats.tags.add(tag));
      }
    }

    stats.uniqueTags = stats.tags.size;
    delete stats.tags; // Convert Set to count

    return stats;
  }
}

// Singleton instance
const presetManager = new PresetManager();

// Export for different environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PresetManager, presetManager };
} else if (typeof window !== 'undefined') {
  window.PresetManager = PresetManager;
  window.presetManager = presetManager;
}
