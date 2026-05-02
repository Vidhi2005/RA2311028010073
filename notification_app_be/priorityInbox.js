/**
 * Stage 1: Priority Inbox - Top N Most Important Unread Notifications
 * 
 * Priority is determined by:
 * 1. Notification type weight: Placement (3) > Result (2) > Event (1)
 * 2. Recency: Newer notifications rank higher within same type
 * 
 * Uses a min-heap approach for efficient top-N maintenance.
 */

import { Logger } from "../logging_middleware/index.js";

const logger = new Logger({ context: "PriorityInbox" });

// Priority weights for notification types
const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

/**
 * Calculate priority score for a notification.
 * Higher score = higher priority.
 * Score = typeWeight * 1e13 + timestamp
 * This ensures type weight always dominates, with recency as tiebreaker.
 */
function calculatePriorityScore(notification) {
  const typeWeight = TYPE_WEIGHTS[notification.type] || 0;
  const timestamp = new Date(notification.timestamp || notification.createdAt || Date.now()).getTime();
  return typeWeight * 1e13 + timestamp;
}

/**
 * MinHeap implementation for maintaining top-N elements efficiently.
 * The root is always the LOWEST priority item, so we can quickly
 * check if a new item should replace it.
 */
class MinHeap {
  constructor(maxSize) {
    this.heap = [];
    this.maxSize = maxSize;
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i) { return 2 * i + 1; }
  _right(i) { return 2 * i + 2; }

  _swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  _bubbleUp(i) {
    while (i > 0 && this.heap[this._parent(i)].score > this.heap[i].score) {
      this._swap(i, this._parent(i));
      i = this._parent(i);
    }
  }

  _bubbleDown(i) {
    const n = this.heap.length;
    let smallest = i;
    const left = this._left(i);
    const right = this._right(i);

    if (left < n && this.heap[left].score < this.heap[smallest].score) {
      smallest = left;
    }
    if (right < n && this.heap[right].score < this.heap[smallest].score) {
      smallest = right;
    }
    if (smallest !== i) {
      this._swap(i, smallest);
      this._bubbleDown(smallest);
    }
  }

  insert(item) {
    if (this.heap.length < this.maxSize) {
      this.heap.push(item);
      this._bubbleUp(this.heap.length - 1);
      return true;
    } else if (item.score > this.heap[0].score) {
      // Replace the minimum (lowest priority) with the new higher-priority item
      this.heap[0] = item;
      this._bubbleDown(0);
      return true;
    }
    return false;
  }

  extractAll() {
    // Return all items sorted by priority (highest first)
    return [...this.heap].sort((a, b) => b.score - a.score);
  }
}

/**
 * Find the top N most important unread notifications.
 * Uses min-heap for O(n log N) time complexity.
 * 
 * @param {Array} notifications - Array of notification objects
 * @param {number} n - Number of top notifications to return
 * @returns {Array} Top N notifications sorted by priority
 */
function getTopNPriorityNotifications(notifications, n = 10) {
  logger.info(`Processing ${notifications.length} notifications to find top ${n}`);

  const heap = new MinHeap(n);
  let processedCount = 0;

  for (const notification of notifications) {
    // Only consider unread notifications
    if (notification.read) {
      continue;
    }

    const score = calculatePriorityScore(notification);
    heap.insert({ ...notification, score });
    processedCount++;
  }

  const topN = heap.extractAll().map(({ score, ...notif }) => notif);

  logger.info(`Processed ${processedCount} unread notifications`, {
    totalInput: notifications.length,
    unreadCount: processedCount,
    outputCount: topN.length,
  });

  return topN;
}

/**
 * PriorityInboxManager - Maintains a running top-N as new notifications arrive.
 * Efficient for streaming scenarios.
 */
class PriorityInboxManager {
  constructor(n = 10) {
    this.n = n;
    this.heap = new MinHeap(n);
    this.totalProcessed = 0;
    logger.info(`PriorityInboxManager initialized with N=${n}`);
  }

