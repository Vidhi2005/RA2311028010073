import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider, CssBaseline, Box, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import theme from "./theme";
import Sidebar, { DRAWER_WIDTH } from "./components/Sidebar";
import AllNotifications from "./pages/AllNotifications";
import PriorityInbox from "./pages/PriorityInbox";
import FilterByType from "./pages/FilterByType";
import logger from "./utils/logger";

logger.info("Campus Notification App initialized");

function AppLayout() {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3, md: 4 },
          ml: isMobile ? 0 : 0,
          width: isMobile ? "100%" : `calc(100% - ${DRAWER_WIDTH}px)`,
          pt: { xs: 8, md: 4 },
          maxWidth: 900,
          mx: "auto",
        }}
      >
        <Routes>
          <Route path="/" element={<AllNotifications />} />
          <Route path="/priority" element={<PriorityInbox />} />
          <Route path="/filter" element={<FilterByType />} />
        </Routes>
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
