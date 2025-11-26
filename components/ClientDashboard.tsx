import React, { useState, useEffect } from 'react';
import { User, Appointment, Role } from '../types';
import { storage } from '../services/storage';
import { Card, Button, Input, Select } from './ui/LayoutComponents';
import { Calendar, Scissors, Clock, CheckCircle } from 'lucide-react';

interface Props {
  currentUser: User;
}

export const ClientDashboard: React.FC<Props> = ({ currentUser }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [professionals, setProfessionals] = useState<User[]>([]);
  
  const [booking, setBooking] = useState({
    professionalId: '',
    date: '',
    time: ''
  });
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    refreshData();
  }, [currentUser.id]);

  const refreshData = () => {
    const allApps = storage.getAppointments();
    setAppointments(allApps.filter(a => a.clientId === currentUser.id));
    setProfessionals(storage.getUsers().filter(u => u.role === Role.PROFESSIONAL));
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validate availability
    if (!storage.isSlotAvailable(booking.professionalId, booking.date, booking.time)) {
      setMessage({ type: 'error', text: 'Sorry, this professional is busy at that time.' });
      return;
    }

    const pro = professionals.find(p => p.id === booking.professionalId);
    if (!pro) return;

    const newApp: Appointment = {
      id: `app-${Date.now()}`,
      clientId: currentUser.id,
      clientName: currentUser.name,
      professionalId: pro.id,
      professionalName: pro.name,
      date: booking.date,
      time: booking.time,
      status: 'SCHEDULED',
      createdAt: Date.now()
    };

    storage.addAppointment(newApp);
    setBooking({ professionalId: '', date: '', time: '' });
    setMessage({ type: 'success', text: 'Appointment booked successfully!' });
    refreshData();
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Booking Form */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Book an Appointment</h2>
          <p className="text-slate-500">Choose your preferred stylist and time.</p>
        </div>

        <Card className="border-t-4 border-t-indigo-600">
          <form onSubmit={handleBooking} className="space-y-5">
            <Select 
              label="Select Professional"
              value={booking.professionalId}
              onChange={e => setBooking({...booking, professionalId: e.target.value})}
              required
            >
              <option value="">Choose a stylist...</option>
              {professionals.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>

            <div className="grid grid-cols-2 gap-4">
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
                min="09:00" max="18:00" step="1800" // 30 min steps
                value={booking.time}
                onChange={e => setBooking({...booking, time: e.target.value})}
                required
              />
            </div>

            {message && (
              <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {message.type === 'success' && <CheckCircle className="w-5 h-5" />}
                {message.text}
              </div>
            )}

            <Button type="submit" variant="primary" className="w-full py-3 text-lg shadow-lg shadow-indigo-200">
              Confirm Booking
            </Button>
          </form>
        </Card>
      </div>

      {/* Appointment History */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">My Appointments</h2>
          <p className="text-slate-500">Your upcoming and past visits.</p>
        </div>

        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-slate-50 rounded-xl p-8 text-center border border-slate-200">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500">You haven't booked any appointments yet.</p>
            </div>
          ) : (
            appointments
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(app => (
                <div key={app.id} className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-full ${new Date(app.date) >= new Date(today) ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                      <Scissors className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800">{app.professionalName}</h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(app.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {app.time}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${new Date(app.date) >= new Date(today) ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        {new Date(app.date) >= new Date(today) ? 'UPCOMING' : 'COMPLETED'}
                     </span>
                  </div>
                </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};