'use client'
import React, { useEffect, useState } from 'react';
import { Typography, Box, Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow, Dialog, DialogContent, IconButton } from '@mui/material';
import { X as CloseIcon } from '@phosphor-icons/react/dist/ssr/X';
import apiClient from '@/services/api';

interface Teacher {
  id: number;
  teacherId?: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePicture?: string;
  aadharImage?: string;
  markshitImage?: string;
  // Add other properties as needed
}

export default function TotalTeacherPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [openPreview, setOpenPreview] = useState(false);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const response = await apiClient.get<Teacher[]>('/teachers');
        setTeachers(response.data);
      } catch (error) {
        console.error('Error fetching teachers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeachers();
  }, []);

  const handleImagePreview = (imageUrl: string) => {
    setPreviewImage(imageUrl);
    setOpenPreview(true);
  };

  const handleClosePreview = () => {
    setOpenPreview(false);
    setPreviewImage(null);
  };

  const renderImageCell = (imageUrl?: string) => {
    if (!imageUrl) {
      return (
        <Box 
          sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: '50%', 
            backgroundColor: '#f0f0f0', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: '12px',
            color: '#666'
          }}
        >
          No Image
        </Box>
      );
    }

    return (
      <Box
        component="img"
        src={imageUrl}
        alt="Teacher Image"
        onClick={() => handleImagePreview(imageUrl)}
        sx={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          objectFit: 'cover',
          cursor: 'pointer',
          border: '1px solid #ddd',
          '&:hover': {
            opacity: 0.8
          }
        }}
      />
    );
  };

  return (
    <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4">All Teachers</Typography>
      
      <Card sx={{ mt: 3 }}>
        <CardContent>
          {loading ? (
            <Typography>Loading teachers...</Typography>
          ) : teachers.length === 0 ? (
            <Typography>No teachers found.</Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Profile Picture</TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Aadhar Image</TableCell>
                  <TableCell>Marksheet Image</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell>{renderImageCell(teacher.profilePicture)}</TableCell>
                    <TableCell>{teacher.teacherId || teacher.id}</TableCell>
                    <TableCell>{teacher.firstName} {teacher.lastName}</TableCell>
                    <TableCell>{teacher.email}</TableCell>
                    <TableCell>{renderImageCell(teacher.aadharImage)}</TableCell>
                    <TableCell>{renderImageCell(teacher.markshitImage)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog 
        open={openPreview} 
        onClose={handleClosePreview}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 1, position: 'relative' }}>
          <IconButton
            onClick={handleClosePreview}
            sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}
          >
            <CloseIcon />
          </IconButton>
          {previewImage && (
            <Box
              component="img"
              src={previewImage}
              alt="Preview"
              sx={{
                width: '100%',
                maxHeight: '80vh',
                objectFit: 'contain'
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}