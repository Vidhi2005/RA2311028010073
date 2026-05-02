/**
 * API Service for Campus Notifications
 * Handles authentication and notification fetching from evaluation server.
 * Uses Vite proxy (/api) to avoid CORS issues in the browser.
 */
import logger from "../utils/logger";

// Use Vite proxy to avoid CORS — requests to /api are forwarded to the evaluation server
const BASE_URL = "/api";

// Credentials from registration
const CREDENTIALS = {
  email: "vp8aborat@gmail.com",
  name: "Vidhi",
  rollNo: "RA2311028010073",
  accessCode: "QkbpxH",
  githubUsername: "Vidhi2005",
  mobileNo: "9876543210",
};

let cachedToken = null;
let tokenExpiry = 0;

/**
 * Fallback sample notifications for when the API server is unavailable.
 * Uses the same data from Stage 1 Priority Inbox demo.
 */
function getFallbackNotifications(notification_type = "") {
  const allNotifications = [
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
    { id: 12, type: "Result", message: "Revaluation Results Available", timestamp: "2026-05-02T03:00:00Z", read: false },
    { id: 13, type: "Event", message: "Sports Day - May 15", timestamp: "2026-04-25T09:00:00Z", read: false },
    { id: 14, type: "Placement", message: "Infosys Pool Drive - May 8", timestamp: "2026-05-01T11:00:00Z", read: false },
    { id: 15, type: "Result", message: "Project Review Grades Posted", timestamp: "2026-05-01T16:00:00Z", read: false },
    { id: 16, type: "Placement", message: "URGENT: Meta hiring event tomorrow!", timestamp: "2026-05-02T10:00:00Z", read: false },
    { id: 17, type: "Event", message: "IEEE Conference Registration Open", timestamp: "2026-05-01T08:00:00Z", read: false },
    { id: 18, type: "Result", message: "Mid-Semester Exam Results Out", timestamp: "2026-04-30T14:00:00Z", read: false },
    { id: 19, type: "Placement", message: "Wipro Elite NLTH - Apply Now", timestamp: "2026-04-29T09:00:00Z", read: false },
    { id: 20, type: "Event", message: "Annual Day Rehearsal Schedule", timestamp: "2026-04-28T16:00:00Z", read: false },
  ];

  if (notification_type) {
    return allNotifications.filter((n) => n.type === notification_type);
  }
  return allNotifications;
}

/**
 * Get auth token (with caching)
 */
async function getAuthToken() {
  // If we have a valid cached token, return it
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  logger.info("Fetching new auth token...");

  try {
    // First try to register (in case not registered yet)
    try {
      await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(CREDENTIALS),
      });
    } catch (e) {
      // Registration might fail if already registered, that's ok
      logger.warn("Registration request failed (may already be registered)", { error: e.message });
    }

    // Get auth token
    const authResp = await fetch(`${BASE_URL}/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: CREDENTIALS.email,
        name: CREDENTIALS.name,
        rollNo: CREDENTIALS.rollNo,
        accessCode: CREDENTIALS.accessCode,
        clientID: CREDENTIALS.clientID || "",
        clientSecret: CREDENTIALS.clientSecret || "",
      }),
    });

    if (!authResp.ok) {
      const errText = await authResp.text();
      logger.error("Auth failed", { status: authResp.status, error: errText });
      throw new Error(`Auth failed (${authResp.status}): ${errText}`);
    }

    const authData = await authResp.json();
    cachedToken = authData.access_token || authData.token || authData.accessToken;
    // Cache for 10 minutes
    tokenExpiry = Date.now() + 10 * 60 * 1000;

    logger.info("Auth token obtained successfully");
    return cachedToken;
  } catch (error) {
    logger.error("Failed to get auth token", { error: error.message });
    throw error;
  }
}

/**
 * Fetch notifications from the API
 * Falls back to sample data if the API is unreachable.
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Number of notifications per page
 * @param {number} params.page - Page number
 * @param {string} params.notification_type - Filter by type: "Event", "Result", "Placement"
 */
async function fetchNotifications({ limit = 20, page = 1, notification_type = "" } = {}) {
  logger.info("Fetching notifications", { limit, page, notification_type });

  try {
    const token = await getAuthToken();

    const params = new URLSearchParams();
    params.append("limit", limit);
    params.append("page", page);
    if (notification_type) {
      params.append("notification_type", notification_type);
    }

    const response = await fetch(`${BASE_URL}/notifications?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // If unauthorized, clear token and retry once
      if (response.status === 401) {
        cachedToken = null;
        tokenExpiry = 0;
        const retryToken = await getAuthToken();
        const retryResp = await fetch(`${BASE_URL}/notifications?${params.toString()}`, {
          headers: { Authorization: `Bearer ${retryToken}` },
        });
        if (!retryResp.ok) throw new Error(`API error: ${retryResp.status}`);
        const data = await retryResp.json();
        logger.info("Notifications fetched (retry)", { count: Array.isArray(data) ? data.length : "N/A" });
        return data;
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    logger.info("Notifications fetched successfully", {
      count: Array.isArray(data) ? data.length : (data.notifications ? data.notifications.length : "N/A"),
    });
    return data;
  } catch (error) {
    logger.warn("API fetch failed, using fallback sample data", { error: error.message });
    // Return fallback data so the app still works
    const fallback = getFallbackNotifications(notification_type);
    // Paginate the fallback data
    const start = (page - 1) * limit;
    const paged = fallback.slice(start, start + limit);
    logger.info("Returning fallback notifications", { count: paged.length, page });
    return paged;
  }
}

export { fetchNotifications, getAuthToken, BASE_URL };
