'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { Controller, useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import apiClient from '@/services/api';
import Swal from 'sweetalert2';
import { LoadingButton } from '@/components/core/loading-button';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';
import { createTeacherWithImages, deleteTeacher as deleteTeacherApi, getTeacherById, updateTeacher, updateTeacherWithImages } from '@/services/teacher-service';
import Link from 'next/link';

const schema = zod.object({
  teacherId: zod.string().optional(),
  firstName: zod.string().min(1, { message: 'First name is required' }),
  lastName: zod.string().min(1, { message: 'Last name is required' }),
  email: zod.string().min(1, { message: 'Email is required' }).email(),
  password: zod.string().min(1, { message: 'Password is required' }),
  branchNames: zod.array(zod.string()).min(1, { message: 'At least one branch is required' }),
  education: zod.string().min(1, { message: 'Education is required' }),
  marksheet: zod.string().optional(),
  role: zod.enum(['TEACHER']), // Changed to match backend enum
  fees: zod.number().min(0, { message: 'Fees must be a positive number' }).optional(),
  amountPaid: zod.number().min(0, { message: 'Amount paid must be a positive number' }).optional(),
  invoice: zod.string().optional(),
  paymentType: zod.enum(['cash', 'card', 'online', 'cheque']),
});

type Values = zod.infer<typeof schema>;

const defaultValues = {
  teacherId: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  branchNames: [''],
  education: '',
  marksheet: '',
  role: 'TEACHER' as const, // Changed to match backend
  fees: undefined,
  amountPaid: undefined,
  invoice: '',
  paymentType: 'cash' as const,
};

