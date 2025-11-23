import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { getPublicProjects, getAllProjects } from '../services/projectService';
import { useAuth } from '../context/AuthContext';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    faculty: '',
    department: '',
    year: '',
    technology: '',
  });

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    try {
      // If user is supervisor or admin, show all projects; otherwise show public approved projects
      const data = (user && (user.role === 'supervisor' || user.role === 'admin'))
        ? await getAllProjects()
        : await getPublicProjects();
      setProjects(data);
    } catch (err) {
      setError('Failed to load projects');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = useMemo(() => {
    let filtered = projects;

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(project =>
        (project.title && project.title.toLowerCase().includes(searchTerm)) ||
        (project.description && project.description.toLowerCase().includes(searchTerm))
      );
    }

    if (filters.category) {
      filtered = filtered.filter(project => project.category === filters.category);
    }

    if (filters.faculty) {
      filtered = filtered.filter(project => project.faculty === filters.faculty);
    }

    if (filters.department) {
      filtered = filtered.filter(project => project.department === filters.department);
    }

    if (filters.year) {
      filtered = filtered.filter(project => project.year && project.year.toString() === filters.year);
    }

    if (filters.technology) {
      const techTerm = filters.technology.toLowerCase();
      filtered = filtered.filter(project =>
        project.technologies && project.technologies.some(tech => tech && tech.toLowerCase().includes(techTerm))
      );
    }

    return filtered;
  }, [projects, filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      faculty: '',
      department: '',
      year: '',
      technology: '',
    });
  };

  // Get unique values for filter dropdowns
  const categories = [...new Set(projects.map(p => p.category).filter(Boolean))];
  const faculties = [...new Set(projects.map(p => p.faculty).filter(Boolean))];
  const departments = [...new Set(projects.map(p => p.department).filter(Boolean))];
  const years = [...new Set(projects.map(p => p.year).filter(Boolean))].sort((a, b) => b - a);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#fafafa' }}>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
          color: 'white',
          py: 6,
          textAlign: 'center',
          mb: 4,
        }}
      >
        <Typography
          variant="h3"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}
        >
          Projects Gallery
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9, maxWidth: 600, mx: 'auto' }}>
          Discover innovative projects from Mbale institutions
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Filters */}
      <Box
        sx={{
          mb: 4,
          p: 3,
          backgroundColor: 'white',
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0'
        }}
      >
        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
          🔍 Filter Projects
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              label="Search"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by title or description"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                label="Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map(cat => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Faculty</InputLabel>
              <Select
                name="faculty"
                value={filters.faculty}
                onChange={handleFilterChange}
                label="Faculty"
              >
                <MenuItem value="">All Faculties</MenuItem>
                {faculties.map(fac => (
                  <MenuItem key={fac} value={fac}>{fac}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Department</InputLabel>
              <Select
                name="department"
                value={filters.department}
                onChange={handleFilterChange}
                label="Department"
              >
                <MenuItem value="">All Departments</MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Year</InputLabel>
              <Select
                name="year"
                value={filters.year}
                onChange={handleFilterChange}
                label="Year"
              >
                <MenuItem value="">All Years</MenuItem>
                {years.map(year => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              label="Technology"
              name="technology"
              value={filters.technology}
              onChange={handleFilterChange}
              placeholder="e.g., React, Node.js"
            />
          </Grid>
        </Grid>
        <Box sx={{ mt: 2 }}>
          <Button variant="outlined" onClick={clearFilters}>
            Clear Filters
          </Button>
        </Box>
      </Box>

      {/* Projects Grid */}
      <Grid container spacing={3}>
        {filteredProjects.map((project) => (
          <Grid item xs={12} sm={6} md={4} key={project._id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                },
                borderRadius: 3,
                overflow: 'hidden',
              }}
            >
              {project.images && project.images.length > 0 && (
                <Box sx={{ height: 180, overflow: 'hidden' }}>
                  <img
                    src={`http://localhost:5000/${project.images[0]}`}
                    alt={project.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.3s',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  />
                </Box>
              )}
              <CardContent sx={{ flexGrow: 1, p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                  {project.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {project.description.length > 100
                    ? `${project.description.substring(0, 100)}...`
                    : project.description}
                </Typography>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Category: {project.category || 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Faculty: {project.faculty || 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {project.technologies.slice(0, 3).map((tech, index) => (
                    <Chip key={index} label={tech} size="small" variant="outlined" />
                  ))}
                  {project.technologies.length > 3 && (
                    <Chip label={`+${project.technologies.length - 3}`} size="small" />
                  )}
                </Box>
              </CardContent>
              <CardActions sx={{ p: 2, pt: 0 }}>
                {project.githubLink && (
                  <Button
                    size="small"
                    href={project.githubLink}
                    target="_blank"
                    variant="outlined"
                    sx={{ mr: 1, borderRadius: 2 }}
                  >
                    GitHub
                  </Button>
                )}
                <Button
                  size="small"
                  color="primary"
                  variant="contained"
                  onClick={() => navigate(`/projects/${project._id}`)}
                  sx={{ borderRadius: 2 }}
                >
                  View Details
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredProjects.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', mt: 6, py: 4 }}>
          <Typography variant="h6" sx={{ color: 'text.secondary', mb: 2 }}>
            🔍 No projects found matching your criteria.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Try adjusting your filters or check back later for new projects.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ProjectsPage;