import { useState, useMemo } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
  Stack,
} from "@mui/material";
import { PriorityHigh, Refresh, Star } from "@mui/icons-material";
import useNotifications from "../hooks/useNotifications";
import NotificationCard from "../components/NotificationCard";
import { getTopNPriorityNotifications } from "../utils/priorityInbox";

const N_OPTIONS = [10, 15, 20];

export default function PriorityInboxPage() {
  const [topN, setTopN] = useState(10);
  const { notifications, loading, error, markAsRead, refresh } = useNotifications({ limit: 100 });

  const priorityNotifications = useMemo(() => {
    if (!notifications.length) return [];
    return getTopNPriorityNotifications(notifications, topN);
  }, [notifications, topN]);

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
            Priority Inbox
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
            Top {topN} most important unread notifications
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <ToggleButtonGroup
            value={topN}
            exclusive
            onChange={(_, val) => val !== null && setTopN(val)}
            size="small"
            sx={{
              backgroundColor: "#ffffff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              "& .MuiToggleButton-root": {
                color: "text.secondary",
                borderColor: "rgba(0, 0, 0, 0.08)",
                fontSize: "0.8rem",
                fontWeight: 600,
                px: 2,
                "&.Mui-selected": {
                  backgroundColor: "rgba(124, 77, 255, 0.1)",
                  color: "primary.main",
                  "&:hover": { backgroundColor: "rgba(124, 77, 255, 0.15)" },
                },
              },
            }}
          >
            {N_OPTIONS.map((n) => (
              <ToggleButton key={n} value={n}>
                Top {n}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Button
            variant="outlined"
            size="small"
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
        </Stack>
      </Box>

      {/* Priority Legend */}
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        {[
          { label: "Placement (Weight: 3)", color: "#ff6d00" },
          { label: "Result (Weight: 2)", color: "#00e676" },
          { label: "Event (Weight: 1)", color: "#448aff" },
        ].map((item) => (
          <Chip
            key={item.label}
            icon={<Star sx={{ fontSize: "0.9rem !important", color: `${item.color} !important` }} />}
            label={item.label}
            size="small"
            variant="outlined"
            sx={{
              backgroundColor: "#ffffff",
              borderColor: `${item.color}30`,
              color: item.color,
              fontSize: "0.75rem",
              fontWeight: 600,
              boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
            }}
          />
        ))}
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
        >
          {error}
        </Alert>
      )}

      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress size={40} sx={{ color: "primary.main" }} />
        </Box>
      )}

      {/* Priority Notifications */}
      {!loading && (
        <Stack spacing={1.5}>
          {priorityNotifications.map((notif, index) => (
            <Box key={notif.id || index} sx={{ position: "relative" }}>
              {/* Rank Badge */}
              <Box
                sx={{
                  position: "absolute",
                  left: -12,
                  top: -12,
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #7c4dff, #00b8d4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 2,
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  color: "#fff",
                  boxShadow: "0 4px 10px rgba(124, 77, 255, 0.3)",
                  border: "2px solid #ffffff",
                }}
              >
                #{index + 1}
              </Box>
              <NotificationCard
                notification={notif}
                onMarkRead={markAsRead}
                index={index}
              />
            </Box>
          ))}
        </Stack>
      )}

      {/* Empty */}
      {!loading && priorityNotifications.length === 0 && !error && (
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
          <PriorityHigh sx={{ fontSize: 64, mb: 2, color: "rgba(124, 77, 255, 0.2)" }} />
          <Typography variant="h6" sx={{ color: "text.primary" }}>No unread notifications</Typography>
          <Typography variant="body2">All caught up!</Typography>
        </Box>
      )}
    </Box>
  );
}