export function AddTeacherForm(): React.JSX.Element {
  const [branches, setBranches] = React.useState<string[]>(['']);
  const [teachers, setTeachers] = React.useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false); // State for spinner
  const [aadharFile, setAadharFile] = React.useState<File | null>(null);
  const [marksheetFile, setMarksheetFile] = React.useState<File | null>(null);
  const [profilePictureFile, setProfilePictureFile] = React.useState<File | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [remainingAmount, setRemainingAmount] = React.useState<number | undefined>(undefined); // State for remaining amount
  
  // State for edit dialog
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [editingTeacher, setEditingTeacher] = React.useState<any>(null);
  const [editBranches, setEditBranches] = React.useState<string[]>(['']);
  
  // State for edit form images
  const [editAadharFile, setEditAadharFile] = React.useState<File | null>(null);
  const [editMarksheetFile, setEditMarksheetFile] = React.useState<File | null>(null);
  const [editProfilePictureFile, setEditProfilePictureFile] = React.useState<File | null>(null);
  const [editProfilePicturePreview, setEditProfilePicturePreview] = React.useState<string | null>(null);
  
  // State for image preview modal
  const [imagePreviewOpen, setImagePreviewOpen] = React.useState(false);
  const [previewImageUrl, setPreviewImageUrl] = React.useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<Values>({
    defaultValues,
    resolver: zodResolver(schema) as any // Type assertion to avoid resolver type issues
  });
  
  // Form for edit dialog
  const {
    control: editControl,
    handleSubmit: handleEditSubmit,
    watch: editWatch,
    setValue: setEditValue,
    formState: { errors: editErrors },
  } = useForm<Values>({
    defaultValues,
    resolver: zodResolver(schema) as any
  });

  // Watch fees and amountPaid to calculate remaining amount
  const fees = watch('fees');
  const amountPaid = watch('amountPaid');
  
  // Watch edit form values
  const editFees = editWatch('fees');
  const editAmountPaid = editWatch('amountPaid');
  const [editRemainingAmount, setEditRemainingAmount] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (fees !== undefined && amountPaid !== undefined) {
      const remaining = Math.max(0, fees - amountPaid);
      setRemainingAmount(remaining);
    } else if (fees !== undefined) {
      setRemainingAmount(fees);
    } else {
      setRemainingAmount(undefined);
    }
  }, [fees, amountPaid]);
  
  // Calculate remaining amount for edit form
  React.useEffect(() => {
    if (editFees !== undefined && editAmountPaid !== undefined) {
      const remaining = Math.max(0, editFees - editAmountPaid);
      setEditRemainingAmount(remaining);
    } else if (editFees !== undefined) {
      setEditRemainingAmount(editFees);
    } else {
      setEditRemainingAmount(undefined);
    }
  }, [editFees, editAmountPaid]);

  // Handle profile picture preview
  React.useEffect(() => {
    if (profilePictureFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result as string);
      };
      reader.readAsDataURL(profilePictureFile);
    } else {
      setProfilePicturePreview(null);
    }
  }, [profilePictureFile]);
  
  // Handle edit profile picture preview
  React.useEffect(() => {
    if (editProfilePictureFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditProfilePicturePreview(reader.result as string);
      };
      reader.readAsDataURL(editProfilePictureFile);
    } else if (editingTeacher?.profilePicture) {
      setEditProfilePicturePreview(editingTeacher.profilePicture);
    } else {
      setEditProfilePicturePreview(null);
    }
  }, [editProfilePictureFile, editingTeacher?.profilePicture]);
  
  const onSubmit = React.useCallback(
    async (data: Values): Promise<void> => {
      if (isSubmitting) return; // guard against double submissions
      // Set submitting state to show spinner
      setIsSubmitting(true);
      
      try {
        // Get masterAdminId from localStorage
        const userData = localStorage.getItem('user-data');
        let masterAdminId: string | null = null;
        
        if (userData) {
          try {
            const parsedUserData = JSON.parse(userData);
            masterAdminId = parsedUserData.id;
          } catch (parseError) {
            console.error('Error parsing user data from localStorage:', parseError);
          }
        }
        
        if (!masterAdminId) {
          throw new Error('Master Admin ID not found in localStorage');
        }
        
        // Prepare data to match backend TeacherRequests DTO
        const requestData = {
          teacherId: data.teacherId || undefined,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          paymentType: data.paymentType,
          branchName: branches.filter(branch => branch.trim() !== ''), // Filter out empty branches
          fees: data.fees, // Add fees to request data
          paid: data.amountPaid, // Changed from amountPaid to paid to match backend
          education: data.education,
          markshit: data.marksheet, // Changed from marksheet to markshit to match backend
          invoice: data.invoice,
        };
        
        // Make API call to register teacher with images (multipart)
        const responseData = await createTeacherWithImages(requestData as any, {
          masterAdminId: Number(masterAdminId),
          addharImage: aadharFile,
          markshitImage: marksheetFile,
          profilePicture: profilePictureFile,
        });
        
        // Add to teachers list
        const newTeacher = {
          id: responseData.id,
          ...data,
          profilePicture: profilePicturePreview // Add profile picture preview to the teacher data
        };
        
        setTeachers([...teachers, newTeacher]);
        
        // Show success popup
        Swal.fire({
          title: 'Success!',
          text: 'Teacher added successfully!',
          icon: 'success',
          confirmButtonText: 'OK'
        });
        
        // Reset form
        reset(defaultValues);
        setBranches(['']);
        setAadharFile(null);
        setMarksheetFile(null);
        setProfilePictureFile(null);
        setProfilePicturePreview(null);
        setRemainingAmount(undefined); // Reset remaining amount
      } catch (error) {
        console.error('Error adding teacher:', error);
        // Show error popup
        Swal.fire({
          title: 'Error!',
          text: 'Failed to add teacher. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      } finally {
        // Reset submitting state
        setIsSubmitting(false);
      }
    },
    [teachers, reset, branches, aadharFile, marksheetFile, profilePictureFile]
  );

  const handleDelete = React.useCallback(async (id: number) => {
    const res = await Swal.fire({
      title: 'Delete teacher?',
      text: 'This will also delete associated images.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#d33'
    });
    if (!res.isConfirmed) return;
    try {
      setDeletingId(id);
      await deleteTeacherApi(id);
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      Swal.fire('Deleted', 'Teacher removed successfully', 'success');
    } catch (err) {
      Swal.fire('Error', 'Failed to delete teacher', 'error');
    } finally {
      setDeletingId(null);
    }
  }, []);
  
  // Handle edit button click
  const handleEditClick = async (teacher: any) => {
    setEditingTeacher(teacher);
    setEditBranches(teacher.branchNames && teacher.branchNames.length > 0 ? teacher.branchNames : ['']);
    
    // Reset image states
    setEditAadharFile(null);
    setEditMarksheetFile(null);
    setEditProfilePictureFile(null);
    setEditProfilePicturePreview(null);
    
    try {
      // Fetch the latest teacher data from the backend
      const teacherData = await getTeacherById(teacher.id);
      
      // Set form values for edit dialog with fresh data
      setEditValue('teacherId', teacherData.teacherId || '');
      setEditValue('firstName', teacherData.firstName || '');
      setEditValue('lastName', teacherData.lastName || '');
      setEditValue('email', teacherData.email || '');
      setEditValue('password', ''); // Don't prefill password for security
      setEditValue('education', teacherData.education || '');
      setEditValue('marksheet', teacherData.markshit || ''); // Note: backend uses 'markshit' but frontend uses 'marksheet'
      setEditValue('invoice', teacherData.invoice || '');
      setEditValue('fees', teacherData.fees || undefined);
      setEditValue('amountPaid', 0); // Initialize with 0 for new payment
      setEditValue('paymentType', teacherData.paymentType as 'cash' | 'card' | 'online' | 'cheque' || 'cash');
      
      // Set initial remaining amount
      const initialFees = teacherData.fees || undefined;
      const currentPaid = teacherData.paid || undefined;
      if (initialFees !== undefined && currentPaid !== undefined) {
        setEditRemainingAmount(Math.max(0, initialFees - currentPaid));
      } else if (initialFees !== undefined) {
        setEditRemainingAmount(initialFees);
      } else {
        setEditRemainingAmount(undefined);
      }
      
      setEditDialogOpen(true);
    } catch (error) {
      console.error('Error fetching teacher data:', error);
      // Still open the dialog with the existing data
      setEditValue('teacherId', teacher.teacherId || '');
      setEditValue('firstName', teacher.firstName || '');
      setEditValue('lastName', teacher.lastName || '');
      setEditValue('email', teacher.email || '');
      setEditValue('password', ''); // Don't prefill password for security
      setEditValue('education', teacher.education || '');
      setEditValue('marksheet', teacher.marksheet || ''); // Note: frontend uses 'marksheet'
      setEditValue('invoice', teacher.invoice || '');
      setEditValue('fees', teacher.fees || undefined);
      setEditValue('amountPaid', 0); // Initialize with 0 for new payment
      setEditValue('paymentType', teacher.paymentType || 'cash');
      
      // Set initial remaining amount
      const initialFees = teacher.fees || undefined;
      const currentPaid = teacher.paid || undefined;
      if (initialFees !== undefined && currentPaid !== undefined) {
        setEditRemainingAmount(Math.max(0, initialFees - currentPaid));
      } else if (initialFees !== undefined) {
        setEditRemainingAmount(initialFees);
      } else {
        setEditRemainingAmount(undefined);
      }
      
      setEditDialogOpen(true);
    }
  };
  
  // Handle edit form submission
  const handleEditSubmitForm = React.useCallback(
    async (data: Values): Promise<void> => {
      if (!editingTeacher) return;
      
      try {
        // Calculate new values
        const currentFees = data.fees ?? editingTeacher.fees ?? 0;
        const currentPaid = editingTeacher.paid ?? 0;
        const newPayment = data.amountPaid ?? 0;
        const totalPaid = currentPaid + newPayment;
        const remaining = Math.max(0, currentFees - totalPaid);
        
        // Prepare data for update
        const updateData = {
          teacherId: data.teacherId || undefined,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          education: data.education,
          markshit: data.marksheet,
          invoice: data.invoice,
          branchName: editBranches.filter(branch => branch.trim() !== ''),
          fees: data.fees,
          paid: newPayment, // Only send the new payment amount
          paymentType: data.paymentType,
          profilePicture: editingTeacher.profilePicture || '',
        };
        
        // Update teacher with images if any image is provided, otherwise use regular update
        let updatedTeacher;
        if (editAadharFile || editMarksheetFile || editProfilePictureFile) {
          updatedTeacher = await updateTeacherWithImages(editingTeacher.id, updateData, {
            addharImage: editAadharFile,
            markshitImage: editMarksheetFile,
            profilePicture: editProfilePictureFile,
          });
        } else {
          updatedTeacher = await updateTeacher(editingTeacher.id, updateData);
        }
        
        // Update teacher in the list
        setTeachers(prev => prev.map(t => t.id === editingTeacher.id ? { 
          ...t, 
          ...updatedTeacher,
          paid: totalPaid, // Update the displayed paid amount
          remainingAmount: remaining // Update the displayed remaining amount
        } : t));
        
        // Close dialog and show success message
        setEditDialogOpen(false);
        Swal.fire({
          title: 'Success!',
          text: 'Teacher updated successfully!',
          icon: 'success',
          confirmButtonText: 'OK'
        });
      } catch (error) {
        console.error('Error updating teacher:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to update teacher. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    },
    [editingTeacher, editBranches, editAadharFile, editMarksheetFile, editProfilePictureFile]
  );
  
  // Handle edit branch management
  const handleAddEditBranch = () => {
    setEditBranches(prev => [...prev, '']);
  };

  const handleEditBranchChange = (index: number, value: string) => {
    const newBranches = [...editBranches];
    newBranches[index] = value;
    setEditBranches(newBranches);
  };

  const handleRemoveEditBranch = (index: number) => {
    if (editBranches.length <= 1) return;
    const newBranches = editBranches.filter((_, i) => i !== index);
    setEditBranches(newBranches);
  };
  
  // Handle image preview
  const handleImagePreview = (imageUrl: string) => {
    setPreviewImageUrl(imageUrl);
    setImagePreviewOpen(true);
  };
  
  // Close image preview
  const closeImagePreview = () => {
    setImagePreviewOpen(false);
    setPreviewImageUrl(null);
  };
  
  React.useEffect(() => {
    const getAllTeachers = async () => {
      try {
        // Get masterAdminId from localStorage
        const userData = localStorage.getItem('user-data');
        let masterAdminId: string | null = null;
        
        if (userData) {
          try {
            const parsedUserData = JSON.parse(userData);
            masterAdminId = parsedUserData.id;
          } catch (parseError) {
            console.error('Error parsing user data from localStorage:', parseError);
          }
        }
        
        if (!masterAdminId) {
          console.error('Master Admin ID not found in localStorage');
          return;
        }
        
        // Make API call to fetch all teachers for this master admin
        // Using the correct endpoint from TeacherController
        const response = await apiClient.get(`/teachers/master-admin/${masterAdminId}`);
        setTeachers(response.data); 
        console.log(response.data);
      } catch (error) {
        console.error("Error fetching teachers:", error);
      }
    };

    getAllTeachers();
  }, []);

  const handleAddBranch = () => {
    const newBranches = [...branches, ''];
    setBranches(newBranches);
  };

  const handleBranchChange = (index: number, value: string) => {
    const newBranches = [...branches];
    newBranches[index] = value;
    setBranches(newBranches);
  };

  const handleRemoveBranch = (index: number) => {
    if (branches.length <= 1) return;
    const newBranches = branches.filter((_, i) => i !== index);
    setBranches(newBranches);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Card>
        <CardHeader title="Add New Teacher" sx={{ pb: 0 }} />
        <Divider />
        <CardContent>
          <Grid container spacing={3}>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="teacherId"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.teacherId)} fullWidth>
                    <InputLabel>Teacher ID (Optional)</InputLabel>
                    <OutlinedInput {...field} label="Teacher ID (Optional)" />
                    {errors.teacherId ? <FormHelperText>{errors.teacherId.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="firstName"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.firstName)} fullWidth>
                    <InputLabel required>First Name</InputLabel>
                    <OutlinedInput {...field} label="First Name" />
                    {errors.firstName ? <FormHelperText>{errors.firstName.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="lastName"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.lastName)} fullWidth>
                    <InputLabel required>Last Name</InputLabel>
                    <OutlinedInput {...field} label="Last Name" />
                    {errors.lastName ? <FormHelperText>{errors.lastName.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.email)} fullWidth>
                    <InputLabel required>Email</InputLabel>
                    <OutlinedInput {...field} label="Email" type="email" />
                    {errors.email ? <FormHelperText>{errors.email.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.password)} fullWidth>
                    <InputLabel required>Password</InputLabel>
                    <OutlinedInput {...field} label="Password" type="password" />
                    {errors.password ? <FormHelperText>{errors.password.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2">Branch Names</Typography>
              <Stack spacing={2}>
                {branches.map((branch, index) => (
                  <Stack direction="row" key={index} spacing={2}>
                    <TextField
                      fullWidth
                      value={branch}
                      onChange={(e) => handleBranchChange(index, e.target.value)}
                      placeholder={`Branch ${index + 1}`}
                    />
                    {branches.length > 1 && (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleRemoveBranch(index)}
                        sx={{ minWidth: 'unset', width: 40, height: 40 }}
                      >
                        -
                      </Button>
                    )}
                  </Stack>
                ))}
                <Button
                  variant="outlined"
                  onClick={handleAddBranch}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  + Add Branch
                </Button>
              </Stack>
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="education"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.education)} fullWidth>
                    <InputLabel required>Education</InputLabel>
                    <OutlinedInput {...field} label="Education" />
                    {errors.education ? <FormHelperText>{errors.education.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            {/* <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="marksheet"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.marksheet)} fullWidth>
                    <InputLabel>Marksheet/Certification</InputLabel>
                    <OutlinedInput {...field} label="Marksheet/Certification" />
                    {errors.marksheet ? <FormHelperText>{errors.marksheet.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid> */}
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.role)} fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select {...field} label="Role" value={field.value} disabled>
                      <MenuItem value="TEACHER">Teacher</MenuItem>
                    </Select>
                    {errors.role ? <FormHelperText>{errors.role.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="fees"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.fees)} fullWidth>
                    <InputLabel required>Total Fees (₹)</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Total Fees (₹)"
                      onChange={(e) => {
                        const value = e.target.value === '' ? undefined : Number(e.target.value);
                        field.onChange(value);
                      }}
                      value={field.value ?? ''}
                      type="number"
                    />
                    {errors.fees ? <FormHelperText>{errors.fees.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="amountPaid"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.amountPaid)} fullWidth>
                    <InputLabel required>Amount Paid (₹)</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Amount Paid (₹)"
                      onChange={(e) => {
                        const value = e.target.value === '' ? undefined : Number(e.target.value);
                        field.onChange(value);
                      }}
                      value={field.value ?? ''}
                      type="number"
                    />
                    {errors.amountPaid ? <FormHelperText>{errors.amountPaid.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <FormControl fullWidth>
                <TextField
                  label="Remaining Amount (₹)"
                  value={remainingAmount !== undefined ? remainingAmount : ''}
                  InputProps={{
                    readOnly: true,
                  }}
                  variant="outlined"
                />
              </FormControl>
            </Grid>
            {/* <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="invoice"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.invoice)} fullWidth>
                    <InputLabel>Invoice</InputLabel>
                    <OutlinedInput {...field} label="Invoice" />
                    {errors.invoice ? <FormHelperText>{errors.invoice.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid> */}
            <Grid size={{ md: 6, xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel shrink>Aadhar Image</InputLabel>
                <TextField
                  type="file"
                  inputProps={{ accept: 'image/*' }}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setAadharFile(e.target.files?.[0] || null)
                  }
                />
              </FormControl>
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel shrink>Marksheet Image</InputLabel>
                <TextField
                  type="file"
                  inputProps={{ accept: 'image/*' }}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setMarksheetFile(e.target.files?.[0] || null)
                  }
                />
              </FormControl>
            </Grid>
            {/* Profile Picture Field */}
            <Grid size={{ md: 6, xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel shrink>Profile Picture</InputLabel>
                <TextField
                  type="file"
                  inputProps={{ accept: 'image/*' }}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setProfilePictureFile(e.target.files?.[0] || null)
                  }
                />
              </FormControl>
              {/* Profile Picture Preview */}
              {profilePicturePreview && (
                <Box mt={2} textAlign="center">
                  <Typography variant="subtitle2" gutterBottom>
                    Profile Picture Preview
                  </Typography>
                  <img
                    src={profilePicturePreview}
                    alt="Profile Preview"
                    style={{
                      width: '100px',
                      height: '100px',
                      borderRadius: '50%',
                      border: '1px solid #ddd',
                      padding: '3px',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              )}
            </Grid>
            <Grid size={{ md: 6, xs: 12 }}>
              <Controller
                control={control}
                name="paymentType"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.paymentType)} fullWidth>
                    <InputLabel>Payment Type</InputLabel>
                    <Select {...field} label="Payment Type" value={field.value}>
                      <MenuItem value="cash">Cash</MenuItem>
                      <MenuItem value="card">Card</MenuItem>
                      <MenuItem value="online">Online</MenuItem>
                      <MenuItem value="cheque">Cheque</MenuItem>
                    </Select>
                    {errors.paymentType ? <FormHelperText>{errors.paymentType.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <LoadingButton 
                  loading={isSubmitting} 
                  type="submit" 
                  variant="contained" 
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  loadingText="Adding..."
                >
                  Add Teacher
                </LoadingButton>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {teachers.length > 0 && (
        <Card>
          <CardHeader title="Recently Added Teachers" />
          <Divider />
          <CardContent>
            <Box sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 800 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Teacher ID</TableCell>
                    <TableCell>Profile</TableCell>
                    <TableCell>First Name</TableCell>
                    <TableCell>Last Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Branch Name</TableCell>
                    <TableCell>Fees</TableCell>
                    <TableCell>Paid</TableCell>
                    <TableCell>Remaining</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {teachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell>{teacher.teacherId || teacher.id}</TableCell>
                      <TableCell>
                        {teacher.profilePicture ? (
                          <>
                            <img
                              src={teacher.profilePicture}
                              alt="Profile"
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1px solid #ddd',
                                cursor: 'pointer',
                              }}
                              onClick={() => handleImagePreview(teacher.profilePicture)}
                            />
                            <Button 
                              size="small" 
                              onClick={() => handleImagePreview(teacher.profilePicture)}
                              sx={{ ml: 1 }}
                            >
                              View
                            </Button>
                          </>
                        ) : (
                          <Box
                            sx={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              backgroundColor: '#f0f0f0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid #ddd',
                              fontSize: '12px',
                              color: '#666',
                            }}
                          >
                            No Image
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link href={`/dashboard/teachers/profile?id=${teacher.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          {teacher.firstName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/dashboard/teachers/profile?id=${teacher.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          {teacher.lastName}
                        </Link>
                      </TableCell>
                      <TableCell>{teacher.email}</TableCell>
                      <TableCell>{teacher.role}</TableCell>
                      <TableCell>{teacher.branchNames?.join(', ') || ''}</TableCell>
                      <TableCell>₹{teacher.fees ?? 0}</TableCell>
                      <TableCell>₹{teacher.paid ?? 0}</TableCell>
                      <TableCell>₹{(teacher.remainingAmount ?? 0)}</TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          color="primary"
                          size="small"
                          onClick={() => handleEditClick(teacher)}
                          sx={{ mr: 1 }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleDelete(teacher.id)}
                          disabled={deletingId === teacher.id}
                        >
                          {deletingId === teacher.id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </CardContent>
        </Card>
      )}
      
      {/* Edit Teacher Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Teacher</DialogTitle>
        <DialogContent>
          {editingTeacher && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="teacherId"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.teacherId)} fullWidth>
                        <InputLabel>Teacher ID (Optional)</InputLabel>
                        <OutlinedInput {...field} label="Teacher ID (Optional)" />
                        {editErrors.teacherId ? <FormHelperText>{editErrors.teacherId.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="firstName"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.firstName)} fullWidth>
                        <InputLabel required>First Name</InputLabel>
                        <OutlinedInput {...field} label="First Name" />
                        {editErrors.firstName ? <FormHelperText>{editErrors.firstName.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="lastName"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.lastName)} fullWidth>
                        <InputLabel required>Last Name</InputLabel>
                        <OutlinedInput {...field} label="Last Name" />
                        {editErrors.lastName ? <FormHelperText>{editErrors.lastName.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="email"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.email)} fullWidth>
                        <InputLabel required>Email</InputLabel>
                        <OutlinedInput {...field} label="Email" type="email" />
                        {editErrors.email ? <FormHelperText>{editErrors.email.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="password"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.password)} fullWidth>
                        <InputLabel required>Password</InputLabel>
                        <OutlinedInput {...field} label="Password" type="password" />
                        {editErrors.password ? <FormHelperText>{editErrors.password.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2">Branch Names</Typography>
                  <Stack spacing={2}>
                    {editBranches.map((branch, index) => (
                      <Stack direction="row" key={index} spacing={2}>
                        <TextField
                          fullWidth
                          value={branch}
                          onChange={(e) => handleEditBranchChange(index, e.target.value)}
                          placeholder={`Branch ${index + 1}`}
                        />
                        {editBranches.length > 1 && (
                          <Button
                            variant="outlined"
                            color="error"
                            onClick={() => handleRemoveEditBranch(index)}
                            sx={{ minWidth: 'unset', width: 40, height: 40 }}
                          >
                            -
                          </Button>
                        )}
                      </Stack>
                    ))}
                    <Button
                      variant="outlined"
                      onClick={handleAddEditBranch}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      + Add Branch
                    </Button>
                  </Stack>
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="education"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.education)} fullWidth>
                        <InputLabel required>Education</InputLabel>
                        <OutlinedInput {...field} label="Education" />
                        {editErrors.education ? <FormHelperText>{editErrors.education.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                {/* <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="marksheet"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.marksheet)} fullWidth>
                        <InputLabel>Marksheet/Certification</InputLabel>
                        <OutlinedInput {...field} label="Marksheet/Certification" />
                        {editErrors.marksheet ? <FormHelperText>{editErrors.marksheet.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid> */}
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="fees"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.fees)} fullWidth>
                        <InputLabel required>Total Fees (₹)</InputLabel>
                        <OutlinedInput
                          {...field}
                          label="Total Fees (₹)"
                          onChange={(e) => {
                            const value = e.target.value === '' ? undefined : Number(e.target.value);
                            field.onChange(value);
                          }}
                          value={field.value ?? ''}
                          type="number"
                        />
                        {editErrors.fees ? <FormHelperText>{editErrors.fees.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="amountPaid"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.amountPaid)} fullWidth>
                        <InputLabel required>Amount Paid (₹)</InputLabel>
                        <OutlinedInput
                          {...field}
                          label="Amount Paid (₹)"
                          onChange={(e) => {
                            const value = e.target.value === '' ? undefined : Number(e.target.value);
                            field.onChange(value);
                          }}
                          value={field.value ?? ''}
                          type="number"
                        />
                        {editErrors.amountPaid ? <FormHelperText>{editErrors.amountPaid.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <FormControl fullWidth>
                    <TextField
                      label="Remaining Amount (₹)"
                      value={editRemainingAmount !== undefined ? editRemainingAmount : ''}
                      InputProps={{
                        readOnly: true,
                      }}
                      variant="outlined"
                    />
                  </FormControl>
                </Grid>
                {/* <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="invoice"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.invoice)} fullWidth>
                        <InputLabel>Invoice</InputLabel>
                        <OutlinedInput {...field} label="Invoice" />
                        {editErrors.invoice ? <FormHelperText>{editErrors.invoice.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid> */}
                <Grid size={{ md: 6, xs: 12 }}>
                  <Controller
                    control={editControl}
                    name="paymentType"
                    render={({ field }) => (
                      <FormControl error={Boolean(editErrors.paymentType)} fullWidth>
                        <InputLabel>Payment Type</InputLabel>
                        <Select {...field} label="Payment Type" value={field.value}>
                          <MenuItem value="cash">Cash</MenuItem>
                          <MenuItem value="card">Card</MenuItem>
                          <MenuItem value="online">Online</MenuItem>
                          <MenuItem value="cheque">Cheque</MenuItem>
                        </Select>
                        {editErrors.paymentType ? <FormHelperText>{editErrors.paymentType.message}</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel shrink>Aadhar Image</InputLabel>
                    <TextField
                      type="file"
                      inputProps={{ accept: 'image/*' }}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEditAadharFile(e.target.files?.[0] || null)
                      }
                    />
                  </FormControl>
                  {editingTeacher?.addharImage && (
                    <Box mt={2} textAlign="center">
                      <Typography variant="subtitle2" gutterBottom>
                        Aadhar Image Preview
                      </Typography>
                      <img
                        src={editingTeacher.addharImage}
                        alt="Aadhar Preview"
                        style={{
                          maxWidth: '200px',
                          maxHeight: '200px',
                          border: '1px solid #ddd',
                          padding: '5px',
                          objectFit: 'contain',
                          cursor: 'pointer',
                        }}
                        onClick={() => handleImagePreview(editingTeacher.addharImage)}
                      />
                      <Box mt={1}>
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={() => handleImagePreview(editingTeacher.addharImage)}
                        >
                          View Full Size
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Grid>
                <Grid size={{ md: 6, xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel shrink>Marksheet Image</InputLabel>
                    <TextField
                      type="file"
                      inputProps={{ accept: 'image/*' }}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEditMarksheetFile(e.target.files?.[0] || null)
                      }
                    />
                  </FormControl>
                  {editingTeacher?.markshitImage && (
                    <Box mt={2} textAlign="center">
                      <Typography variant="subtitle2" gutterBottom>
                        Marksheet Image Preview
                      </Typography>
                      <img
                        src={editingTeacher.markshitImage}
                        alt="Marksheet Preview"
                        style={{
                          maxWidth: '200px',
                          maxHeight: '200px',
                          border: '1px solid #ddd',
                          padding: '5px',
                          objectFit: 'contain',
                          cursor: 'pointer',
                        }}
                        onClick={() => handleImagePreview(editingTeacher.markshitImage)}
                      />
                      <Box mt={1}>
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={() => handleImagePreview(editingTeacher.markshitImage)}
                        >
                          View Full Size
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Grid>
                {/* Profile Picture Field */}
                <Grid size={{ md: 6, xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel shrink>Profile Picture</InputLabel>
                    <TextField
                      type="file"
                      inputProps={{ accept: 'image/*' }}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEditProfilePictureFile(e.target.files?.[0] || null)
                      }
                    />
                  </FormControl>
                  {/* Profile Picture Preview */}
                  {(editProfilePicturePreview || editingTeacher?.profilePicture) && (
                    <Box mt={2} textAlign="center">
                      <Typography variant="subtitle2" gutterBottom>
                        Profile Picture Preview
                      </Typography>
                      <img
                        src={editProfilePicturePreview || editingTeacher?.profilePicture}
                        alt="Profile Preview"
                        style={{
                          width: '100px',
                          height: '100px',
                          borderRadius: '50%',
                          border: '1px solid #ddd',
                          padding: '3px',
                          objectFit: 'cover',
                          cursor: 'pointer',
                        }}
                        onClick={() => handleImagePreview(editProfilePicturePreview || editingTeacher?.profilePicture)}
                      />
                      <Button 
                        size="small" 
                        onClick={() => handleImagePreview(editProfilePicturePreview || editingTeacher?.profilePicture)}
                        sx={{ ml: 1 }}
                      >
                        View Full Size
                      </Button>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setEditDialogOpen(false);
            // Reset image states when closing dialog
            setEditAadharFile(null);
            setEditMarksheetFile(null);
            setEditProfilePictureFile(null);
            setEditProfilePicturePreview(null);
          }}>Cancel</Button>
          <Button onClick={handleEditSubmit(handleEditSubmitForm)} variant="contained" color="primary">
            Update Teacher
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Image Preview Modal */}
      <Dialog 
        open={imagePreviewOpen} 
        onClose={closeImagePreview} 
        maxWidth={false}
        PaperProps={{
          style: {
            backgroundColor: 'transparent',
            boxShadow: 'none',
          },
        }}
      >
        <Box sx={{ position: 'relative', padding: 2 }}>
          {previewImageUrl && (
            <img
              src={previewImageUrl}
              alt="Full size preview"
              style={{
                maxWidth: '90vw',
                maxHeight: '90vh',
                objectFit: 'contain',
              }}
            />
          )}
          <Button
            onClick={closeImagePreview}
            variant="contained"
            color="primary"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
            }}
          >
            Close
          </Button>
        </Box>
      </Dialog>
    </Box>
  );
}