import { useState } from "react";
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
import { FilterList, Refresh, Work, School, Event as EventIcon } from "@mui/icons-material";
import useNotifications from "../hooks/useNotifications";
import NotificationCard from "../components/NotificationCard";

const FILTER_OPTIONS = [
  { value: "", label: "All", icon: <FilterList />, color: "#7c4dff" },
  { value: "Placement", label: "Placement", icon: <Work />, color: "#ff6d00" },
  { value: "Result", label: "Result", icon: <School />, color: "#00e676" },
  { value: "Event", label: "Event", icon: <EventIcon />, color: "#448aff" },
];

export default function FilterByTypePage() {
  const [selectedType, setSelectedType] = useState("");
  const { notifications, loading, error, hasMore, loadMore, markAsRead, refresh } =
    useNotifications({ limit: 20, notificationType: selectedType });

  const handleTypeChange = (_, newType) => {
    if (newType !== null) {
      setSelectedType(newType);
    }
  };

  const activeFilter = FILTER_OPTIONS.find((f) => f.value === selectedType);

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ color: "text.primary", mb: 0.5 }}>
            Filter by Type
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
            {selectedType ? `Showing ${selectedType} notifications` : "Showing all notification types"}
          </Typography>
        </Box>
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
      </Box>

      {/* Filter Buttons */}
      <ToggleButtonGroup
        value={selectedType}
        exclusive
        onChange={handleTypeChange}
        sx={{
          mb: 3,
          flexWrap: "wrap",
          gap: 1,
          "& .MuiToggleButtonGroup-grouped": {
            border: "none !important",
            borderRadius: "12px !important",
            mx: 0,
          },
          "& .MuiToggleButton-root": {
            px: 2.5,
            py: 1,
            gap: 1,
            textTransform: "none",
            fontSize: "0.85rem",
            fontWeight: 600,
            color: "text.secondary",
            backgroundColor: "#ffffff",
            border: "1px solid rgba(0, 0, 0, 0.05) !important",
            boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
            "&.Mui-selected": {
              fontWeight: 700,
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            },
            "&:hover": {
              backgroundColor: "rgba(0,0,0,0.02)",
              transform: "translateY(-2px)",
            },
          },
        }}
      >
        {FILTER_OPTIONS.map((opt) => (
          <ToggleButton
            key={opt.value}
            value={opt.value}
            sx={{
              "&.Mui-selected": {
                backgroundColor: `${opt.color}15 !important`,
                color: `${opt.color} !important`,
                border: `1px solid ${opt.color}40 !important`,
              },
            }}
          >
            {opt.icon}
            {opt.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {/* Active filter badge */}
      {selectedType && (
        <Box sx={{ mb: 2 }}>
          <Chip
            label={`Filtered: ${selectedType}`}
            onDelete={() => setSelectedType("")}
            sx={{
              backgroundColor: `${activeFilter?.color}15`,
              color: activeFilter?.color,
              borderColor: `${activeFilter?.color}40`,
              fontWeight: 600,
              "& .MuiChip-deleteIcon": { color: `${activeFilter?.color}90` },
            }}
            variant="outlined"
          />
        </Box>
      )}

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
      {loading && notifications.length === 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress size={40} sx={{ color: activeFilter?.color || "primary.main" }} />
        </Box>
      )}

      {/* List */}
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

      {/* Load More */}
      {!loading && hasMore && notifications.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Button
            variant="contained"
            onClick={loadMore}
            sx={{
              background: `linear-gradient(135deg, ${activeFilter?.color || "#7c4dff"}, ${activeFilter?.color || "#00b8d4"}dd)`,
              "&:hover": { opacity: 0.9 },
              px: 4,
              py: 1,
              boxShadow: `0 4px 15px ${activeFilter?.color}40`,
            }}
          >
            Load More
          </Button>
        </Box>
      )}

      {loading && notifications.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
          <CircularProgress size={30} />
        </Box>
      )}

      {/* Empty */}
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
          <FilterList sx={{ fontSize: 64, mb: 2, color: "rgba(124, 77, 255, 0.2)" }} />
          <Typography variant="h6" sx={{ color: "text.primary" }}>No {selectedType || ""} notifications found</Typography>
          <Typography variant="body2">Try a different filter or check back later</Typography>
        </Box>
      )}
    </Box>
  );
}
