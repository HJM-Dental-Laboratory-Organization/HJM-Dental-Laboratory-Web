import React from "react";
import { Button, Typography, Box, Paper } from "@mui/material";

const DashboardIn: React.FC = () => (
  <Box p={3}>
    <Typography variant="h4" gutterBottom>In</Typography>
    <Paper elevation={2} sx={{ p: 2, mt: 2 }}>
      <Typography variant="body1">List of incoming items will appear here.</Typography>
      <Button variant="contained" sx={{ mt: 2 }} onClick={() => alert("Receive clicked")}>Receive</Button>
    </Paper>
  </Box>
);

export default DashboardIn;
