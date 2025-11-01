import React from "react";
import { Button, Typography, Box, Paper } from "@mui/material";

const DashboardDB: React.FC = () => (
  <Box p={3}>
    <Typography variant="h4" gutterBottom>Dashboard</Typography>
    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
      <Paper elevation={2} sx={{ p: 2, textAlign: "center", flex: '1 1 200px', minWidth: 200 }}>
        <Typography variant="h6">In</Typography>
        <Button variant="contained" fullWidth onClick={() => alert("In clicked")}>Go</Button>
      </Paper>
      <Paper elevation={2} sx={{ p: 2, textAlign: "center", flex: '1 1 200px', minWidth: 200 }}>
        <Typography variant="h6">Out</Typography>
        <Button variant="contained" fullWidth onClick={() => alert("Out clicked")}>Go</Button>
      </Paper>
      <Paper elevation={2} sx={{ p: 2, textAlign: "center", flex: '1 1 200px', minWidth: 200 }}>
        <Typography variant="h6">Due</Typography>
        <Button variant="contained" fullWidth onClick={() => alert("Due clicked")}>Go</Button>
      </Paper>
      <Paper elevation={2} sx={{ p: 2, textAlign: "center", flex: '1 1 200px', minWidth: 200 }}>
        <Typography variant="h6">Prices</Typography>
        <Button variant="contained" fullWidth onClick={() => alert("Prices clicked")}>Go</Button>
      </Paper>
    </Box>
  </Box>
);

export default DashboardDB;
