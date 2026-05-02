import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  IconButton,
  useMediaQuery,
  Divider,
} from "@mui/material";
import {
  NotificationsActive,
  PriorityHigh,
  FilterList,
  Menu as MenuIcon,
  Close as CloseIcon,
  Dashboard,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

const DRAWER_WIDTH = 260;

const NAV_ITEMS = [
  { label: "All Notifications", path: "/", icon: <NotificationsActive /> },
  { label: "Priority Inbox", path: "/priority", icon: <PriorityHigh /> },
  { label: "Filter by Type", path: "/filter", icon: <FilterList /> },
];

export default function Sidebar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        py: 2,
      }}
    >
      {/* Header */}
      <Box sx={{ px: 3, mb: 3, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Dashboard sx={{ color: "primary.main", fontSize: 28 }} />
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              background: "linear-gradient(135deg, #7c4dff, #00b8d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontSize: "1.1rem",
              lineHeight: 1.2,
            }}
          >
            Campus Notify
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem", fontWeight: 500 }}>
            Notification Dashboard
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} sx={{ ml: "auto", color: "text.secondary" }}>
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: "rgba(0, 0, 0, 0.05)", mx: 3, mb: 2 }} />

      {/* Navigation */}
      <List sx={{ px: 2, flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                borderRadius: "12px",
                mb: 1,
                py: 1.2,
                backgroundColor: isActive ? "rgba(124, 77, 255, 0.08)" : "transparent",
                color: isActive ? "primary.main" : "text.secondary",
                "&:hover": {
                  backgroundColor: isActive
                    ? "rgba(124, 77, 255, 0.12)"
                    : "rgba(0, 0, 0, 0.03)",
                  transform: "translateX(4px)",
                },
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: "0.9rem",
                  fontWeight: isActive ? 600 : 500,
                }}
              />
              {isActive && (
                <Box
                  sx={{
                    width: 6,
                    height: 24,
                    borderRadius: 4,
                    background: "linear-gradient(180deg, #7c4dff, #b47cff)",
                    boxShadow: "0 0 8px rgba(124, 77, 255, 0.4)",
                  }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.7rem", fontWeight: 500 }}>
          RA2311028010073
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile hamburger */}
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{
            position: "fixed",
            top: 16,
            left: 16,
            zIndex: 1300,
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(0, 0, 0, 0.05)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
            color: "primary.main",
            "&:hover": { backgroundColor: "#ffffff" },
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {/* Mobile Drawer */}
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              backgroundImage: "none",
              borderRight: "1px solid rgba(0, 0, 0, 0.05)",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(20px)",
              backgroundImage: "none",
              borderRight: "1px solid rgba(0, 0, 0, 0.05)",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  );
}

export { DRAWER_WIDTH };
