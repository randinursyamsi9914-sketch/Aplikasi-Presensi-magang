
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // Only for creation, not stored in session
}

export interface GeolocationPosition {
  latitude: number;
  longitude: number;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  clockInTime: string;
  clockOutTime?: string;
  clockInLocation: GeolocationPosition;
  clockOutLocation?: GeolocationPosition;
}

export type NewUser = Omit<User, 'id'>;
