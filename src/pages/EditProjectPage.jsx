import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Paper,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Card,
  CardMedia,
  Tooltip,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
  Code as CodeIcon,
  School as SchoolIcon,
  Delete as DeleteIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { getMyProjects, updateProject } from '../services/projectService';

const steps = ['Project Details', 'Technical Info', 'Media & Update'];

const EditProjectPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    technologies: '',
    githubLink: '',
    category: '',
    faculty: '',
    department: '',
    year: '',
  });
  const [images, setImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const projects = await getMyProjects();
      const foundProject = projects.find(p => p._id === id);

      if (!foundProject) {
        setError('Project not found or you do not have permission to edit it.');
        return;
      }

      if (foundProject.status !== 'pending') {
        setError('You can only edit projects that are still pending approval.');
        return;
      }

      setProject(foundProject);
      setFormData({
        title: foundProject.title || '',
        description: foundProject.description || '',
        technologies: foundProject.technologies ? foundProject.technologies.join(', ') : '',
        githubLink: foundProject.githubLink || '',
        category: foundProject.category || '',
        faculty: foundProject.faculty || '',
        department: foundProject.department || '',
        year: foundProject.year || '',
      });

      // Set existing images
      if (foundProject.images && foundProject.images.length > 0) {
        const existingImages = foundProject.images.map(path => ({
          file: null, // Existing images don't have file objects
          preview: `http://localhost:5000/${path}`,
          path: path,
          isExisting: true
        }));
        setImages(existingImages);
      }
    } catch (err) {
      setError('Failed to load project');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (validationErrors[e.target.name]) {
      setValidationErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    if (validFiles.length !== files.length) {
      setError('Only image files are allowed');
      return;
    }
    const newImages = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isExisting: false
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    if (currentImageIndex >= images.length - 1) {
      setCurrentImageIndex(Math.max(0, images.length - 2));
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const validateStep = (step) => {
    const errors = {};
    if (step === 0) {
      if (!formData.title.trim()) errors.title = 'Project title is required';
      if (!formData.description.trim()) errors.description = 'Project description is required';
      if (!formData.category.trim()) errors.category = 'Category is required';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    if (!validateStep(0) || !validateStep(1)) {
      setError('Please correct the errors before updating.');
      setSaving(false);
      return;
    }

    try {
      const updateData = {
        title: formData.title,
        description: formData.description,
        technologies: formData.technologies.split(',').map(tech => tech.trim()).filter(tech => tech),
        githubLink: formData.githubLink,
        category: formData.category,
        faculty: formData.faculty,
        department: formData.department,
        year: formData.year ? parseInt(formData.year) : null,
      };

      await updateProject(id, updateData);
      setSuccess('Project updated successfully! Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      let errorMessage = 'Failed to update project. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                required fullWidth label="Project Title" name="title" value={formData.title} onChange={handleChange}
                error={!!validationErrors.title} helperText={validationErrors.title}
                InputProps={{ startAdornment: <DescriptionIcon sx={{ mr: 1, color: 'action.active' }} /> }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required fullWidth multiline rows={4} label="Project Description" name="description"
                value={formData.description} onChange={handleChange} error={!!validationErrors.description}
                helperText={validationErrors.description || "Describe your project in detail"}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required fullWidth label="Category" name="category" value={formData.category} onChange={handleChange}
                error={!!validationErrors.category} helperText={validationErrors.category || "e.g., Web Development, Mobile App, AI/ML"}
              />
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth label="Technologies (comma-separated)" name="technologies" value={formData.technologies}
                onChange={handleChange} helperText="e.g., React, Node.js, MongoDB"
                InputProps={{ startAdornment: <CodeIcon sx={{ mr: 1, color: 'action.active' }} /> }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label="GitHub Link" name="githubLink" value={formData.githubLink} onChange={handleChange}
                helperText="Link to your project repository"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Faculty" name="faculty" value={formData.faculty} onChange={handleChange}
                InputProps={{ startAdornment: <SchoolIcon sx={{ mr: 1, color: 'action.active' }} /> }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Department" name="department" value={formData.department} onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label="Year" name="year" type="number" value={formData.year} onChange={handleChange}
                helperText="Academic year"
              />
            </Grid>
          </Grid>
        );
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Project Images</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <input
                  accept="image/*" multiple style={{ display: 'none' }} id="images" type="file"
                  onChange={handleImageUpload}
                />
                <label htmlFor="images">
                  <Button variant="outlined" component="span" startIcon={<ImageIcon />}>
                    Add More Images
                  </Button>
                </label>
                <Typography variant="caption" sx={{ ml: 2, color: 'text.secondary' }}>
                  Upload additional images (max 10MB each)
                </Typography>
              </Box>
              {images.length > 0 && (
                <Box sx={{ position: 'relative', mb: 2 }}>
                  <Card sx={{ maxWidth: 600, mx: 'auto' }}>
                    <CardMedia
                      component="img" height="300" image={images[currentImageIndex].preview}
                      alt={`Project image ${currentImageIndex + 1}`}
                    />
                    <Box sx={{ position: 'absolute', top: '50%', left: 0, right: 0, display: 'flex', justifyContent: 'space-between', px: 1 }}>
                      <IconButton onClick={prevImage} disabled={images.length <= 1} sx={{ bgcolor: 'rgba(255,255,255,0.8)' }}>
                        <NavigateBeforeIcon />
                      </IconButton>
                      <IconButton onClick={nextImage} disabled={images.length <= 1} sx={{ bgcolor: 'rgba(255,255,255,0.8)' }}>
                        <NavigateNextIcon />
                      </IconButton>
                    </Box>
                    <Box sx={{ position: 'absolute', top: 10, right: 10 }}>
                      <IconButton onClick={() => handleRemoveImage(currentImageIndex)} sx={{ bgcolor: 'rgba(255,255,255,0.8)' }}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Card>
                  <Typography variant="caption" display="block" sx={{ textAlign: 'center', mt: 1 }}>
                    Image {currentImageIndex + 1} of {images.length}
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        );
      default:
        return 'Unknown step';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !project) {
    return (
      <Container component="main" maxWidth="md">
        <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="md">
      <Box sx={{ marginTop: 4, marginBottom: 4 }}>
        <Typography component="h1" variant="h4" gutterBottom align="center">
          Edit Project
        </Typography>
        <Paper sx={{ p: 3, mt: 3 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            {getStepContent(activeStep)}
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
              <Button
                color="inherit" disabled={activeStep === 0} onClick={handleBack} sx={{ mr: 1 }}
              >
                Back
              </Button>
              <Box sx={{ flex: '1 1 auto' }} />
              {activeStep === steps.length - 1 ? (
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving ? <CircularProgress size={24} color="inherit" /> : 'Update Project'}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext}>
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default EditProjectPage;