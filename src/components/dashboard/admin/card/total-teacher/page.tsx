"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, Typography, Box, Grid, Button } from '@mui/material';
import { useTeachers } from '@/hooks/useTeachers';
import { useTeachersData } from '@/hooks/useTeachersData';
import { useUsers } from '@/hooks/useUsers';
import { useUser } from '@/hooks/useUser';
import { useUserEnrollment } from '@/hooks/useUserEnrollment';
import { useUserEnrollmentData } from '@/hooks/useUserEnrollmentData';

export default function TotalTeacherPage() {
  const router = useRouter();
  return (
    <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4">Total Teacher</Typography>
      <Button onClick={() => router.push('/dashboard/admin/teacher/add')} variant="contained" sx={{ mt: 2 }}>
        Add Teacher
      </Button>
    </Box>
  );
}