  /**
   * Add a new notification to the priority inbox.
   * O(log N) per insertion.
   */
  addNotification(notification) {
    if (notification.read) return false;

    const score = calculatePriorityScore(notification);
    const added = this.heap.insert({ ...notification, score });
    this.totalProcessed++;

    if (added) {
      logger.debug(`Notification added/updated in top-${this.n}`, {
        id: notification.id,
        type: notification.type,
        score,
      });
    }
    return added;
  }

  /**
   * Get current top N notifications.
   */
  getTopN() {
    return this.heap.extractAll().map(({ score, ...notif }) => notif);
  }

  getStats() {
    return {
      topNSize: this.heap.size(),
      totalProcessed: this.totalProcessed,
      maxSize: this.n,
    };
  }
}

// --- Demo / Test ---
function runDemo() {
  logger.info("=== Stage 1: Priority Inbox Demo ===");

  // Sample notifications
  const sampleNotifications = [
    { id: 1, type: "Event", message: "Tech Fest 2026 Registration Open", timestamp: "2026-05-01T10:00:00Z", read: false },
    { id: 2, type: "Placement", message: "Google On-Campus Drive - May 5", timestamp: "2026-05-02T08:00:00Z", read: false },
    { id: 3, type: "Result", message: "Semester 6 Results Declared", timestamp: "2026-05-01T14:00:00Z", read: false },
    { id: 4, type: "Event", message: "Hackathon Registration Deadline", timestamp: "2026-05-02T06:00:00Z", read: false },
    { id: 5, type: "Placement", message: "Amazon Internship Applications Open", timestamp: "2026-05-01T09:00:00Z", read: false },
    { id: 6, type: "Result", message: "Internal Assessment Marks Updated", timestamp: "2026-05-02T07:00:00Z", read: false },
    { id: 7, type: "Placement", message: "Microsoft Interview Schedule Released", timestamp: "2026-05-02T09:00:00Z", read: false },
    { id: 8, type: "Event", message: "Cultural Night - May 10", timestamp: "2026-04-30T12:00:00Z", read: false },
    { id: 9, type: "Result", message: "Lab Exam Results Published", timestamp: "2026-04-29T15:00:00Z", read: false },
    { id: 10, type: "Event", message: "Workshop on AI/ML - Register Now", timestamp: "2026-05-02T05:00:00Z", read: false },
    { id: 11, type: "Placement", message: "TCS NQT Scores Released", timestamp: "2026-04-28T10:00:00Z", read: false },
    { id: 12, type: "Result", message: "Revaluation Results Available", timestamp: "2026-05-02T03:00:00Z", read: true }, // READ - should be excluded
    { id: 13, type: "Event", message: "Sports Day - May 15", timestamp: "2026-04-25T09:00:00Z", read: false },
    { id: 14, type: "Placement", message: "Infosys Pool Drive - May 8", timestamp: "2026-05-01T11:00:00Z", read: false },
    { id: 15, type: "Result", message: "Project Review Grades Posted", timestamp: "2026-05-01T16:00:00Z", read: false },
  ];

  // Get top 10
  const top10 = getTopNPriorityNotifications(sampleNotifications, 10);

  logger.info("=== Top 10 Priority Notifications ===");
  top10.forEach((notif, index) => {
    logger.info(`#${index + 1}: [${notif.type}] ${notif.message}`, {
      id: notif.id,
      timestamp: notif.timestamp,
    });
  });

  // Demo streaming scenario
  logger.info("\n=== Streaming Demo: New notification arrives ===");
  const manager = new PriorityInboxManager(10);
  
  // Add existing notifications
  sampleNotifications.forEach((n) => manager.addNotification(n));
  
  // New high-priority notification arrives
  const newNotification = {
    id: 16,
    type: "Placement",
    message: "URGENT: Meta hiring event tomorrow!",
    timestamp: "2026-05-02T10:00:00Z",
    read: false,
  };
  manager.addNotification(newNotification);

  logger.info("Updated top 10 after new notification:");
  manager.getTopN().forEach((notif, index) => {
    logger.info(`#${index + 1}: [${notif.type}] ${notif.message}`);
  });

  logger.info("Stats:", manager.getStats());
}

// Run if executed directly
runDemo();

export { getTopNPriorityNotifications, PriorityInboxManager, calculatePriorityScore, TYPE_WEIGHTS };
