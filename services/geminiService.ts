
import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY for Gemini is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateAttendanceSummary = async (records: AttendanceRecord[], prompt: string): Promise<string> => {
  if (!API_KEY) {
      return Promise.resolve("Fitur AI tidak tersedia. Kunci API Google AI tidak dikonfigurasi.");
  }

  const model = 'gemini-2.5-flash';
  
  const formattedRecords = records.map(r => ({
      studentName: r.userName,
      date: new Date(r.clockInTime).toLocaleDateString('id-ID'),
      clockIn: new Date(r.clockInTime).toLocaleTimeString('id-ID'),
      clockOut: r.clockOutTime ? new Date(r.clockOutTime).toLocaleTimeString('id-ID') : 'Belum Clock Out',
  }));

  const fullPrompt = `
    Anda adalah asisten AI yang membantu admin mengelola data kehadiran siswa magang.
    Berikut adalah data kehadiran dalam format JSON:
    ${JSON.stringify(formattedRecords, null, 2)}

    Berdasarkan data di atas, jawab pertanyaan berikut dengan ringkas dan jelas dalam Bahasa Indonesia:
    "${prompt}"

    Contoh Jawaban:
    - Jika ditanya "Siapa yang terlambat hari ini?", jawab dengan daftar nama dan jam masuknya.
    - Jika ditanya "Buatkan ringkasan kehadiran Siswa Magang 1 minggu ini", berikan ringkasan harian.
    - Jika ditanya "Berapa total jam kerja Siswa Magang 2 kemarin?", hitung durasinya.
    - Jika pertanyaannya umum, berikan jawaban yang informatif.
    `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Terjadi kesalahan saat berkomunikasi dengan AI. Silakan coba lagi.";
  }
};
