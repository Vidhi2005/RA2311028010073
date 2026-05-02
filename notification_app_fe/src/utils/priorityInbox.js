/**
 * Priority Inbox Logic (Browser-compatible)
 * Reusable from Stage 1 for the frontend.
 */
import logger from "./logger";

const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function calculatePriorityScore(notification) {
  const type = notification.type || notification.notification_type || "";
  const typeWeight = TYPE_WEIGHTS[type] || 0;
  const timestamp = new Date(notification.timestamp || notification.createdAt || notification.created_at || Date.now()).getTime();
  return typeWeight * 1e13 + timestamp;
}

class MinHeap {
  constructor(maxSize) {
    this.heap = [];
    this.maxSize = maxSize;
  }

  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i) { return 2 * i + 1; }
  _right(i) { return 2 * i + 2; }
  _swap(i, j) { [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]]; }

  _bubbleUp(i) {
    while (i > 0 && this.heap[this._parent(i)].score > this.heap[i].score) {
      this._swap(i, this._parent(i));
      i = this._parent(i);
    }
  }

  _bubbleDown(i) {
    const n = this.heap.length;
    let smallest = i;
    const l = this._left(i), r = this._right(i);
    if (l < n && this.heap[l].score < this.heap[smallest].score) smallest = l;
    if (r < n && this.heap[r].score < this.heap[smallest].score) smallest = r;
    if (smallest !== i) { this._swap(i, smallest); this._bubbleDown(smallest); }
  }

  insert(item) {
    if (this.heap.length < this.maxSize) {
      this.heap.push(item);
      this._bubbleUp(this.heap.length - 1);
      return true;
    } else if (item.score > this.heap[0].score) {
      this.heap[0] = item;
      this._bubbleDown(0);
      return true;
    }
    return false;
  }

  extractAll() {
    return [...this.heap].sort((a, b) => b.score - a.score);
  }
}

function getTopNPriorityNotifications(notifications, n = 10) {
  logger.info(`Computing top ${n} priority notifications from ${notifications.length} items`);
  const heap = new MinHeap(n);

  for (const notification of notifications) {
    if (notification.read) continue;
    const score = calculatePriorityScore(notification);
    heap.insert({ ...notification, score });
  }

  return heap.extractAll().map(({ score, ...notif }) => notif);
}

export { getTopNPriorityNotifications, calculatePriorityScore, TYPE_WEIGHTS };
