
# Stage 1

## Designing a Priority Inbox for Notifications

### Problem

In a campus app, students get flooded with notifications — placements, results, events, etc. The issue is simple: important things get buried.

So instead of showing everything, we need a **Priority Inbox** that only shows the top **N most important unread notifications** (like top 10 or 15).


### How priority is decided

Not all notifications are equal. Some matter more than others:

* **Placement (highest priority)** → critical deadlines, job opportunities
* **Result (medium priority)** → important but not always urgent
* **Event (lowest priority)** → useful, but not time-sensitive

If two notifications are of the same type, then the **newer one should come first**.



### How we calculate priority

Each notification gets a score:

score = typeWeight × 10^13 + timestamp

Why this works:

* The huge multiplier (`10^13`) makes sure **type always matters more than time**
* The timestamp ensures **newer items rank higher within the same type**

So even if a placement notification is older, it still beats a newer result or event.

---

### Data structure choice

We use a **Min-Heap of size N**.

Why?

* It always keeps the **lowest-priority item at the top**
* That makes it easy to decide whether a new notification should enter the top N

How it works:

* If heap isn’t full → just add
* If full → compare with root

  * If new item is better → replace root
  * If not → ignore

This avoids sorting everything again and again.


### Algorithm (simple flow)

1. Create a min-heap with capacity N
2. Loop through all unread notifications

   * Compute score
   * If heap not full → insert
   * If full and score is higher than root → replace root
   * Else ignore
3. At the end, sort the heap in descending order
4. Return the top N notifications



### Performance

* Building the top N from all notifications → **O(M log N)**
* Adding a new notification → **O(log N)**
* Getting sorted output → **O(N log N)**

Where:

* M = total unread notifications
* N = number of items we want to show


### Handling real-time notifications

Instead of recalculating everything every time:

* When a new notification comes → just insert into heap
* When user opens inbox → return current top N
* When something is marked as read → remove it and refill

This keeps the system fast even with continuous updates.

---

### Why not other approaches?

* Sorting everything every time → too slow
* Bucket by type → doesn’t handle recency properly
* Min-Heap → best balance of speed and accuracy

---

### Edge cases

* Ignore notifications already read
* Missing timestamp → use current time
* Unknown type → assign lowest priority
* No data → return empty list


### Output

You can check sample outputs in the `screenshots/` folder of the project.


