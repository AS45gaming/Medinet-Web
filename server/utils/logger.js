/**
 * Logger Utility
 * Centralized logging for the application
 */

class Logger {
    constructor() {
        this.logLevels = {
            ERROR: 0,
            WARN: 1,
            INFO: 2,
            DEBUG: 3
        };
        this.currentLevel = this.logLevels.INFO;
    }

    /**
     * Format log message
     */
    formatMessage(level, message, data = {}) {
        const timestamp = new Date().toISOString();
        const logData = {
            timestamp,
            level,
            message,
            ...data
        };

        // Handle potential circular references when stringifying
        const cache = new Set();
        return JSON.stringify(logData, (key, value) => {
            if (typeof value === 'object' && value !== null) {
                if (cache.has(value)) {
                    return '[Circular]';
                }
                cache.add(value);
            }
            return value;
        });
    }

    /**
     * Log error
     */
    error(message, data = {}) {
        if (this.currentLevel >= this.logLevels.ERROR) {
            console.error(this.formatMessage('ERROR', message, data));
        }
    }

    /**
     * Log warning
     */
    warn(message, data = {}) {
        if (this.currentLevel >= this.logLevels.WARN) {
            console.warn(this.formatMessage('WARN', message, data));
        }
    }

    /**
     * Log info
     */
    info(message, data = {}) {
        if (this.currentLevel >= this.logLevels.INFO) {
            console.log(this.formatMessage('INFO', message, data));
        }
    }

    /**
     * Log debug
     */
    debug(message, data = {}) {
        if (this.currentLevel >= this.logLevels.DEBUG) {
            console.log(this.formatMessage('DEBUG', message, data));
        }
    }

    /**
     * Set log level
     */
    setLevel(level) {
        if (this.logLevels[level] !== undefined) {
            this.currentLevel = this.logLevels[level];
        }
    }
}

export const logger = new Logger();