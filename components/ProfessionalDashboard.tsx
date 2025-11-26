import React, { useState, useEffect } from 'react';
import { User, Appointment, Role } from '../types';
import { storage } from '../services/storage';
import { Card, Button, Input, Select } from './ui/LayoutComponents';
import { Calendar, UserPlus, Clock } from 'lucide-react';

interface Props {
  currentUser: User;
}

export const ProfessionalDashboard: React.FC<Props> = ({ currentUser }) => {
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [booking, setBooking] = useState({
    clientId: '',
    date: '',
    time: ''
  });
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    refreshData();
  }, [currentUser.id]);

  const refreshData = () => {
    const allApps = storage.getAppointments();
    setMyAppointments(
      allApps
        .filter(a => a.professionalId === currentUser.id)
        .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
    );
    setClients(storage.getUsers().filter(u => u.role === Role.CLIENT));
  };

  const handleBookForClient = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validate availability
    if (!storage.isSlotAvailable(currentUser.id, booking.date, booking.time)) {
      setMessage({ type: 'error', text: 'This time slot is already booked.' });
      return;
    }

    const client = clients.find(c => c.id === booking.clientId);
    if (!client) return;

    const newApp: Appointment = {
      id: `app-${Date.now()}`,
      clientId: client.id,
      clientName: client.name,
      professionalId: currentUser.id,
      professionalName: currentUser.name,
      date: booking.date,
      time: booking.time,
      status: 'SCHEDULED',
      createdAt: Date.now()
    };

    storage.addAppointment(newApp);
    setBooking({ clientId: '', date: '', time: '' });
    setMessage({ type: 'success', text: 'Appointment booked successfully!' });
    refreshData();
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Schedule View - Takes up 2/3 */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">My Schedule</h2>
            <div className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200">
                Today: {today}
            </div>
        </div>

        <div className="grid gap-4">
            {myAppointments.length === 0 ? (
                <div className="bg-white p-8 rounded-xl text-center border border-dashed border-slate-300">
                    <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No appointments scheduled.</p>
                </div>
            ) : (
                myAppointments.map(app => (
                    <div key={app.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between hover:border-indigo-200 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-lg font-bold text-lg min-w-[80px] text-center">
                                {app.time}
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 text-lg">{app.clientName}</h3>
                                <p className="text-slate-500 text-sm flex items-center gap-1">
                                    <Calendar className="w-3 h-3" /> {new Date(app.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric'})}
                                </p>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${app.date === today ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                            {app.date === today ? 'TODAY' : 'UPCOMING'}
                        </span>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Booking Side Panel */}
      <div className="lg:col-span-1">
        <Card title="Book Client" className="sticky top-6">
            <form onSubmit={handleBookForClient} className="space-y-4">
                <Select 
                    label="Select Client" 
                    value={booking.clientId} 
                    onChange={e => setBooking({...booking, clientId: e.target.value})}
                    required
                >
                    <option value="">Choose a client...</option>
                    {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.cpf})</option>
                    ))}
                </Select>

                <Input 
                    label="Date" 
                    type="date" 
                    min={today}
                    value={booking.date}
                    onChange={e => setBooking({...booking, date: e.target.value})}
                    required
                />
                
                <Input 
                    label="Time" 
                    type="time" 
                    min="09:00" max="18:00"
                    value={booking.time}
                    onChange={e => setBooking({...booking, time: e.target.value})}
                    required
                />

                {message && (
                    <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <Button type="submit" variant="secondary" className="w-full flex justify-center items-center gap-2">
                    <UserPlus className="w-4 h-4" /> Book Appointment
                </Button>
            </form>
        </Card>
      </div>
    </div>
  );
};