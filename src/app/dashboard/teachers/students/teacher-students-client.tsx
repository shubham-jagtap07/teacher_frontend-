'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { useRouter, useSearchParams } from 'next/navigation';
import apiClient from '@/services/api';
import { TeacherStudentsList } from '@/components/dashboard/teachers/teacher-students-list';

export default function TeacherStudentsClient(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const teacherId = searchParams.get('id');
  const teacherName = searchParams.get('name');
  
  const [students, setStudents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!teacherId) {
      setError('No teacher ID provided');
      setLoading(false);
      return;
    }

    const fetchStudents = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/students/teacher/${teacherId}`);
        setStudents(response.data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching students:', err);
        setError('Failed to load students data');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [teacherId]);

  if (loading) {
    return (
      <Box component="main" sx={{ flexGrow: 1, py: 8, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div>Loading students...</div>
      </Box>
    );
  }

  if (error) {
    return (
      <Box component="main" sx={{ flexGrow: 1, py: 8, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div>Error: {error}</div>
      </Box>
    );
  }

  return (
    <Box component="main" sx={{ flexGrow: 1, py: 8 }}>
      <Container maxWidth="lg">
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardHeader 
                title={`Students of ${teacherName || 'Teacher'}`}
                subheader={`Total students: ${students.length}`}
              />
              <CardContent>
                {students.length > 0 ? (
                  <TeacherStudentsList students={students} />
                ) : (
                  <Typography>No students found for this teacher.</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}