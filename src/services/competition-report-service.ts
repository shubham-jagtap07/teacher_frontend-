import apiClient from './api';

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  // Add other teacher fields as needed
}

export interface Competition {
  id: number;
  competitionName: string;
  heading: string;
  description: string;
  registrationLastDate: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface Student {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  std: string;
  currentLevel: string;
  status: string;
  teacherId: number;
  teacherFirstName: string;
  teacherLastName: string;
  teacherEmail: string;
  competitions: Competition[];
  levelWiseMark: Record<string, number>;
}

export const competitionReportService = {
  // Fetch all teachers
  getAllTeachers: async (): Promise<Teacher[]> => {
    try {
      const response = await apiClient.get<Teacher[]>('/teachers');
      return response.data;
    } catch (error) {
      console.error('Error fetching teachers:', error);
      throw error;
    }
  },

  // Fetch students by teacher ID with competition assignments
  getStudentsByTeacherId: async (teacherId: number): Promise<Student[]> => {
    try {
      const response = await apiClient.get<Student[]>(`/students/teacher/${teacherId}/competition-assign`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching students for teacher ${teacherId}:`, error);
      throw error;
    }
  }
};