export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  joining_date: string;
  profile_picture: string;
}

export interface User {
  email: string;
  name: string;
  role: "admin" | "employee";
  employeeId?: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
}
