'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { useRouter } from 'next/navigation';
import { competitionReportService, Student } from '@/services/competition-report-service';

export default function TeacherStudentsPage({ params }: { params: { id: string } }): React.JSX.Element {
  const router = useRouter();
  const [students, setStudents] = React.useState<Student[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [teacherName, setTeacherName] = React.useState('');
  const [expandedCompetition, setExpandedCompetition] = React.useState<number | null>(null);

  React.useEffect(() => {
    const fetchStudents = async () => {
      try {
        const teacherId = parseInt(params.id);
        if (isNaN(teacherId)) {
          console.error('Invalid teacher ID');
          return;
        }

        const data = await competitionReportService.getStudentsByTeacherId(teacherId);
        setStudents(data);
        
        // Set teacher name from the first student if available
        if (data.length > 0) {
          setTeacherName(`${data[0].teacherFirstName} ${data[0].teacherLastName}`);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [params.id]);

  const handleBack = () => {
    router.push('/dashboard/admin/competition-report');
  };

  if (loading) {
    return (
      <Box component="main" sx={{ flexGrow: 1, py: 8 }}>
        <Container maxWidth="xl">
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ textAlign: 'center', py: 10 }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ mt: 2 }}>Loading students...</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  return (
    <Box component="main" sx={{ flexGrow: 1, py: 8 }}>
      <Container maxWidth="xl">
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h4" gutterBottom sx={{ color: 'primary.main' }}>
                    Students of {teacherName || 'Teacher'}
                  </Typography>
                  <Button variant="outlined" onClick={handleBack}>
                    Back to Teachers
                  </Button>
                </Box>
                <Typography variant="body1" paragraph>
                  List of students and their competition assignments
                </Typography>
                
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student ID</TableCell>
                      <TableCell>Student Name</TableCell>
                      <TableCell>DOB</TableCell>
                      <TableCell>Standard</TableCell>
                      <TableCell>Level</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Competition Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((student) => {
                      const fullName = `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}`;
                      
                      return (
                        <TableRow key={student.id}>
                          <TableCell>{student.id}</TableCell>
                          <TableCell>{fullName}</TableCell>
                          <TableCell>{student.dob || 'N/A'}</TableCell>
                          <TableCell>{student.std || 'N/A'}</TableCell>
                          <TableCell>{student.currentLevel || 'N/A'}</TableCell>
                          <TableCell>{student.status || 'N/A'}</TableCell>
                          <TableCell>
                            {student.competitions && student.competitions.length > 0 ? (
                              <Select
                                value={student.competitions[0]?.id || ''}
                                displayEmpty
                                fullWidth
                                size="small"
                                renderValue={(value) => {
                                  const competition = student.competitions.find(c => c.id === value);
                                  return competition ? competition.competitionName : 'Select Competition';
                                }}
                              >
                                {student.competitions.map((competition) => (
                                  <MenuItem key={competition.id} value={competition.id}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                      <Typography variant="subtitle2" fontWeight="bold">
                                        {competition.competitionName}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>Heading:</strong> {competition.heading}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>Description:</strong> {competition.description}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>Status:</strong> {competition.status}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>Registration Deadline:</strong> {competition.registrationLastDate}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>Start Date:</strong> {competition.startDate}
                                      </Typography>
                                      <Typography variant="body2" color="textSecondary">
                                        <strong>End Date:</strong> {competition.endDate}
                                      </Typography>
                                    </Box>
                                  </MenuItem>
                                ))}
                              </Select>
                            ) : (
                              <Typography color="textSecondary" fontStyle="italic">
                                Competition not assigned
                              </Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                
                {students.length === 0 && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography>No students found for this teacher.</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}