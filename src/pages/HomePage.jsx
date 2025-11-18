import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Container,
  CardMedia,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { getPublicProjects } from '../services/projectService';

// Home Page Image Slideshow Component
const HomeImageSlideshow = () => {
  const [projectsWithImages, setProjectsWithImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchProjectsWithImages();
  }, []);

  useEffect(() => {
    if (projectsWithImages.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % projectsWithImages.length);
      }, 3000); // Change image every 3 seconds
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
    <Box sx={{ mb: 6, position: 'relative' }}>
      <Card sx={{ maxWidth: 800, mx: 'auto', overflow: 'hidden' }}>
        <CardMedia
          component="img"
          height="400"
          image={`http://localhost:5000/${currentProject.images[0]}`}
          alt={currentProject.title}
          sx={{ objectFit: 'cover' }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: 'rgba(0,0,0,0.7)',
            color: 'white',
            p: 2
          }}
        >
          <Typography variant="h6">{currentProject.title}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {currentProject.description.substring(0, 100)}...
          </Typography>
        </Box>
        {/* Dots indicator */}
        <Box sx={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 1 }}>
          {projectsWithImages.map((_, index) => (
            <Box
              key={index}
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: index === currentIndex ? 'white' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer'
              }}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </Box>
      </Card>
    </Box>
  );
};

const HomePage = () => {
  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          backgroundImage: 'url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: 2,
          color: 'white',
          mb: 6,
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Welcome to Mbale Innovators Hub
        </Typography>
        <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
          Showcasing innovation and creativity from Mbale institutions
        </Typography>

        <Box sx={{ mb: 6 }}>
          <Button
            variant="contained"
            size="large"
            component={RouterLink}
            to="/projects"
            sx={{ mr: 2, bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }}
          >
            Browse Projects
          </Button>
          <Button
            variant="outlined"
            size="large"
            component={RouterLink}
            to="/register"
            sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            Join the Community
          </Button>
        </Box>
      </Box>

      <HomeImageSlideshow />

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardMedia
              component="img"
              height="140"
              image="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80"
              alt="Students collaborating"
            />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                For Students
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Submit your innovative projects, get feedback from supervisors,
                and showcase your work to potential investors and employers.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardMedia
              component="img"
              height="140"
              image="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"
              alt="Professional meeting"
            />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                For Supervisors
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Review and approve student submissions, provide guidance,
                and help nurture the next generation of innovators.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardMedia
              component="img"
              height="140"
              image="https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"
              alt="Innovation and technology"
            />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                For Everyone
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Explore approved projects, discover trending technologies,
                and get inspired by the innovative work from Mbale institutions.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HomePage;