/**
 * Logging Middleware
 * Custom logging utility for Campus Notifications Microservice.
 * Replaces all console.log usage as per evaluation requirements.
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

const LEVEL_LABELS = {
  [LOG_LEVELS.DEBUG]: "DEBUG",
  [LOG_LEVELS.INFO]: "INFO",
  [LOG_LEVELS.WARN]: "WARN",
  [LOG_LEVELS.ERROR]: "ERROR",
};

const LEVEL_COLORS = {
  [LOG_LEVELS.DEBUG]: "\x1b[36m",  // Cyan
  [LOG_LEVELS.INFO]: "\x1b[32m",   // Green
  [LOG_LEVELS.WARN]: "\x1b[33m",   // Yellow
  [LOG_LEVELS.ERROR]: "\x1b[31m",  // Red
};

const RESET = "\x1b[0m";

class Logger {
  constructor(options = {}) {
    this.minLevel = options.minLevel ?? LOG_LEVELS.DEBUG;
    this.context = options.context || "APP";
    this.logs = [];
  }

  _formatTimestamp() {
    return new Date().toISOString();
  }

  _log(level, message, data = null) {
    if (level < this.minLevel) return;

    const timestamp = this._formatTimestamp();
    const label = LEVEL_LABELS[level];
    const color = LEVEL_COLORS[level];

    const logEntry = {
      timestamp,
      level: label,
      context: this.context,
      message,
      ...(data !== null && { data }),
    };

    this.logs.push(logEntry);

    // Output to stdout/stderr (not console.log)
    const output = `${color}[${timestamp}] [${label}] [${this.context}]${RESET} ${message}`;
    if (level >= LOG_LEVELS.ERROR) {
      process.stderr.write(output + "\n");
    } else {
      process.stdout.write(output + "\n");
    }

    if (data !== null) {
      process.stdout.write(`  └─ Data: ${JSON.stringify(data, null, 2)}\n`);
    }

    return logEntry;
  }

  debug(message, data = null) {
    return this._log(LOG_LEVELS.DEBUG, message, data);
  }

  info(message, data = null) {
    return this._log(LOG_LEVELS.INFO, message, data);
  }

  warn(message, data = null) {
    return this._log(LOG_LEVELS.WARN, message, data);
  }

  error(message, data = null) {
    return this._log(LOG_LEVELS.ERROR, message, data);
  }

  getLogs() {
    return [...this.logs];
  }

  clear() {
    this.logs = [];
  }

  child(context) {
    return new Logger({ minLevel: this.minLevel, context });
  }
}

/**
 * Express/Connect-style HTTP request logging middleware
 */
function requestLogger(logger) {
  return (req, res, next) => {
    const start = Date.now();
    const { method, url, headers } = req;

    logger.info(`→ ${method} ${url}`, {
      userAgent: headers["user-agent"],
      ip: req.ip || req.connection?.remoteAddress,
    });

    const originalEnd = res.end;
    res.end = function (...args) {
      const duration = Date.now() - start;
      logger.info(`← ${method} ${url} ${res.statusCode} (${duration}ms)`);
      originalEnd.apply(this, args);
    };

    next();
  };
}

// Browser-compatible version for frontend use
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

    const logEntry = {
      timestamp,
      level: label,
      context: this.context,
      message,
      ...(data !== null && { data }),
    };

    this.logs.push(logEntry);

    // Callback for UI display
    if (this.onLog) {
      this.onLog(logEntry);
    }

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

// Export for both Node.js and browser
if (typeof module !== "undefined" && module.exports) {
  module.exports = { Logger, BrowserLogger, requestLogger, LOG_LEVELS };
}

export { Logger, BrowserLogger, requestLogger, LOG_LEVELS };
