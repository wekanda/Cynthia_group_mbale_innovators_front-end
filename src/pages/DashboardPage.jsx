import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  CircularProgress,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CardMedia,
  LinearProgress,
  Box as MuiBox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getMyProjects,
  getAllProjects,
  approveProject,
  rejectProject,
  getAnalytics,
  getPublicProjects
} from '../services/projectService';
import { getAllUsers, updateUserRole } from '../services/userService';

// Image Slideshow Component
const ImageSlideshow = () => {
  const [projectsWithImages, setProjectsWithImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchProjectsWithImages();
  }, []);

  useEffect(() => {
    if (projectsWithImages.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % projectsWithImages.length);
      }, 5000); // Change image every 5 seconds
      return () => clearInterval(interval);
    }
  }, [projectsWithImages]);

  const fetchProjectsWithImages = async () => {
    try {
      const projects = await getPublicProjects();
      const withImages = projects.filter(project => project.images && project.images.length > 0);
      setProjectsWithImages(withImages);
    } catch (err) {
      console.error('Failed to fetch projects with images:', err);
    }
  };

  if (projectsWithImages.length === 0) {
    return null;
  }

  const currentProject = projectsWithImages[currentIndex];

  return (
    <Card sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
      <CardMedia
        component="img"
        height="300"
        image={`http://localhost:5000/${currentProject.images[0]}`}
        alt={currentProject.title}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent>
        <Typography variant="h6">{currentProject.title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {currentProject.description.substring(0, 100)}...
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
          {projectsWithImages.map((_, index) => (
            <Box
              key={index}
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: index === currentIndex ? 'primary.main' : 'grey.400',
                mx: 0.5,
                cursor: 'pointer'
              }}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

// Student Dashboard Component
const StudentDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyProjects();
  }, []);

  const fetchMyProjects = async () => {
    try {
      const data = await getMyProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Box>
      <ImageSlideshow />
      <Typography variant="h4" gutterBottom>
        My Projects
      </Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={() => navigate('/create-project')}
        sx={{ mb: 3 }}
      >
        Submit New Project
      </Button>

      <Grid container spacing={3}>
        {projects.map((project) => (
          <Grid item xs={12} sm={6} md={4} key={project._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{project.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Status: <Chip label={project.status} color={
                    project.status === 'approved' ? 'success' :
                    project.status === 'rejected' ? 'error' : 'warning'
                  } size="small" />
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {project.description.substring(0, 100)}...
                </Typography>
              </CardContent>
              <CardActions>
                <Button size="small" onClick={() => navigate(`/projects/${project._id}`)}>
                  View Details
                </Button>
                {project.status === 'pending' && (
                  <Button size="small" color="primary" onClick={() => navigate(`/edit-project/${project._id}`)}>
                    Edit
                  </Button>
                )}
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {projects.length === 0 && (
        <Typography variant="body1" sx={{ textAlign: 'center', mt: 4 }}>
          You haven't submitted any projects yet.
        </Typography>
      )}
    </Box>
  );
};

// Supervisor Dashboard Component
const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  useEffect(() => {
    fetchAllProjects();
  }, []);

  const fetchAllProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveProject(id);
      fetchAllProjects(); // Refresh the list
    } catch (err) {
      console.error('Failed to approve project:', err);
    }
  };

  const handleRejectClick = (id) => {
    setSelectedProjectId(id);
    setRejectDialogOpen(true);
  };

  const handleReject = async () => {
    if (!selectedProjectId || !rejectReason.trim()) return;

    try {
      // For now, we'll just reject without storing the reason
      // In a real implementation, you'd modify the backend to accept rejection reasons
      await rejectProject(selectedProjectId);
      setRejectDialogOpen(false);
      setRejectReason('');
      setSelectedProjectId(null);
      fetchAllProjects(); // Refresh the list
    } catch (err) {
      console.error('Failed to reject project:', err);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Box>
      <ImageSlideshow />
      <Typography variant="h4" gutterBottom>
        Project Approval Dashboard
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Submitted By</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project._id}>
                <TableCell>
                  <Button
                    variant="text"
                    onClick={() => navigate(`/projects/${project._id}`)}
                    sx={{ textTransform: 'none', p: 0, minWidth: 'auto' }}
                  >
                    {project.title}
                  </Button>
                </TableCell>
                <TableCell>{project.submittedBy?.name || 'Unknown'}</TableCell>
                <TableCell>
                  <Chip label={project.status} color={
                    project.status === 'approved' ? 'success' :
                    project.status === 'rejected' ? 'error' : 'warning'
                  } size="small" />
                </TableCell>
                <TableCell>
                  {project.status === 'pending' && (
                    <>
                      <Button
                        size="small"
                        color="success"
                        onClick={() => handleApprove(project._id)}
                        sx={{ mr: 1 }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleRejectClick(project._id)}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Reject Reason Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Reason for rejection"
            fullWidth
            multiline
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Please provide a reason for rejecting this project..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleReject} variant="contained" color="error" disabled={!rejectReason.trim()}>
            Reject Project
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Admin Dashboard Component
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('analytics');

  useEffect(() => {
    fetchAnalytics();
    fetchAllProjects();
    fetchAllUsers();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      // Set default empty analytics if fetch fails
      setAnalytics({
        totalProjects: 0,
        approvedProjects: 0,
        pendingProjects: 0,
        rejectedProjects: 0,
        projectsPerFaculty: [],
        trendingTechnologies: []
      });
    }
  };

  const fetchAllProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const handlePromoteUser = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      fetchAllUsers(); // Refresh the user list
    } catch (err) {
      console.error('Failed to update user role:', err);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Box>
      <ImageSlideshow />
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Button
          variant={activeTab === 'analytics' ? 'contained' : 'outlined'}
          onClick={() => setActiveTab('analytics')}
          sx={{ mr: 2 }}
        >
          Analytics
        </Button>
        <Button
          variant={activeTab === 'projects' ? 'contained' : 'outlined'}
          onClick={() => setActiveTab('projects')}
          sx={{ mr: 2 }}
        >
          All Projects
        </Button>
        <Button
          variant={activeTab === 'users' ? 'contained' : 'outlined'}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </Button>
      </Box>

      {activeTab === 'analytics' && analytics && (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Total Projects</Typography>
                <Typography variant="h4">{analytics.totalProjects}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Approved</Typography>
                <Typography variant="h4" color="success.main">{analytics.approvedProjects}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Pending</Typography>
                <Typography variant="h4" color="warning.main">{analytics.pendingProjects}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Rejected</Typography>
                <Typography variant="h4" color="error.main">{analytics.rejectedProjects}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Projects per Faculty
                </Typography>
                {analytics.projectsPerFaculty.map((item) => {
                  const total = analytics.totalProjects;
                  const percentage = total > 0 ? (item.count / total) * 100 : 0;
                  return (
                    <MuiBox key={item._id} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2">{item._id || 'Unknown'}</Typography>
                        <Typography variant="body2">{item.count} ({percentage.toFixed(1)}%)</Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={percentage} sx={{ height: 8, borderRadius: 4 }} />
                    </MuiBox>
                  );
                })}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Trending Technologies
                </Typography>
                {analytics.trendingTechnologies.slice(0, 10).map((item, index) => {
                  const maxCount = analytics.trendingTechnologies[0]?.count || 1;
                  const percentage = (item.count / maxCount) * 100;
                  return (
                    <MuiBox key={item._id} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2">{item._id}</Typography>
                        <Typography variant="body2">{item.count}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percentage}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: index === 0 ? 'primary.main' :
                                           index === 1 ? 'secondary.main' :
                                           index === 2 ? 'success.main' : 'grey.400'
                          }
                        }}
                      />
                    </MuiBox>
                  );
                })}
              </CardContent>
            </Card>
          </Grid>

          {/* Project Status Distribution */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Status Distribution
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {analytics.approvedProjects}
                      </Typography>
                      <Typography variant="body2" color="success.main">Approved</Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(analytics.approvedProjects / analytics.totalProjects) * 100}
                        color="success"
                        sx={{ mt: 1, height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="warning.main">
                        {analytics.pendingProjects}
                      </Typography>
                      <Typography variant="body2" color="warning.main">Pending</Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(analytics.pendingProjects / analytics.totalProjects) * 100}
                        color="warning"
                        sx={{ mt: 1, height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="error.main">
                        {analytics.rejectedProjects}
                      </Typography>
                      <Typography variant="body2" color="error.main">Rejected</Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(analytics.rejectedProjects / analytics.totalProjects) * 100}
                        color="error"
                        sx={{ mt: 1, height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 'projects' && (
        <Box>
          <Typography variant="h5" gutterBottom>
            All Projects Overview
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Submitted By</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Faculty</TableCell>
                  <TableCell>Submitted Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project._id}>
                    <TableCell>
                      <Button
                        variant="text"
                        onClick={() => navigate(`/projects/${project._id}`)}
                        sx={{ textTransform: 'none', p: 0, minWidth: 'auto' }}
                      >
                        {project.title}
                      </Button>
                    </TableCell>
                    <TableCell>{project.submittedBy?.name || 'Unknown'}</TableCell>
                    <TableCell>
                      <Chip label={project.status} color={
                        project.status === 'approved' ? 'success' :
                        project.status === 'rejected' ? 'error' : 'warning'
                      } size="small" />
                    </TableCell>
                    <TableCell>{project.faculty || 'N/A'}</TableCell>
                    <TableCell>{new Date(project.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 'users' && (
        <Box>
          <Typography variant="h5" gutterBottom>
            User Management
          </Typography>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Total Users</Typography>
                  <Typography variant="h4">{users.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Students</Typography>
                  <Typography variant="h4">{users.filter(u => u.role === 'student').length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Supervisors</Typography>
                  <Typography variant="h4">{users.filter(u => u.role === 'supervisor').length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Admins</Typography>
                  <Typography variant="h4">{users.filter(u => u.role === 'admin').length}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={
                          user.role === 'admin' ? 'error' :
                          user.role === 'supervisor' ? 'warning' : 'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {user.role === 'student' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handlePromoteUser(user._id, 'supervisor')}
                        >
                          Promote to Supervisor
                        </Button>
                      )}
                      {user.role === 'supervisor' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handlePromoteUser(user._id, 'admin')}
                        >
                          Promote to Admin
                        </Button>
                      )}
                      {user.role === 'admin' && (
                        <Button size="small" variant="outlined" disabled>
                          Cannot modify admin
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();

  // While user data is loading, show a spinner
  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Render the correct dashboard based on the user's role
  const renderDashboardByRole = () => {
    switch (user.role) {
      case 'student':
        return <StudentDashboard />;
      case 'supervisor':
        return <SupervisorDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Typography>Unknown role. Please contact support.</Typography>;
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Welcome, {user.name}!
      </Typography>
      {renderDashboardByRole()}
    </Box>
  );
};

export default DashboardPage;