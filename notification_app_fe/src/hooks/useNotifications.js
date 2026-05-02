import { useState, useCallback, useEffect, useRef } from "react";
import { fetchNotifications } from "../services/api";
import logger from "../utils/logger";

/**
 * Custom hook for fetching and managing notifications with pagination.
 */
export default function useNotifications({ limit = 20, notificationType = "" } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem("readNotificationIds");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const abortRef = useRef(null);

  const loadNotifications = useCallback(
    async (pageNum = 1, append = false) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const data = await fetchNotifications({
          limit,
          page: pageNum,
          notification_type: notificationType,
        });

        if (controller.signal.aborted) return;

        // Handle different API response shapes
        let items = [];
        if (Array.isArray(data)) {
          items = data;
        } else if (data && data.notifications) {
          items = data.notifications;
        } else if (data && data.data) {
          items = data.data;
        }

        // Mark read status from local storage
        items = items.map((n) => ({
          ...n,
          read: readIds.has(n.id) || n.read || false,
        }));

        if (append) {
          setNotifications((prev) => [...prev, ...items]);
        } else {
          setNotifications(items);
        }

        setHasMore(items.length === limit);
        setPage(pageNum);

        logger.info("Notifications loaded", {
          page: pageNum,
          count: items.length,
          type: notificationType || "all",
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
          logger.error("Failed to load notifications", { error: err.message });
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [limit, notificationType, readIds]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadNotifications(page + 1, true);
    }
  }, [loading, hasMore, page, loadNotifications]);

  const markAsRead = useCallback((id) => {
    setReadIds((prev) => {
      const updated = new Set(prev);
      updated.add(id);
      localStorage.setItem("readNotificationIds", JSON.stringify([...updated]));
      return updated;
    });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    logger.info("Notification marked as read", { id });
  }, []);

  const refresh = useCallback(() => {
    loadNotifications(1, false);
  }, [loadNotifications]);

  useEffect(() => {
    loadNotifications(1, false);
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [loadNotifications]);

  return {
    notifications,
    loading,
    error,
    page,
    hasMore,
    loadMore,
    markAsRead,
    refresh,
    readIds,
  };
}
