import React, { useState, useEffect } from 'react';
import { User, Role, Appointment } from '../types';
import { storage } from '../services/storage';
import { Card, Button, Input, Select, StatCard } from './ui/LayoutComponents';
import { Users, Scissors, Calendar, Search, Filter } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  // Create Professional Form State
  const [newPro, setNewPro] = useState({ name: '', email: '', cpf: '', phone: '' });
  const [showAddPro, setShowAddPro] = useState(false);

  // Report Filter State
  const [reportFilter, setReportFilter] = useState({
    professionalId: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setUsers(storage.getUsers());
    setAppointments(storage.getAppointments());
  };

  const professionals = users.filter(u => u.role === Role.PROFESSIONAL);

  const handleCreateProfessional = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `pro-${Date.now()}`,
      ...newPro,
      role: Role.PROFESSIONAL,
      password: '123' // Default password for MVP
    };
    storage.addUser(newUser);
    setNewPro({ name: '', email: '', cpf: '', phone: '' });
    setShowAddPro(false);
    refreshData();
  };

  const getFilteredAppointments = () => {
    return appointments.filter(app => {
      let match = true;
      if (reportFilter.professionalId && app.professionalId !== reportFilter.professionalId) match = false;
      if (reportFilter.startDate && app.date < reportFilter.startDate) match = false;
      if (reportFilter.endDate && app.date > reportFilter.endDate) match = false;
      return match;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const filteredApps = getFilteredAppointments();

  return (
    <div className="space-y-8">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Professionals" value={professionals.length} icon={Scissors} color="bg-indigo-500" />
        <StatCard title="Total Clients" value={users.filter(u => u.role === Role.CLIENT).length} icon={Users} color="bg-emerald-500" />
        <StatCard title="Total Appointments" value={appointments.length} icon={Calendar} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Manage Professionals */}
        <Card title="Manage Professionals">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-slate-500">List of registered hairdressers</p>
            <Button onClick={() => setShowAddPro(!showAddPro)} variant="outline" className="text-sm">
              {showAddPro ? 'Cancel' : '+ Add New'}
            </Button>
          </div>

          {showAddPro && (
            <form onSubmit={handleCreateProfessional} className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-200">
              <Input label="Name" value={newPro.name} onChange={e => setNewPro({...newPro, name: e.target.value})} required />
              <Input label="Email" type="email" value={newPro.email} onChange={e => setNewPro({...newPro, email: e.target.value})} required />
              <Input label="CPF" value={newPro.cpf} onChange={e => setNewPro({...newPro, cpf: e.target.value})} required />
              <Input label="Phone" value={newPro.phone} onChange={e => setNewPro({...newPro, phone: e.target.value})} required />
              <Button type="submit" className="w-full">Create Professional</Button>
            </form>
          )}

          <div className="space-y-3">
            {professionals.map(pro => (
              <div key={pro.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                    {pro.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{pro.name}</p>
                    <p className="text-xs text-slate-500">{pro.email}</p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full font-medium">Active</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Reports Section */}
        <Card title="Service Reports">
          <div className="space-y-4 mb-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filter Records
              </h4>
              <div className="space-y-3">
                <Select 
                  label="Select Professional" 
                  value={reportFilter.professionalId}
                  onChange={(e) => setReportFilter({...reportFilter, professionalId: e.target.value})}
                >
                  <option value="">All Professionals</option>
                  {professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
                <div className="grid grid-cols-2 gap-3">
                  <Input 
                    label="Start Date" 
                    type="date" 
                    value={reportFilter.startDate}
                    onChange={(e) => setReportFilter({...reportFilter, startDate: e.target.value})}
                  />
                  <Input 
                    label="End Date" 
                    type="date" 
                    value={reportFilter.endDate}
                    onChange={(e) => setReportFilter({...reportFilter, endDate: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {filteredApps.length === 0 ? (
                <div className="text-center py-8 text-slate-400">No appointments found for criteria.</div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Professional</th>
                      <th className="px-3 py-2">Client</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApps.map(app => (
                      <tr key={app.id}>
                        <td className="px-3 py-2 text-slate-600">
                          {new Date(app.date).toLocaleDateString()} <span className="text-xs text-slate-400 block">{app.time}</span>
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-800">{app.professionalName}</td>
                        <td className="px-3 py-2 text-slate-600">{app.clientName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};