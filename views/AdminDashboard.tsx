
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { AttendanceRecord, User, UserRole } from '../types';
import { getAttendanceRecords } from '../services/mockAttendanceService';
import { generateAttendanceSummary } from '../services/geminiService';
import { exportToExcel } from '../utils/fileExporter';
import { LogoutIcon, DashboardIcon, UsersIcon, ReportIcon, SparklesIcon } from '../components/icons';

type Tab = 'dashboard' | 'users' | 'reports' | 'ai';

const AdminDashboard: React.FC = () => {
    const { user, users: userList, logout, addUser, deleteUser, error: authError } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

    useEffect(() => {
        setAttendanceRecords(getAttendanceRecords());
    }, []);

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <MonitoringDashboard records={attendanceRecords} />;
            case 'users':
                return <UserManagement users={userList} onAddUser={addUser} onDeleteUser={deleteUser} authError={authError} />;
            case 'reports':
                return <Reports records={attendanceRecords} />;
            case 'ai':
                return <AIAssistant records={attendanceRecords} />;
            default:
                return null;
        }
    };

    const TabButton: React.FC<{ tabName: Tab; icon: React.ReactNode; label: string }> = ({ tabName, icon, label }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition ${activeTab === tabName ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
            {icon}
            <span className="font-medium">{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen flex bg-gray-100">
            <aside className="w-64 bg-white shadow-md flex flex-col p-4">
                <div className="text-center mb-8">
                    <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
                    <p className="text-xs text-gray-500">Presensi Magang</p>
                </div>
                <nav className="flex flex-col space-y-2 flex-grow">
                    <TabButton tabName="dashboard" icon={<DashboardIcon className="w-5 h-5"/>} label="Dashboard" />
                    <TabButton tabName="users" icon={<UsersIcon className="w-5 h-5"/>} label="Kelola User" />
                    <TabButton tabName="reports" icon={<ReportIcon className="w-5 h-5"/>} label="Laporan" />
                    <TabButton tabName="ai" icon={<SparklesIcon className="w-5 h-5"/>} label="Asisten AI" />
                </nav>
                 <div className="mt-auto">
                    <div className="text-sm mb-4 p-2 bg-gray-50 rounded-lg">
                        <p className="font-semibold">{user?.name}</p>
                        <p className="text-gray-500">{user?.email}</p>
                    </div>
                    <button onClick={logout} className="w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition">
                        <LogoutIcon className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};


const MonitoringDashboard: React.FC<{ records: AttendanceRecord[] }> = ({ records }) => {
    const today = new Date().toLocaleDateString('id-ID');
    const todaysRecords = useMemo(() => records.filter(r => new Date(r.clockInTime).toLocaleDateString('id-ID') === today), [records, today]);

    const activeSessions = useMemo(() => records.filter(r => !r.clockOutTime), [records]);
    
    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Pemantauan</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 font-medium">Total Presensi Hari Ini</h3>
                    <p className="text-3xl font-bold text-indigo-600 mt-2">{todaysRecords.length}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 font-medium">Siswa Aktif Saat Ini</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">{activeSessions.length}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 font-medium">Total Riwayat Presensi</h3>
                    <p className="text-3xl font-bold text-gray-700 mt-2">{records.length}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Aktivitas Terkini</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        {/* Table content from StudentDashboard */}
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Clock In</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Clock Out</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {records.slice(0, 10).map(record => (
                            <tr key={record.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.userName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(record.clockInTime).toLocaleString('id-ID')}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.clockOutTime ? new Date(record.clockOutTime).toLocaleString('id-ID') : '-'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                {!record.clockOutTime 
                                    ? <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Aktif</span>
                                    : <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Selesai</span>
                                }
                              </td>
                            </tr>
                          ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


const UserManagement: React.FC<{ users: User[], onAddUser: (name: string, email: string, role: UserRole) => Promise<void>, onDeleteUser: (userId: string) => Promise<void>, authError: string | null }> = ({ users, onAddUser, onDeleteUser, authError }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFormError(null);
        try {
            await onAddUser(name, email, role);
            setName('');
            setEmail('');
        } catch(err: any) {
            setFormError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Kelola User</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Tambah User Baru</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nama</label>
                            <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"/>
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"/>
                        </div>
                         <div>
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                            <select id="role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                                <option value={UserRole.STUDENT}>Siswa</option>
                                <option value={UserRole.ADMIN}>Admin</option>
                            </select>
                        </div>
                        {formError && <p className="text-sm text-red-600">{formError}</p>}
                        <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400">
                           {isSubmitting ? 'Menyimpan...' : 'Tambah User'}
                        </button>
                    </form>
                </div>
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Daftar User</h3>
                     {authError && <p className="text-sm text-red-600 mb-4">{authError}</p>}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                           <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.role === UserRole.ADMIN ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>{u.role}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {u.role !== UserRole.ADMIN && (
                                                <button onClick={() => onDeleteUser(u.id)} className="text-red-600 hover:text-red-900">Hapus</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};


const Reports: React.FC<{ records: AttendanceRecord[] }> = ({ records }) => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Laporan Presensi</h2>
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Semua Data Presensi</h3>
                    <button onClick={() => exportToExcel(records, 'Laporan_Presensi_Lengkap')} className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700">
                        Export ke Excel
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                       <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock In</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock Out</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {records.map(record => (
                            <tr key={record.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.userName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(record.clockInTime).toLocaleDateString('id-ID')}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(record.clockInTime).toLocaleTimeString('id-ID')}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.clockOutTime ? new Date(record.clockOutTime).toLocaleTimeString('id-ID') : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


const AIAssistant: React.FC<{ records: AttendanceRecord[] }> = ({ records }) => {
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) return;
        setLoading(true);
        setResponse('');
        const aiResponse = await generateAttendanceSummary(records, prompt);
        setResponse(aiResponse);
        setLoading(false);
    };

    return (
         <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Asisten AI</h2>
            <p className="text-gray-600 mb-6">Ajukan pertanyaan tentang data presensi dalam bahasa natural.</p>
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700">Contoh pertanyaan:</p>
                    <ul className="list-disc list-inside text-sm text-gray-500 mt-1">
                        <li>Siapa saja yang hadir hari ini?</li>
                        <li>Buatkan ringkasan kehadiran untuk Siswa Magang 1.</li>
                        <li>Berapa total jam kerja semua siswa kemarin?</li>
                    </ul>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="flex items-center space-x-2">
                        <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ketik pertanyaan Anda di sini..."
                            className="flex-grow border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                        <button type="submit" disabled={loading} className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                            {loading ? '...' : 'Tanya'}
                        </button>
                    </div>
                </form>
                { (loading || response) && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2">Jawaban AI:</h4>
                        {loading ? (
                             <div className="animate-pulse flex space-x-4">
                                <div className="flex-1 space-y-4 py-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="space-y-2">
                                        <div className="h-4 bg-gray-200 rounded"></div>
                                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-700 whitespace-pre-wrap">{response}</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
