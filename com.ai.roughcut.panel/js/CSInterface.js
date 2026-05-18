# CSInterface.js - Adobe CEP Library
# This is a required library for CEP extensions
# Download from: https://github.com/Adobe-CEP/CSInterface-Enterprise

(function() {
    "use strict";

    /**
     * @class CSInterface
     * @description The CSInterface class provides methods to interact with Adobe CEP applications.
     */
    function CSInterface() {
        this.hostEnvironment = JSON.parse(window.__adobe_cep__.getHostEnvironment());
        this.hostCapabilities = JSON.parse(window.__adobe_cep__.getHostCapabilities());
    }

    /**
     * Returns the host environment information.
     * @returns {Object} The host environment object.
     */
    CSInterface.prototype.getHostEnvironment = function() {
        return this.hostEnvironment;
    };

    /**
     * Returns the host capabilities.
     * @returns {Object} The host capabilities object.
     */
    CSInterface.prototype.getHostCapabilities = function() {
        return this.hostCapabilities;
    };

    /**
     * Closes the extension.
     */
    CSInterface.prototype.closeExtension = function() {
        window.__adobe_cep__.closeExtension();
    };

    /**
     * Opens a URL in the default browser.
     * @param {string} url - The URL to open.
     */
    CSInterface.prototype.openURLInDefaultBrowser = function(url) {
        if (typeof cep !== 'undefined' && cep.util) {
            cep.util.openURLInDefaultBrowser(url);
        } else {
            window.__adobe_cep__.openURLInDefaultBrowser(url);
        }
    };

    /**
     * Evaluates JavaScript code in the host application.
     * @param {string} script - The JavaScript code to evaluate.
     * @param {Function} callback - The callback function to execute when the script completes.
     */
    CSInterface.prototype.evalScript = function(script, callback) {
        window.__adobe_cep__.evalScript(script, callback);
    };

    /**
     * Gets the system path.
     * @param {string} pathType - The type of path to get.
     * @returns {string} The system path.
     */
    CSInterface.prototype.getSystemPath = function(pathType) {
        return window.__adobe_cep__.getSystemPath(pathType);
    };

    /**
     * Registers an event listener.
     * @param {string} type - The event type.
     * @param {Function} listener - The event listener function.
     * @param {Object} obj - The object context for the listener.
     */
    CSInterface.prototype.addEventListener = function(type, listener, obj) {
        window.__adobe_cep__.addEventListener(type, listener, obj);
    };

    /**
     * Removes an event listener.
     * @param {string} type - The event type.
     * @param {Function} listener - The event listener function.
     */
    CSInterface.prototype.removeEventListener = function(type, listener) {
        window.__adobe_cep__.removeEventListener(type, listener);
    };

    /**
     * Dispatches an event.
     * @param {CSEvent} event - The event to dispatch.
     */
    CSInterface.prototype.dispatchEvent = function(event) {
        window.__adobe_cep__.dispatchEvent(event);
    };

    /**
     * Requests Open URL support.
     * @param {string} url - The URL scheme to request.
     */
    CSInterface.prototype.requestOpenURLSupport = function(url) {
        window.__adobe_cep__.requestOpenURLSupport(url);
    };

    /**
     * Enables the key message event.
     */
    CSInterface.prototype.enableKeyMessageInterest = function() {
        window.__adobe_cep__.enableKeyMessageInterest();
    };

    /**
     * Set the title of the extension window.
     * @param {string} title - The title to set.
     */
    CSInterface.prototype.setWindowTitle = function(title) {
        window.__adobe_cep__.invokeSync("setWindowTitle", title);
    };

    /**
     * Get the title of the extension window.
     * @returns {string} The window title.
     */
    CSInterface.prototype.getWindowTitle = function() {
        return window.__adobe_cep__.invokeSync("getWindowTitle", "");
    };

    /**
     * Resize the extension window.
     * @param {number} width - The new width.
     * @param {number} height - The new height.
     */
    CSInterface.prototype.resizeContent = function(width, height) {
        window.__adobe_cep__.resizeContent(width, height);
    };

    /**
     * Register invalid property for APE.
     * @param {string} name - The property name.
     */
    CSInterface.prototype.registerInvalidPropertyForAPE = function(name) {
        window.__adobe_cep__.registerInvalidPropertyForAPE(name);
    };

    /**
     * Update invalid properties for APE.
     * @param {Array} properties - The properties to update.
     */
    CSInterface.prototype.updateInvalidPropertiesForAPE = function(properties) {
        window.__adobe_cep__.updateInvalidPropertiesForAPE(JSON.stringify(properties));
    };

    /**
     * Get scale factor of the host app.
     * @returns {number} The scale factor.
     */
    CSInterface.prototype.getScaleFactor = function() {
        return window.__adobe_cep__.getScaleFactor();
    };

    /**
     * Get the application preference.
     * @param {string} appName - The application name.
     * @param {string} keyName - The preference key name.
     * @returns {string} The preference value.
     */
    CSInterface.prototype.getApplicationPreference = function(appName, keyName) {
        return window.__adobe_cep__.invokeSync("getApplicationPreference", JSON.stringify({ appName: appName, keyName: keyName }));
    };

    /**
     * Check if the extension is running in a debug mode.
     * @returns {boolean} True if debug mode is enabled.
     */
    CSInterface.prototype.isDebugMode = function() {
        return this.hostEnvironment.appDevMode === true;
    };

    /**
     * Load theme color.
     */
    CSInterface.prototype.loadTheme = function() {
        var result = window.__adobe_cep__.invokeSync("loadTheme", "");
        if (this.onThemeColorChanged) {
            this.onThemeColorChanged(JSON.parse(result));
        }
    };

    /**
     * Callback for theme color change.
     * @type {Function}
     */
    CSInterface.prototype.onThemeColorChanged = null;

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CSInterface;
    } else {
        window.CSInterface = CSInterface;
    }

})();
