import React, { useState } from 'react';
import { User, Role } from './types';
import { storage } from './services/storage';
import { Button, Input } from './components/ui/LayoutComponents';
import { AdminDashboard } from './components/AdminDashboard';
import { ProfessionalDashboard } from './components/ProfessionalDashboard';
import { ClientDashboard } from './components/ClientDashboard';
import { Scissors, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register State
  const [regData, setRegData] = useState({ name: '', cpf: '', email: '', phone: '', password: '' });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = storage.getUsers();
    const user = users.find(u => u.email === loginEmail && u.password === loginPass);
    
    if (user) {
      setCurrentUser(user);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. (Try admin@barber.com / admin)');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `user-${Date.now()}`,
      ...regData,
      role: Role.CLIENT // Forced Client Role
    };
    storage.addUser(newUser);
    setCurrentUser(newUser); // Auto login
    setView('LOGIN');
  };

  const logout = () => {
    setCurrentUser(null);
    setLoginEmail('');
    setLoginPass('');
    setView('LOGIN');
  };

  // ----------------------------------------------------------------------
  // RENDER: LOGGED OUT
  // ----------------------------------------------------------------------
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
          <div className="bg-slate-900 p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4">
              <Scissors className="w-8 h-8 text-slate-900" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">BarberSpace</h1>
            <p className="text-slate-400 mt-2 text-sm">Premium Grooming Scheduling</p>
          </div>

          <div className="p-8">
            <div className="flex justify-center mb-6 border-b border-slate-100">
              <button 
                className={`pb-2 px-4 font-medium text-sm transition-colors ${view === 'LOGIN' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                onClick={() => setView('LOGIN')}
              >
                Login
              </button>
              <button 
                className={`pb-2 px-4 font-medium text-sm transition-colors ${view === 'REGISTER' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                onClick={() => setView('REGISTER')}
              >
                Sign Up
              </button>
            </div>

            {view === 'LOGIN' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <Input label="Email Address" type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required placeholder="admin@barber.com" />
                <Input label="Password" type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} required placeholder="admin" />
                {loginError && <p className="text-red-500 text-xs text-center">{loginError}</p>}
                <Button type="submit" className="w-full">Access Account</Button>
                <div className="text-center text-xs text-slate-400 mt-4">
                  Demo: admin@barber.com / admin
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <Input label="Full Name" value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} required />
                <Input label="CPF" value={regData.cpf} onChange={e => setRegData({...regData, cpf: e.target.value})} required placeholder="000.000.000-00" />
                <Input label="Email" type="email" value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} required />
                <Input label="Phone" type="tel" value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} required />
                <Input label="Password" type="password" value={regData.password} onChange={e => setRegData({...regData, password: e.target.value})} required />
                <Button type="submit" variant="secondary" className="w-full mt-2">Create Account</Button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // RENDER: DASHBOARD (Based on Role)
  // ----------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <Scissors className="w-6 h-6 text-indigo-600" />
              <span className="font-bold text-xl text-slate-900">BarberSpace</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-slate-900">{currentUser.name}</p>
                <p className="text-xs text-slate-500">{currentUser.role}</p>
              </div>
              <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Logout">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser.role === Role.ADMIN && <AdminDashboard />}
        {currentUser.role === Role.PROFESSIONAL && <ProfessionalDashboard currentUser={currentUser} />}
        {currentUser.role === Role.CLIENT && <ClientDashboard currentUser={currentUser} />}
      </main>
    </div>
  );
};

export default App;