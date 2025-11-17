
import { User, UserRole, NewUser } from '../types';

const USERS_KEY = 'attendance_users';
const LOGGED_IN_USER_KEY = 'user';

export const getInitialUsers = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    const initialUsers: User[] = [
      { id: '1', name: 'Admin', email: 'admin@email.com', password: 'adminpassword', role: UserRole.ADMIN },
      { id: '2', name: 'Siswa Magang 1', email: 'siswa1@email.com', password: 'siswapassword', role: UserRole.STUDENT },
      { id: '3', name: 'Siswa Magang 2', email: 'siswa2@email.com', password: 'siswapassword', role: UserRole.STUDENT },
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
  }
};

export const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users).map(({ password, ...user }: User) => user) : [];
};

export const login = (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const user = users.find(u => u.email === email && u.password === password);

      if (user) {
        const { password, ...userToStore } = user;
        resolve(userToStore);
      } else {
        reject(new Error('Email atau password salah.'));
      }
    }, 500);
  });
};

export const logout = () => {
  localStorage.removeItem(LOGGED_IN_USER_KEY);
};

export const addUser = (name: string, email: string, role: UserRole): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
            if(users.some(u => u.email === email)) {
                return reject(new Error('Email sudah terdaftar.'));
            }
            const newUser: User = {
                id: Date.now().toString(),
                name,
                email,
                role,
                password: 'siswapassword' // default password for simplicity
            };
            users.push(newUser);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            const { password, ...userToReturn } = newUser;
            resolve(userToReturn);
        }, 300);
    });
}

export const deleteUser = (userId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            let users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
            const userToDelete = users.find(u => u.id === userId);
            if (userToDelete?.role === UserRole.ADMIN) {
                return reject(new Error('Tidak dapat menghapus akun admin.'));
            }
            users = users.filter(u => u.id !== userId);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            resolve();
        }, 300);
    });
}
