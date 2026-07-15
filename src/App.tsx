import { useState, useEffect } from "react";
import { User as UserType, Employee } from "./types";
import { getUser, clearSession, api } from "./api";
import LoginPage from "./components/LoginPage";
import EmployeeList from "./components/EmployeeList";
import EmployeeForm from "./components/EmployeeForm";
import ProfilePage from "./components/ProfilePage";
import { Shield, LogOut, Loader2, Building, User, Calendar, Briefcase, Plus, TrendingUp, Users } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation
  const [activeTab, setActiveTab] = useState<"dashboard" | "profile">("dashboard");
  const [viewingEmployeeId, setViewingEmployeeId] = useState<string | null>(null);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Load user session on boot
  useEffect(() => {
    const sessionUser = getUser();
    if (sessionUser) {
      setUser(sessionUser);
    }
    setLoading(false);
  }, []);

  // Fetch employees if user is Admin
  const fetchEmployees = async () => {
    if (!user || user.role !== "admin") return;
    try {
      const list = await api.getEmployees();
      setEmployees(list);
    } catch (error) {
      console.error("Error loading employees list:", error);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchEmployees();
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: UserType) => {
    setUser(loggedInUser);
    setActiveTab("dashboard");
    setViewingEmployeeId(null);
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setEmployees([]);
    setViewingEmployeeId(null);
  };

  // Add / Edit Employee
  const handleSaveEmployee = async (employeeData: Omit<Employee, "id"> & { id?: string }) => {
    if (employeeData.id) {
      // Update
      const updated = await api.updateEmployee(employeeData.id, employeeData);
      setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    } else {
      // Create
      const created = await api.createEmployee(employeeData);
      setEmployees((prev) => [...prev, created]);
    }
    setShowForm(false);
    setEditingEmployee(null);
  };

  // Delete Employee
  const handleDeleteEmployee = async (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this employee record? This action cannot be undone.")) {
      try {
        await api.deleteEmployee(id);
        setEmployees((prev) => prev.filter((e) => e.id !== id));
        if (viewingEmployeeId === id) {
          setViewingEmployeeId(null);
        }
      } catch (err: any) {
        alert(err.message || "Failed to delete employee record.");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f1f5f9]">
        <Loader2 className="animate-spin h-10 w-10 text-[#2563eb]" />
        <p className="text-sm font-semibold text-[#64748b] mt-4">Restoring session...</p>
      </div>
    );
  }

  // Not logged in -> Show Login Page
  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // Logged in as Employee -> Show their Profile view only (no navigation)
  if (user.role === "employee" && user.employeeId) {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col font-sans">
        {/* Navigation bar */}
        <header className="bg-white border-b border-[#e2e8f0] px-4 py-3 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="bg-[#1e293b] text-white p-2 rounded-xl">
                <User className="h-4.5 w-4.5 text-[#2563eb]" />
              </div>
              <span className="font-display font-semibold text-[#0f172a] tracking-tight">Employee Portal</span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#0f172a]">{user.name}</p>
                <p className="text-[10px] text-[#64748b] font-medium">Employee</p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center space-x-1 px-3 py-1.5 border border-[#e2e8f0] text-xs font-semibold text-[#64748b] hover:text-[#0f172a] hover:bg-gray-50 rounded-xl cursor-pointer transition-colors bg-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Profile Content */}
        <main className="flex-1 py-8">
          <ProfilePage user={user} employeeId={user.employeeId} />
        </main>
      </div>
    );
  }

  // Logged in as Admin -> Show full Dashboard / List & controls
  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-[#e2e8f0] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="bg-[#1e293b] text-white p-2 rounded-xl">
              <Shield className="h-5 w-5 text-[#2563eb]" />
            </div>
            <span className="font-display font-bold text-[#0f172a] tracking-tight text-lg">
              HRCore EMS
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#e0f2fe] text-[#075985]">
              Admin
            </span>
          </div>

          {/* Navigation Tab controls */}
          <nav className="hidden md:flex space-x-1">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setViewingEmployeeId(null);
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-xl cursor-pointer transition-colors ${
                activeTab === "dashboard" && !viewingEmployeeId
                  ? "bg-[#f1f5f9] text-[#2563eb]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              Overview Dashboard
            </button>
          </nav>

          {/* User Details & Sign Out */}
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-[#0f172a]">{user.name}</p>
              <p className="text-[10px] text-[#64748b] font-mono">System Administrator</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center space-x-1 px-3 py-1.5 border border-[#e2e8f0] text-xs font-semibold text-[#64748b] hover:text-[#0f172a] hover:bg-gray-50 rounded-xl cursor-pointer transition-colors bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {viewingEmployeeId ? (
          <ProfilePage
            user={user}
            employeeId={viewingEmployeeId}
            onBack={() => setViewingEmployeeId(null)}
          />
        ) : (
          <EmployeeList
            employees={employees}
            onAddClick={() => {
              setEditingEmployee(null);
              setShowForm(true);
            }}
            onEditClick={(emp) => {
              setEditingEmployee(emp);
              setShowForm(true);
            }}
            onDeleteClick={handleDeleteEmployee}
            onViewClick={(id) => setViewingEmployeeId(id)}
          />
        )}
      </main>

      {/* Modal Employee Form */}
      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onClose={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
          onSave={handleSaveEmployee}
        />
      )}
    </div>
  );
}
