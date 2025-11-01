import React from "react";
import { Button, Typography, Box, Paper } from "@mui/material";

const DashboardPrices: React.FC = () => (
  <Box p={3}>
    <Typography variant="h4" gutterBottom>Prices</Typography>
    <Paper elevation={2} sx={{ p: 2, mt: 2 }}>
      <Typography variant="body1">Price list will appear here.</Typography>
      <Button variant="contained" sx={{ mt: 2 }} onClick={() => alert("Edit Prices clicked")}>Edit Prices</Button>
    </Paper>
  </Box>
);

export default DashboardPrices;
