export enum Role {
  ADMIN = 'ADMIN',
  PROFESSIONAL = 'PROFESSIONAL',
  CLIENT = 'CLIENT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  role: Role;
  password?: string; // Simple mock password
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string; // Denormalized for easier display in MVP
  professionalId: string;
  professionalName: string; // Denormalized
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  createdAt: number;
}

export interface AppState {
  currentUser: User | null;
  currentView: 'LOGIN' | 'REGISTER' | 'DASHBOARD';
}