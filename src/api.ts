import { Employee, User } from "./types";

const TOKEN_KEY = "ems_auth_token";
const USER_KEY = "ems_auth_user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Global fetch wrapper with automatic bearer token
async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = "An error occurred";
    try {
      const errBody = await response.json();
      errorMessage = errBody.error || errorMessage;
    } catch {
      // JSON parsing failed, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  // Handle case where response might be empty (e.g. DELETE)
  if (response.status === 204) {
    return {} as T;
  }

  try {
    return await response.json() as T;
  } catch {
    return {} as any as T;
  }
}

export const api = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await apiRequest<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setSession(res.token, res.user);
    return res;
  },

  logout() {
    clearSession();
  },

  async getEmployees(): Promise<Employee[]> {
    return apiRequest<Employee[]>("/api/employees");
  },

  async getEmployeeById(id: string): Promise<Employee> {
    return apiRequest<Employee>(`/api/employees/${id}`);
  },

  async createEmployee(employee: Omit<Employee, "id">): Promise<Employee> {
    return apiRequest<Employee>("/api/employees", {
      method: "POST",
      body: JSON.stringify(employee),
    });
  },

  async updateEmployee(id: string, employee: Partial<Employee>): Promise<Employee> {
    return apiRequest<Employee>(`/api/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(employee),
    });
  },

  async deleteEmployee(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/api/employees/${id}`, {
      method: "DELETE",
    });
  }
};
