import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Divider,
} from '@mui/material'
import {
  People as PeopleIcon,
  LocalHospital as ClinicIcon,
  Assignment as JobOrderIcon,
  Error as ErrorIcon,
} from '@mui/icons-material'
import { statsService, jobOrderService } from '../services'
import type { DashboardStats, JobOrder } from '../types/api'

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<JobOrder[]>([])
  const [usersCount, setUsersCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError(null)
        const [statsData, ordersData, usersRes] = await Promise.all([
          statsService.getDashboardStats(),
          jobOrderService.getRecent(5),
          statsService.getUsers(),
        ])
        setStats(statsData)
        setRecentOrders(ordersData)
        // getUsers returns { success: true, data: [...] } or similar
        setUsersCount(Array.isArray(usersRes?.data) ? usersRes.data.length : null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        gap={2}
        textAlign="center"
        py={4}
      >
        <ErrorIcon color="error" sx={{ fontSize: 48 }} />
        <Typography color="error">{error}</Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Quick stats */}
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        <Box sx={{ flex: '1 1 100%', maxWidth: { xs: '100%', sm: '48%', md: '24%' } }}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'info.main',
              color: 'info.contrastText',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <PeopleIcon sx={{ fontSize: 48 }} />
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h3">{usersCount ?? '—'}</Typography>
                  <Typography>Users</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 100%', maxWidth: { xs: '100%', sm: '48%', md: '32%' } }}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <PeopleIcon sx={{ fontSize: 48 }} />
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h3">{stats?.totalClients || 0}</Typography>
                  <Typography>Total Clients</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: '1 1 100%', maxWidth: { xs: '100%', sm: '48%', md: '32%' } }}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'success.main',
              color: 'success.contrastText',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <ClinicIcon sx={{ fontSize: 48 }} />
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h3">{stats?.totalClinics || 0}</Typography>
                  <Typography>Active Clinics</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: '1 1 100%', maxWidth: { xs: '100%', sm: '48%', md: '32%' } }}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'warning.main',
              color: 'warning.contrastText',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <JobOrderIcon sx={{ fontSize: 48 }} />
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h3">{stats?.activeOrders || 0}</Typography>
                  <Typography>Active Orders</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Recent activity */}
      <Typography variant="h5" gutterBottom>
        Recent Job Orders
      </Typography>
      <Card>
        <List>
          {recentOrders.length === 0 ? (
            <ListItem>
              <ListItemText primary="No recent orders found" />
            </ListItem>
          ) : (
            recentOrders.map((order, index) => (
              <div key={order.jobOrderID}>
                {index > 0 && <Divider />}
                <ListItem>
                  <ListItemIcon>
                    <JobOrderIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={order.client_name}
                    secondary={
                      <span>
                        {order.clinic_name} •{' '}
                        {order.dateAdded ? new Date(order.dateAdded).toLocaleDateString() : ''}
                        <br />
                        {order.jobOrderDescription}
                      </span>
                    }
                  />
                  <Chip
                    label={order.jobOrderStatus}
                    color={
                      order.jobOrderStatus === 'completed'
                        ? 'success'
                        : order.jobOrderStatus === 'in-progress'
                          ? 'warning'
                          : order.jobOrderStatus === 'cancelled'
                            ? 'error'
                            : 'default'
                    }
                    size="small"
                  />
                </ListItem>
              </div>
            ))
          )}
        </List>
      </Card>
    </Box>
  )
}
