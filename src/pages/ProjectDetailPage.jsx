import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  Grid,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { getProjectById, addComment } from '../services/projectService';
import { GitHub as GitHubIcon, Description as DescriptionIcon } from '@mui/icons-material';

const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const projectData = await getProjectById(id);
      setProject(projectData);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Project not found');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view this project');
      } else {
        setError('Failed to load project');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;

    try {
      await addComment(project._id, commentText);
      setCommentText('');
      setCommentDialogOpen(false);
      fetchProject(); // Refresh to show new comment
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const nextImage = () => {
    if (project?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
    }
  };

  const prevImage = () => {
    if (project?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !project) {
    return (
      <Box sx={{ mt: 4 }}>
        <Alert severity="error">{error || 'Project not found'}</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/projects')}>
          Back to Projects
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, mb: 4 }}>
      <Button onClick={() => navigate('/projects')} sx={{ mb: 2 }}>
        ← Back to Projects
      </Button>

      <Typography variant="h3" gutterBottom>
        {project.title}
      </Typography>

      <Grid container spacing={4}>
        {/* Project Images */}
        {project.images && project.images.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <Box sx={{ position: 'relative' }}>
                <CardMedia
                  component="img"
                  height="400"
                  image={`http://localhost:5000/${project.images[currentImageIndex]}`}
                  alt={`${project.title} - Image ${currentImageIndex + 1}`}
                  sx={{ objectFit: 'cover' }}
                />
                {project.images.length > 1 && (
                  <>
                    <Button
                      onClick={prevImage}
                      sx={{
                        position: 'absolute',
                        left: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
                      }}
                    >
                      ‹
                    </Button>
                    <Button
                      onClick={nextImage}
                      sx={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
                      }}
                    >
                      ›
                    </Button>
                  </>
                )}
              </Box>
              {project.images.length > 1 && (
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 1 }}>
                  {project.images.map((_, index) => (
                    <Box
                      key={index}
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: index === currentImageIndex ? 'primary.main' : 'grey.400',
                        cursor: 'pointer'
                      }}
                      onClick={() => setCurrentImageIndex(index)}
                    />
                  ))}
                </Box>
              )}
            </Card>
          </Grid>
        )}

        {/* Project Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>Description</Typography>
              <Typography variant="body1" paragraph>
                {project.description}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                  <Chip label={project.category} color="primary" />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" color="text.secondary">Faculty</Typography>
                  <Typography>{project.faculty || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" color="text.secondary">Department</Typography>
                  <Typography>{project.department || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" color="text.secondary">Year</Typography>
                  <Typography>{project.year || 'N/A'}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>Technologies Used</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {project.technologies.map((tech, index) => (
                  <Chip key={index} label={tech} variant="outlined" />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {project.githubLink && (
                  <Button
                    variant="outlined"
                    startIcon={<GitHubIcon />}
                    href={project.githubLink}
                    target="_blank"
                  >
                    View on GitHub
                  </Button>
                )}
                {project.projectDocument && (
                  <Button
                    variant="outlined"
                    startIcon={<DescriptionIcon />}
                    href={`http://localhost:5000/${project.projectDocument}`}
                    target="_blank"
                  >
                    Download Document
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card sx={{ mt: 4 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Comments & Feedback</Typography>
                {user && (
                  <Button variant="contained" onClick={() => setCommentDialogOpen(true)}>
                    Add Comment
                  </Button>
                )}
              </Box>

              {project.comments && project.comments.length > 0 ? (
                project.comments.map((comment, index) => (
                  <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                        {comment.user?.name?.charAt(0) || 'U'}
                      </Avatar>
                      <Typography variant="subtitle2">
                        {comment.user?.name || 'Anonymous'}
                      </Typography>
                      <Typography variant="caption" sx={{ ml: 'auto', color: 'text.secondary' }}>
                        {new Date(comment.date).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Typography variant="body2">{comment.text}</Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No comments yet. {user ? 'Be the first to comment!' : 'Login to add a comment.'}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Project Info Sidebar */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Project Information</Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                <Chip
                  label={project.status}
                  color={
                    project.status === 'approved' ? 'success' :
                    project.status === 'rejected' ? 'error' : 'warning'
                  }
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Submitted By</Typography>
                <Typography>{project.submittedBy?.name || 'Unknown'}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Submitted On</Typography>
                <Typography>{new Date(project.createdAt).toLocaleDateString()}</Typography>
              </Box>
              {project.teamMembers && project.teamMembers.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Team Members</Typography>
                  {project.teamMembers.map((member, index) => (
                    <Typography key={index} variant="body2">
                      • {member.name}
                    </Typography>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Comment Dialog */}
      <Dialog open={commentDialogOpen} onClose={() => setCommentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Comment</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Your Comment"
            fullWidth
            multiline
            rows={4}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommentDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddComment} variant="contained">Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectDetailPage;