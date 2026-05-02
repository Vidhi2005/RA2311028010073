import { Card, CardContent, Typography, Chip, Box, IconButton, Tooltip } from "@mui/material";
import { Notifications, Work, School, Event, CheckCircle, FiberNew } from "@mui/icons-material";

const TYPE_CONFIG = {
  Placement: {
    color: "#ff6d00",
    bg: "rgba(255, 109, 0, 0.12)",
    icon: <Work fontSize="small" />,
    label: "Placement",
  },
  Result: {
    color: "#00e676",
    bg: "rgba(0, 230, 118, 0.12)",
    icon: <School fontSize="small" />,
    label: "Result",
  },
  Event: {
    color: "#448aff",
    bg: "rgba(68, 138, 255, 0.12)",
    icon: <Event fontSize="small" />,
    label: "Event",
  },
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function NotificationCard({ notification, onMarkRead, index = 0 }) {
  const type = notification.type || notification.notification_type || "Event";
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.Event;
  const isRead = notification.read;

  return (
    <Card
      sx={{
        cursor: isRead ? "default" : "pointer",
        position: "relative",
        overflow: "visible",
        animation: `fadeSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.08}s both`,
        "@keyframes fadeSlideIn": {
          from: { opacity: 0, transform: "translateY(20px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        backgroundColor: isRead ? "#fcfcfd" : "#ffffff",
        boxShadow: isRead ? "0 2px 8px rgba(0,0,0,0.02)" : "0 4px 20px rgba(0, 0, 0, 0.05)",
        "&::before": isRead
          ? {}
          : {
              content: '""',
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              borderRadius: "16px 0 0 16px",
              backgroundColor: config.color,
            },
      }}
      onClick={() => !isRead && onMarkRead && onMarkRead(notification.id)}
    >
      <CardContent sx={{ display: "flex", alignItems: "flex-start", gap: 2.5, p: "20px !important" }}>
        {/* Type Icon */}
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: config.bg,
            color: config.color,
            flexShrink: 0,
            mt: 0.5,
            transition: "transform 0.3s ease",
            ".MuiCard-root:hover &": {
              transform: isRead ? "none" : "scale(1.05) rotate(-2deg)",
            },
          }}
        >
          {config.icon}
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1, flexWrap: "wrap" }}>
            <Chip
              label={config.label}
              size="small"
              sx={{
                backgroundColor: config.bg,
                color: config.color,
                fontSize: "0.75rem",
                fontWeight: 700,
                height: 24,
              }}
            />
            {!isRead && (
              <Chip
                icon={<FiberNew sx={{ fontSize: "0.9rem !important" }} />}
                label="New"
                size="small"
                sx={{
                  backgroundColor: "rgba(124, 77, 255, 0.1)",
                  color: "primary.main",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  height: 24,
                  border: "1px solid rgba(124, 77, 255, 0.2)",
                }}
              />
            )}
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", ml: "auto", whiteSpace: "nowrap", fontWeight: 500 }}
            >
              {formatDate(notification.timestamp || notification.createdAt || notification.created_at)}
            </Typography>
          </Box>

          <Typography
            variant="body1"
            sx={{
              fontWeight: isRead ? 500 : 700,
              color: isRead ? "text.secondary" : "text.primary",
              lineHeight: 1.5,
              fontSize: "1rem",
            }}
          >
            {notification.message || notification.title || "Notification"}
          </Typography>

          {notification.description && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mt: 0.5, lineHeight: 1.5, opacity: 0.9 }}
            >
              {notification.description}
            </Typography>
          )}
        </Box>

        {/* Read Status */}
        {isRead ? (
          <Tooltip title="Read">
            <CheckCircle sx={{ color: "rgba(0,0,0,0.15)", fontSize: 24, mt: 1 }} />
          </Tooltip>
        ) : (
          <Tooltip title="Click to mark as read">
            <IconButton
              size="small"
              sx={{ 
                color: config.color, 
                mt: 0.5,
                backgroundColor: `${config.color}15`,
                "&:hover": { backgroundColor: `${config.color}25` }
              }}
              onClick={(e) => {
                e.stopPropagation();
                onMarkRead && onMarkRead(notification.id);
              }}
            >
              <Notifications fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </CardContent>
    </Card>
  );
}
