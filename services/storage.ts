import { User, Role, Appointment } from '../types';

const USERS_KEY = 'barberspace_users';
const APPOINTMENTS_KEY = 'barberspace_appointments';

// Initial Seed Data
const seedData = () => {
  const existingUsers = localStorage.getItem(USERS_KEY);
  if (!existingUsers) {
    const users: User[] = [
      {
        id: 'admin-1',
        name: 'System Administrator',
        email: 'admin@barber.com',
        cpf: '000.000.000-00',
        phone: '000000000',
        role: Role.ADMIN,
        password: 'admin'
      },
      {
        id: 'pro-1',
        name: 'Tony "The Blade"',
        email: 'tony@barber.com',
        cpf: '111.111.111-11',
        phone: '999999999',
        role: Role.PROFESSIONAL,
        password: '123'
      },
      {
        id: 'pro-2',
        name: 'Sarah Scissors',
        email: 'sarah@barber.com',
        cpf: '222.222.222-22',
        phone: '888888888',
        role: Role.PROFESSIONAL,
        password: '123'
      },
      {
        id: 'client-1',
        name: 'John Doe',
        email: 'john@gmail.com',
        cpf: '333.333.333-33',
        phone: '777777777',
        role: Role.CLIENT,
        password: '123'
      }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

seedData();

export const storage = {
  getUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  },

  addUser: (user: User): void => {
    const users = storage.getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  updateUser: (updatedUser: User): void => {
    const users = storage.getUsers().map(u => u.id === updatedUser.id ? updatedUser : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getAppointments: (): Appointment[] => {
    return JSON.parse(localStorage.getItem(APPOINTMENTS_KEY) || '[]');
  },

  addAppointment: (appointment: Appointment): void => {
    const apps = storage.getAppointments();
    apps.push(appointment);
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
  },

  // Helper to find available slots (Mock logic: just check if time is taken)
  isSlotAvailable: (professionalId: string, date: string, time: string): boolean => {
    const apps = storage.getAppointments();
    return !apps.some(
      a => 
        a.professionalId === professionalId && 
        a.date === date && 
        a.time === time && 
        a.status !== 'CANCELLED'
    );
  }
};