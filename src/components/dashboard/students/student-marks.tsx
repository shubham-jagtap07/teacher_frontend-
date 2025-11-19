'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr';
import Swal from 'sweetalert2';
import apiClient from '@/services/api';

// Define types
interface Student {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  currentLevel: string;
  state: string;
  district: string;
  center: string;
  teacherFirstName: string;
  teacherLastName: string;
  levelWiseMark: Record<string, number>;
}

interface Level {
  id: number;
  name: string;
}

export function StudentMarks(): React.JSX.Element {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [allStudents, setAllStudents] = React.useState<Student[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [loadingStudents, setLoadingStudents] = React.useState<boolean>(false);
  const [loadingLevels, setLoadingLevels] = React.useState<boolean>(false);
  const [savingMarks, setSavingMarks] = React.useState<boolean>(false);
  const [initialLoad, setInitialLoad] = React.useState<boolean>(true);
  // State to track marks for each student and level
  const [studentMarks, setStudentMarks] = React.useState<Record<string, Record<string, number>>>({});

  // Fetch all levels on component mount
  React.useEffect(() => {
    fetchLevels();
  }, []);

  // Fetch all students on component mount
  React.useEffect(() => {
    fetchAllStudents();
  }, []);

  // Filter students when search term changes
  React.useEffect(() => {
    if (initialLoad) return;
    
    if (!searchTerm) {
      setStudents(allStudents);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = allStudents.filter(student => {
        const fullName = `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}`.toLowerCase();
        return fullName.includes(term);
      });
      setStudents(filtered);
    }
  }, [searchTerm, allStudents, initialLoad]);

  // Initialize student marks when students change
  React.useEffect(() => {
    const initialStudentMarks: Record<string, Record<string, number>> = {};
    students.forEach(student => {
      initialStudentMarks[student.id.toString()] = { ...student.levelWiseMark };
    });
    setStudentMarks(initialStudentMarks);
  }, [students]);

  // Fetch all students for the teacher
  const fetchAllStudents = async () => {
    setLoadingStudents(true);
    try {
      // Get teacher ID from localStorage
      const userData = localStorage.getItem('user-data');
      let teacherId: string | null = null;
      
      if (userData) {
        try {
          const parsedUserData = JSON.parse(userData);
          teacherId = parsedUserData.id;
        } catch (parseError) {
          console.error('Error parsing user data from localStorage:', parseError);
        }
      }
      
      if (!teacherId) {
        Swal.fire({
          title: 'Error!',
          text: 'Teacher ID not found. Please login again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
        return;
      }
      
      // Fetch all students by teacher ID
      const response = await apiClient.get<Student[]>(`/students/teacher/${teacherId}`);
      const studentData = Array.isArray(response.data) ? response.data : [];
      setAllStudents(studentData);
      setStudents(studentData);
      setInitialLoad(false);
    } catch (error) {
      console.error('Error fetching students:', error);
      setStudents([]);
      setAllStudents([]);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to fetch students. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setLoadingStudents(false);
    }
  };

  // Fetch all levels
  const fetchLevels = async () => {
    setLoadingLevels(true);
    try {
      const response = await apiClient.get<Level[]>('/levels');
      // Convert names to uppercase for display
      const levelsWithUpperCaseNames = response.data.map(level => ({
        ...level,
        name: level.name.toUpperCase()
      }));
      setLevels(levelsWithUpperCaseNames);
    } catch (error) {
      console.error('Error fetching levels:', error);
      setLevels([]);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to fetch levels. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setLoadingLevels(false);
    }
  };

  // Handle mark change for a specific student and level
  const handleMarkChange = (studentId: number, level: string, mark: number) => {
    setStudentMarks(prev => {
      const studentIdStr = studentId.toString();
      const updatedStudentMarks = { ...prev };
      
      if (!updatedStudentMarks[studentIdStr]) {
        updatedStudentMarks[studentIdStr] = {};
      }
      
      updatedStudentMarks[studentIdStr] = {
        ...updatedStudentMarks[studentIdStr],
        [level]: mark
      };
      
      return updatedStudentMarks;
    });
  };

  // Save marks for a specific student
  const handleSaveMarks = async (studentId: number) => {
    const marksToSave = studentMarks[studentId.toString()];
    
    if (!marksToSave) {
      Swal.fire({
        title: 'Warning!',
        text: 'No marks to save.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    setSavingMarks(true);
    try {
      await apiClient.put(`/students/${studentId}/marks`, marksToSave);
      
      Swal.fire({
        title: 'Success!',
        text: 'Student marks saved successfully!',
        icon: 'success',
        confirmButtonText: 'OK'
      });
      
      // Refresh the student list
      fetchAllStudents();
    } catch (error: any) {
      console.error('Error saving student marks:', error);
      Swal.fire({
        title: 'Error!',
        text: error.response?.data?.message || 'Failed to save student marks. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setSavingMarks(false);
    }
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  return (
    <Card>
      <CardHeader title="Student Marks Management" />
      <Divider />
      <CardContent>
        <Stack spacing={3}>
          {/* Search Box */}
          <Box>
            <TextField
              fullWidth
              label="Search Students"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by student name..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MagnifyingGlass fontSize="var(--icon-fontSize-md)" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          
          {/* Students Table */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Students List
              {searchTerm && ` (filtered by: "${searchTerm}")`}
            </Typography>
            
            {loadingStudents ? (
              <Typography>Loading students...</Typography>
            ) : students.length === 0 ? (
              <Typography>No students found.</Typography>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table sx={{ minWidth: '800px' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student Name</TableCell>
                      <TableCell>Current Level</TableCell>
                      <TableCell>District</TableCell>
                      <TableCell>Center</TableCell>
                      <TableCell>Teacher</TableCell>
                      {levels.map(level => (
                        <TableCell key={level.id} align="center">
                          {level.name}
                        </TableCell>
                      ))}
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((student) => {
                      const fullName = `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}`;
                      const teacherName = `${student.teacherFirstName} ${student.teacherLastName}`;
                      return (
                        <TableRow hover key={student.id}>
                          <TableCell>
                            <Stack>
                              <Typography variant="subtitle2">{fullName}</Typography>
                              <Typography color="text.secondary" variant="body2">
                                ID: {student.id}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{student.currentLevel}</TableCell>
                          <TableCell>{student.district}</TableCell>
                          <TableCell>{student.center}</TableCell>
                          <TableCell>{teacherName}</TableCell>
                          {levels.map(level => (
                            <TableCell key={level.id} align="center">
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                {student.currentLevel === level.name && (
                                  <Typography variant="caption" color="primary" sx={{ fontWeight: 'bold' }}>
                                    (Current)
                                  </Typography>
                                )}
                                <TextField
                                  type="number"
                                  size="small"
                                  value={studentMarks[student.id.toString()]?.[level.name] || student.levelWiseMark?.[level.name] || ''}
                                  onChange={(e) => {
                                    const value = e.target.value === '' ? '' : Number(e.target.value);
                                    if (value === '' || (typeof value === 'number' && value >= 0 && value <= 100)) {
                                      handleMarkChange(student.id, level.name, value === '' ? 0 : value);
                                    }
                                  }}
                                  InputProps={{
                                    inputProps: { 
                                      min: 0, 
                                      max: 100 
                                    }
                                  }}
                                  sx={{ width: 80 }}
                                />
                              </Box>
                            </TableCell>
                          ))}
                          <TableCell align="center">
                            <Button
                              variant="contained"
                              size="small"
                              disabled={savingMarks}
                              onClick={() => handleSaveMarks(student.id)}
                            >
                              {savingMarks ? 'Saving...' : 'Save'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}