'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import { PencilIcon, TrashIcon, MagnifyingGlass, DownloadSimple } from '@phosphor-icons/react/dist/ssr';
import Swal from 'sweetalert2';
import ExcelJS from 'exceljs';
import apiClient from '@/services/api';
import { EditStudentForm } from './edit-student-form';
import eventEmitter from '@/lib/events';

// Define the student type
interface Student {
  id: number;
  enrollMeantType: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  whatsappNumber: string;
  

  dob: string;
  addmissionDate: string;
  std: string;
  currentLevel: string;
  center: string;
  state: string;
  district: string;
  address: string;
  city: string;
  email: string;
  country: string;
  taluka: string;
  teacherId: number;
  teacherFirstName: string;
  teacherLastName: string;
  teacherEmail: string;
  status: string;
}

// Define the competition type
interface Competition {
  id: number;
  competitionName: string;
  heading: string;
  description: string;
  registrationLastDate: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface UserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export function StudentList(): React.JSX.Element {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = React.useState<Student[]>([]);
  const [teacherId, setTeacherId] = React.useState<number | null>(null);

  const [loading, setLoading] = React.useState(true);
  const [editingStudent, setEditingStudent] = React.useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'PENDING' | 'APPROVED'>('ALL');
  const [enrollmentTypeFilter, setEnrollmentTypeFilter] = React.useState<'ALL' | 'ABACUS' | 'VEDIC-MATH'>('ALL'); // New enrollment type filter
  const [competitions, setCompetitions] = React.useState<Competition[]>([]);
  const [selectedCompetition, setSelectedCompetition] = React.useState<{[key: number]: number | null}>({});

  // Get teacher ID from localStorage on component mount
  React.useEffect(() => {
    const userDataString = localStorage.getItem('user-data');
    if (userDataString) {
      try {
        const userData: UserData = JSON.parse(userDataString);
        const id = Number.parseInt(userData.id, 10);
        setTeacherId(id);
        
        // Fetch students for this teacher (all students by default)
        fetchStudents(id);
        
        // Fetch all competitions
        fetchCompetitions();
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to retrieve teacher information. Please log in again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    } else {
      Swal.fire({
        title: 'Error!',
        text: 'Teacher information not found. Please log in again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  }, []);

  // Filter students based on status, enrollment type, and search term
  React.useEffect(() => {
    let result = students;
    
    // Apply status filter
    if (statusFilter !== 'ALL') {
      result = result.filter(student => student.status === statusFilter);
    }
    
    // Apply enrollment type filter
    if (enrollmentTypeFilter !== 'ALL') {
      result = result.filter(student => student.enrollMeantType === enrollmentTypeFilter);
    }
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(student => 
        `${student.firstName} ${student.middleName} ${student.lastName}`.toLowerCase().includes(term)
      );
    }
    
    setFilteredStudents(result);
  }, [students, statusFilter, enrollmentTypeFilter, searchTerm]);

  // Listen for student creation and update events
  React.useEffect(() => {
    const handleStudentCreated = () => {
      // Refresh the student list when a new student is created
      if (teacherId) {
        fetchStudents(teacherId);
      }
    };

    const handleStudentUpdated = () => {
      // Refresh the student list when a student is updated
      if (teacherId) {
        fetchStudents(teacherId);
      }
    };

    eventEmitter.on('studentCreated', handleStudentCreated);
    eventEmitter.on('studentUpdated', handleStudentUpdated);
    
    // Cleanup event listeners on component unmount
    return () => {
      eventEmitter.off('studentCreated', handleStudentCreated);
      eventEmitter.off('studentUpdated', handleStudentUpdated);
    };
  }, [teacherId]);

  const fetchStudents = async (id: number) => {
    setLoading(true);
    try {
      // Fetch all students for the teacher (not just approved)
      const endpoint = `/students/teacher/${id}`;
      
      const response = await apiClient.get<Student[]>(endpoint);
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to fetch students. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCompetitions = async () => {
    try {
      const response = await apiClient.get<Competition[]>('/competition/getAllCompetition');
      setCompetitions(response.data);
    } catch (error) {
      console.error('Error fetching competitions:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to fetch competitions. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleDelete = async (studentId: number) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiClient.delete(`/students/${studentId}`);
          // Remove the deleted student from the state immediately
          setStudents(prevStudents => prevStudents.filter(student => student.id !== studentId));
          setFilteredStudents(prevStudents => prevStudents.filter(student => student.id !== studentId));
          Swal.fire(
            'Deleted!',
            'Student has been deleted.',
            'success'
          );
        } catch (error) {
          console.error('Error deleting student:', error);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to delete student. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      }
    });
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
  };

  const handleEditSuccess = () => {
    setEditingStudent(null);
    // Refresh the student list
    if (teacherId) {
      fetchStudents(teacherId);
    }
  };

  // Export students to Excel
  const exportToExcel = async () => {
    try {
      // Create a new workbook
      const workbook = new ExcelJS.Workbook();
      
      // Create a worksheet
      const worksheet = workbook.addWorksheet('Students');
      
      // Define columns
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Enrollment Type', key: 'enrollMeantType', width: 15 },
        { header: 'First Name', key: 'firstName', width: 15 },
        { header: 'Middle Name', key: 'middleName', width: 15 },
        { header: 'Last Name', key: 'lastName', width: 15 },
        { header: 'Gender', key: 'gender', width: 10 },
        { header: 'WhatsApp Number', key: 'whatsappNumber', width: 15 },
        { header: 'Date of Birth', key: 'dob', width: 15 },
        { header: 'Admission Date', key: 'addmissionDate', width: 15 },
        { header: 'Standard', key: 'std', width: 10 },
        { header: 'Current Level', key: 'currentLevel', width: 15 },
        { header: 'Center', key: 'center', width: 15 },
        { header: 'State', key: 'state', width: 15 },
        { header: 'District', key: 'district', width: 15 },
        { header: 'Address', key: 'address', width: 20 },
        { header: 'City', key: 'city', width: 15 },
        { header: 'Email', key: 'email', width: 20 },
        { header: 'Country', key: 'country', width: 15 },
        { header: 'Taluka', key: 'taluka', width: 15 },
        { header: 'Teacher ID', key: 'teacherId', width: 10 },
        { header: 'Teacher First Name', key: 'teacherFirstName', width: 15 },
        { header: 'Teacher Last Name', key: 'teacherLastName', width: 15 },
        { header: 'Teacher Email', key: 'teacherEmail', width: 20 },
        { header: 'Status', key: 'status', width: 10 },
      ];
      
      // Add filtered students data to the worksheet
      filteredStudents.forEach((student, index) => {
        const row = worksheet.getRow(index + 2); // +2 because of header row
        
        // Set cell values
        row.values = [
          student.id,
          student.enrollMeantType,
          student.firstName,
          student.middleName,
          student.lastName,
          student.gender,
          student.whatsappNumber,
          student.dob,
          student.addmissionDate,
          student.std,
          student.currentLevel,
          student.center,
          student.state,
          student.district,
          student.address,
          student.city,
          student.email,
          student.country,
          student.taluka,
          student.teacherId,
          student.teacherFirstName,
          student.teacherLastName,
          student.teacherEmail,
          student.status,
        ];
        
        // Apply styles to header row
        if (index === 0) {
          const headerRow = worksheet.getRow(1);
          headerRow.font = { bold: true };
          headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' },
          };
          headerRow.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          };
        }
        
        // Apply border to data rows
        row.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
      
      // Auto-fit column widths
      worksheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell?.({ includeEmpty: true }, (cell) => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        column.width = Math.min(maxLength < 10 ? 10 : maxLength, 50); // Max width of 50
      });
      
      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      
      // Create a Blob from the buffer
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // Create a temporary link element to trigger download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students-list-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // Show success message
      Swal.fire({
        title: 'Success!',
        text: 'Students list exported to Excel successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      });
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to export students list to Excel. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };



  // Handle competition selection for a student
  const handleCompetitionChange = (studentId: number, competitionId: number) => {
    setSelectedCompetition(prev => ({
      ...prev,
      [studentId]: competitionId
    }));
  };

  // Assign competition to student
  const handleAssignCompetition = async (studentId: number) => {
    const competitionId = selectedCompetition[studentId];
    
    if (!competitionId) {
      Swal.fire({
        title: 'Error!',
        text: 'Please select a competition first.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    try {
      await apiClient.put(`/competition/${studentId}/${competitionId}/assign`);
      Swal.fire({
        title: 'Success!',
        text: 'Competition assigned to student successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      });
    } catch (error) {
      console.error('Error assigning competition:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to assign competition. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const visibleRows = filteredStudents;

  if (loading) {
    return (
      <Card>
        <CardHeader title="Manage Students" />
        <Divider />
        <CardContent>
          <Typography>Loading students...</Typography>
        </CardContent>
      </Card>
    );
  }

  if (editingStudent) {
    return (
      <EditStudentForm 
        student={editingStudent} 
        onCancel={handleCancelEdit} 
        onSuccess={handleEditSuccess} 
      />
    );
  }

  return (
    <Card>
      <CardHeader title="Manage Students" />
      <Divider />
      <CardContent>
        {/* Filter Buttons and Search */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <Button
              variant={statusFilter === 'ALL' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('ALL')}
            >
              All Status
            </Button>
            <Button
              variant={statusFilter === 'PENDING' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('PENDING')}
            >
              Pending
            </Button>
            <Button
              variant={statusFilter === 'APPROVED' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('APPROVED')}
            >
              Approved
            </Button>
            
            {/* Enrollment Type Filter Buttons */}
            <Button
              variant={enrollmentTypeFilter === 'ALL' ? 'contained' : 'outlined'}
              onClick={() => setEnrollmentTypeFilter('ALL')}
            >
              All Programs
            </Button>
            <Button
              variant={enrollmentTypeFilter === 'ABACUS' ? 'contained' : 'outlined'}
              onClick={() => setEnrollmentTypeFilter('ABACUS')}
            >
              Abacus
            </Button>
            <Button
              variant={enrollmentTypeFilter === 'VEDIC-MATH' ? 'contained' : 'outlined'}
              onClick={() => setEnrollmentTypeFilter('VEDIC-MATH')}
            >
              Vedic Math
            </Button>
            
            {/* Export to Excel Button */}
            <Button
              variant="contained"
              color="primary"
              onClick={exportToExcel}
              startIcon={<DownloadSimple weight="fill" />}
            >
              Export to Excel
            </Button>
          </Stack>
          
          {/* Search Field */}
          <TextField
            placeholder="Search by student name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MagnifyingGlass />
                </InputAdornment>
              ),
            }}
            sx={{ width: 300 }}
          />
        </Box>
        
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: '800px' }}>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Enrollment Type</TableCell>
                <TableCell>Standard</TableCell>
                <TableCell>Current Level</TableCell>
                <TableCell>Center</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>D.O.B</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Address</TableCell>
                {/* <TableCell>Assign Competition</TableCell> */}
                <TableCell>Teacher Name</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleRows.map((student) => {
                const fullName = `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}`;
                return (
                  <TableRow hover key={student.id}>
                    <TableCell>
                      <Stack sx={{ alignItems: 'flex-start' }}>
                        <Typography variant="subtitle2">{fullName}</Typography>
                        <Typography color="text.secondary" variant="body2">
                          ID: {student.id}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 'bold',
                          color: student.enrollMeantType === 'ABACUS' ? 'primary.main' : 'secondary.main'
                        }}
                      >
                        {student.enrollMeantType}
                      </Typography>
                    </TableCell>
                    <TableCell>{student.std}</TableCell>
                    <TableCell>{student.currentLevel}</TableCell>
                    <TableCell>{student.center}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{student.whatsappNumber}</Typography>
                      <Typography color="text.secondary" variant="body2">
                        {student.email}
                      </Typography>
                    </TableCell>
                    <TableCell>{student.dob}</TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 'bold',
                          color: student.status === 'APPROVED' ? 'success.main' : 'warning.main'
                        }}
                      >
                        {student.status || 'PENDING'}
                      </Typography>
                    </TableCell>
                    {/* <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <InputLabel id={`competition-label-${student.id}`}>Competition</InputLabel>
                          <Select
                            labelId={`competition-label-${student.id}`}
                            value={selectedCompetition[student.id] || ''}
                            label="Competition"
                            onChange={(e) => handleCompetitionChange(student.id, Number(e.target.value))}
                          >
                            <MenuItem value="">
                              <em>Select Competition</em>
                            </MenuItem>
                            {competitions.map((competition) => (
                              <MenuItem key={competition.id} value={competition.id}>
                                {competition.competitionName}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <Button 
                          variant="contained" 
                          size="small"
                          onClick={() => handleAssignCompetition(student.id)}
                        >
                          Assign
                        </Button>
                      </Stack>
                    </TableCell> */}
                    <TableCell>{student.address}</TableCell>
                    
                    <TableCell>{student.teacherFirstName} {student.teacherLastName}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <IconButton 
                          color="primary" 
                          onClick={() => handleEdit(student)}
                        >
                          <PencilIcon />
                        </IconButton>
                        <IconButton 
                          color="error" 
                          onClick={() => handleDelete(student.id)}
                        >
                          <TrashIcon />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>

      </CardContent>
    </Card>
  );
}