/**
 * Browser-compatible Logging Middleware
 * Replaces all console.log usage as per evaluation requirements.
 */

const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };

const LEVEL_LABELS = {
  [LOG_LEVELS.DEBUG]: "DEBUG",
  [LOG_LEVELS.INFO]: "INFO",
  [LOG_LEVELS.WARN]: "WARN",
  [LOG_LEVELS.ERROR]: "ERROR",
};

class BrowserLogger {
  constructor(options = {}) {
    this.minLevel = options.minLevel ?? LOG_LEVELS.DEBUG;
    this.context = options.context || "APP";
    this.logs = [];
    this.onLog = options.onLog || null;
  }

  _formatTimestamp() {
    return new Date().toISOString();
  }

  _log(level, message, data = null) {
    if (level < this.minLevel) return;
    const timestamp = this._formatTimestamp();
    const label = LEVEL_LABELS[level];
    const logEntry = { timestamp, level: label, context: this.context, message, ...(data !== null && { data }) };
    this.logs.push(logEntry);
    if (this.onLog) this.onLog(logEntry);
    return logEntry;
  }

  debug(message, data = null) { return this._log(LOG_LEVELS.DEBUG, message, data); }
  info(message, data = null) { return this._log(LOG_LEVELS.INFO, message, data); }
  warn(message, data = null) { return this._log(LOG_LEVELS.WARN, message, data); }
  error(message, data = null) { return this._log(LOG_LEVELS.ERROR, message, data); }
  getLogs() { return [...this.logs]; }
  clear() { this.logs = []; }
  child(context) { return new BrowserLogger({ minLevel: this.minLevel, context, onLog: this.onLog }); }
}

const logger = new BrowserLogger({ context: "NotificationApp" });
export { BrowserLogger, LOG_LEVELS };
export default logger;
