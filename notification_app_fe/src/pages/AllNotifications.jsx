import { Box, Typography, CircularProgress, Alert, Button, Chip, Stack } from "@mui/material";
import { Refresh, NotificationsActive } from "@mui/icons-material";
import useNotifications from "../hooks/useNotifications";
import NotificationCard from "../components/NotificationCard";

export default function AllNotificationsPage() {
  const { notifications, loading, error, hasMore, loadMore, markAsRead, refresh } =
    useNotifications({ limit: 20 });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 4,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ color: "text.primary", mb: 0.5 }}>
            All Notifications
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
              {notifications.length} notifications
            </Typography>
            {unreadCount > 0 && (
              <Chip
                icon={<NotificationsActive sx={{ fontSize: "0.85rem !important" }} />}
                label={`${unreadCount} unread`}
                size="small"
                sx={{
                  backgroundColor: "rgba(124, 77, 255, 0.1)",
                  color: "primary.main",
                  height: 24,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  border: "1px solid rgba(124, 77, 255, 0.2)",
                }}
              />
            )}
          </Stack>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={refresh}
          disabled={loading}
          sx={{
            borderColor: "rgba(124, 77, 255, 0.3)",
            color: "primary.main",
            backgroundColor: "#ffffff",
            "&:hover": { borderColor: "primary.main", backgroundColor: "rgba(124, 77, 255, 0.05)" },
          }}
        >
          Refresh
        </Button>
      </Box>

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            backgroundColor: "rgba(255, 23, 68, 0.05)",
            color: "#d50000",
            border: "1px solid rgba(255, 23, 68, 0.2)",
            borderRadius: "12px",
          }}
          action={
            <Button color="inherit" size="small" onClick={refresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Notifications List */}
      <Stack spacing={1.5}>
        {notifications.map((notif, index) => (
          <NotificationCard
            key={notif.id || index}
            notification={notif}
            onMarkRead={markAsRead}
            index={index}
          />
        ))}
      </Stack>

      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={36} sx={{ color: "primary.main" }} />
        </Box>
      )}

      {/* Load More */}
      {!loading && hasMore && notifications.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Button
            variant="contained"
            onClick={loadMore}
            sx={{
              background: "linear-gradient(135deg, #7c4dff 0%, #00b8d4 100%)",
              "&:hover": { background: "linear-gradient(135deg, #651fff 0%, #00acc1 100%)" },
              px: 4,
              py: 1,
              boxShadow: "0 4px 15px rgba(124, 77, 255, 0.25)",
            }}
          >
            Load More
          </Button>
        </Box>
      )}

      {/* Empty State */}
      {!loading && notifications.length === 0 && !error && (
        <Box
          sx={{
            textAlign: "center",
            py: 10,
            color: "text.secondary",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: "1px dashed rgba(0,0,0,0.1)",
          }}
        >
          <NotificationsActive sx={{ fontSize: 64, mb: 2, color: "rgba(124, 77, 255, 0.2)" }} />
          <Typography variant="h6" sx={{ color: "text.primary" }}>No notifications yet</Typography>
          <Typography variant="body2">Check back later for updates</Typography>
        </Box>
      )}
    </Box>
  );
}
