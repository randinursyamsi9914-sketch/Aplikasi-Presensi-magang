
import { AttendanceRecord, GeolocationPosition, User } from '../types';

const ATTENDANCE_KEY = 'attendance_records';

export const getAttendanceRecords = (userId?: string): AttendanceRecord[] => {
  const records: AttendanceRecord[] = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
  if (userId) {
    return records.filter(r => r.userId === userId).sort((a, b) => new Date(b.clockInTime).getTime() - new Date(a.clockInTime).getTime());
  }
  return records.sort((a, b) => new Date(b.clockInTime).getTime() - new Date(a.clockInTime).getTime());
};

export const clockIn = (user: User, position: GeolocationPosition): Promise<AttendanceRecord> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const records = getAttendanceRecords();
      const hasActiveClockIn = records.some(r => r.userId === user.id && !r.clockOutTime);

      if (hasActiveClockIn) {
        return reject(new Error('Anda sudah melakukan clock in.'));
      }

      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        clockInTime: new Date().toISOString(),
        clockInLocation: position,
      };

      records.unshift(newRecord);
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
      resolve(newRecord);
    }, 500);
  });
};

export const clockOut = (user: User, position: GeolocationPosition): Promise<AttendanceRecord> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const records = getAttendanceRecords();
      const activeRecord = records.find(r => r.userId === user.id && !r.clockOutTime);

      if (!activeRecord) {
        return reject(new Error('Tidak ada sesi aktif untuk clock out.'));
      }

      activeRecord.clockOutTime = new Date().toISOString();
      activeRecord.clockOutLocation = position;

      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
      resolve(activeRecord);
    }, 500);
  });
};

export const getCurrentAttendanceStatus = (userId: string): AttendanceRecord | undefined => {
    const records = getAttendanceRecords(userId);
    return records.find(r => !r.clockOutTime);
}
