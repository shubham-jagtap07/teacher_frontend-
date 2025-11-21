import * as React from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

interface Student {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  enrollMeantType: string;
  std: string;
  currentLevel: string;
  center: string;
  whatsappNumber: string;
  email: string;
  status: string;
}

export interface TeacherStudentsListProps {
  students: Student[];
}

export function TeacherStudentsList({ students }: TeacherStudentsListProps): React.JSX.Element {
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table sx={{ minWidth: 800 }}>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Enrollment Type</TableCell>
            <TableCell>Standard</TableCell>
            <TableCell>Current Level</TableCell>
            <TableCell>Center</TableCell>
            <TableCell>Contact</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {students.map((student) => {
            const fullName = `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}`;
            return (
              <TableRow hover key={student.id}>
                <TableCell>
                  <Typography variant="subtitle2">{fullName}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    ID: {student.id}
                  </Typography>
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
              </TableRow>
            );
          })}
          {students.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center">
                No students found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  );
}