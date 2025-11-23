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

// Generic Image Slideshow Component
const ImageSlideshow = ({ images, height = 140 }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (images.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, 3000); // Change image every 3 seconds
      return () => clearInterval(interval);
    }
  }, [images]);

  return (
    <CardMedia
      component="img"
      height={height}
      image={images[currentIndex]}
      alt="Slideshow"
      sx={{ transition: 'opacity 0.5s ease-in-out' }}
    />
  );
};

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
  // Image arrays for each card slideshow
  const studentImages = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
  ];

  const supervisorImages = [
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
  ];

  const everyoneImages = [
    'https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80'
  ];

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          textAlign: 'center',
          py: 10,
          background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
          borderRadius: 3,
          color: 'white',
          mb: 8,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.7), 0 0 20px rgba(0,0,0,0.5)',
            WebkitTextStroke: '1px rgba(0,0,0,0.3)',
          }}
        >
          Welcome to Mbale Innovators Hub
        </Typography>
        <Typography
          variant="h5"
          sx={{
            mb: 4,
            color: 'white',
            textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
            fontWeight: 500
          }}
        >
          Showcasing <span style={{ color: '#ffffff', fontWeight: 'bold', textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>innovation</span> and <span style={{ color: '#e8eaf6', fontWeight: 'bold', textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>creativity</span> from Mbale institutions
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

      <Grid container spacing={6}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 } }}>
            <ImageSlideshow images={studentImages} />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom sx={{ color: '#1a237e', fontWeight: 'bold' }}>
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
          <Card sx={{ height: '100%', transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 } }}>
            <ImageSlideshow images={supervisorImages} />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom sx={{ color: '#3949ab', fontWeight: 'bold' }}>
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
          <Card sx={{ height: '100%', transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 } }}>
            <ImageSlideshow images={everyoneImages} />
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom sx={{ color: '#546e7a', fontWeight: 'bold' }}>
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