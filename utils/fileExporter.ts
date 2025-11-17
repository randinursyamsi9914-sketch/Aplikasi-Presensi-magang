
import { AttendanceRecord } from '../types';

declare const XLSX: any;

export const exportToExcel = (records: AttendanceRecord[], fileName: string) => {
  const dataToExport = records.map(record => ({
    'Nama Siswa': record.userName,
    'Tanggal': new Date(record.clockInTime).toLocaleDateString('id-ID'),
    'Waktu Clock In': new Date(record.clockInTime).toLocaleTimeString('id-ID'),
    'Lokasi Clock In': `${record.clockInLocation.latitude}, ${record.clockInLocation.longitude}`,
    'Waktu Clock Out': record.clockOutTime ? new Date(record.clockOutTime).toLocaleTimeString('id-ID') : '-',
    'Lokasi Clock Out': record.clockOutLocation ? `${record.clockOutLocation.latitude}, ${record.clockOutLocation.longitude}` : '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Presensi');

  // Auto-size columns
  const cols = Object.keys(dataToExport[0] || {});
  const colWidths = cols.map(col => ({
    wch: Math.max(
      col.length,
      ...dataToExport.map(row => (row as any)[col] ? (row as any)[col].toString().length : 0)
    ) + 2
  }));
  worksheet['!cols'] = colWidths;
  
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};
