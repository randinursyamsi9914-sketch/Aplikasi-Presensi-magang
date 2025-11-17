
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGeolocation } from '../hooks/useGeolocation';
import { AttendanceRecord, GeolocationPosition } from '../types';
import { clockIn, clockOut, getCurrentAttendanceStatus, getAttendanceRecords } from '../services/mockAttendanceService';
import { LogoutIcon } from '../components/icons';

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { position, error: geoError, loading: geoLoading, getPosition } = useGeolocation();
  const [status, setStatus] = useState<'clocked_in' | 'clocked_out'>('clocked_out');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<AttendanceRecord | undefined>(undefined);

  const fetchAttendanceData = useCallback(() => {
    if (user) {
      const currentStatus = getCurrentAttendanceStatus(user.id);
      setActiveRecord(currentStatus);
      setStatus(currentStatus ? 'clocked_in' : 'clocked_out');
      setRecords(getAttendanceRecords(user.id));
    }
  }, [user]);

  useEffect(() => {
    fetchAttendanceData();
  }, [fetchAttendanceData]);

  const handleAction = () => {
    setError(null);
    getPosition();
  };

  const performClockAction = useCallback(async (pos: GeolocationPosition) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      if (status === 'clocked_out') {
        await clockIn(user, pos);
      } else {
        await clockOut(user, pos);
      }
      fetchAttendanceData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, status, fetchAttendanceData]);

  useEffect(() => {
    if (position) {
      performClockAction(position);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position]);

  const isButtonDisabled = loading || geoLoading;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Siswa</h1>
            <p className="text-sm text-gray-500">Selamat datang, {user?.name}!</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition"
          >
            <LogoutIcon className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </header>
      <main className="py-10">
        <div className="max-w-3xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-xl font-semibold text-gray-800">Status Presensi Anda</h2>
            <p className={`mt-2 text-3xl font-bold ${status === 'clocked_in' ? 'text-green-600' : 'text-red-600'}`}>
              {status === 'clocked_in' ? 'SEDANG MASUK' : 'BELUM MASUK'}
            </p>
            {activeRecord && (
                <p className="text-gray-500 mt-1">
                    Masuk pada: {new Date(activeRecord.clockInTime).toLocaleString('id-ID')}
                </p>
            )}

            <button
              onClick={handleAction}
              disabled={isButtonDisabled}
              className={`mt-6 w-full max-w-xs mx-auto text-white font-bold py-4 px-8 rounded-full transition-transform transform hover:scale-105 shadow-lg
                ${status === 'clocked_in' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}
                ${isButtonDisabled ? 'bg-gray-400 cursor-not-allowed' : ''}`}
            >
              {isButtonDisabled ? 'Memproses...' : (status === 'clocked_in' ? 'Clock Out' : 'Clock In')}
            </button>
            {(error || geoError) && <p className="mt-4 text-sm text-red-600">{error || geoError}</p>}
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Riwayat Presensi</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock In</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock Out</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {records.map(record => (
                    <tr key={record.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(record.clockInTime).toLocaleDateString('id-ID')}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(record.clockInTime).toLocaleTimeString('id-ID')}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.clockOutTime ? new Date(record.clockOutTime).toLocaleTimeString('id-ID') : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
