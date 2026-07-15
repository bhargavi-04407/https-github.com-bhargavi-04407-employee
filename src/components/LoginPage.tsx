import React, { useState } from "react";
import { LogIn, Shield, User, Loader2, Info, ChevronDown, ChevronUp, Key } from "lucide-react";
import { api } from "../api";
import { User as UserType } from "../types";

interface LoginPageProps {
  onLoginSuccess: (user: UserType) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmployeeList, setShowEmployeeList] = useState(false);

  const handleSelectEmployee = (empEmail: string) => {
    setEmail(empEmail);
    setPassword("employee123");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await api.login(email, password);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: "admin" | "employee") => {
    setLoading(true);
    setError(null);

    const credentials = {
      admin: { email: "admin@company.com", pass: "admin123" },
      employee: { email: "john.doe@example.com", pass: "employee123" },
    };

    const target = credentials[role];
    setEmail(target.email);
    setPassword(target.pass);

    try {
      const data = await api.login(target.email, target.pass);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-[#f1f5f9] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Decorative elements & Logo */}
        <div className="flex justify-center">
          <div className="bg-[#1e293b] text-white p-3 rounded-2xl shadow-sm flex items-center justify-center space-x-2">
            <Shield className="h-6 w-6 text-[#2563eb]" />
            <span className="font-display font-semibold tracking-wide text-lg pr-1 text-white">HRCore</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold font-display tracking-tight text-[#0f172a]">
          Employee Portal
        </h2>
        <p className="mt-2 text-center text-sm text-[#64748b]">
          Sign in to manage records or view your profile
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-slide-up">
        <div className="bg-white py-8 px-4 shadow-xs border border-[#e2e8f0] rounded-2xl sm:px-10">
          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700 rounded-r-lg flex items-start space-x-2">
              <span className="font-bold">Error:</span>
              <p>{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-[#e2e8f0] px-4 py-3 text-[#0f172a] placeholder-gray-400 focus:border-[#2563eb] focus:ring-[#2563eb] text-sm transition-colors duration-150 outline-none"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-[#e2e8f0] px-4 py-3 text-[#0f172a] placeholder-gray-400 focus:border-[#2563eb] focus:ring-[#2563eb] text-sm transition-colors duration-150 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-xs text-sm font-semibold text-white bg-[#2563eb] hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                ) : (
                  <LogIn className="h-5 w-5 mr-2" />
                )}
                Sign In
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#e2e8f0]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-[#64748b] font-medium">Demo Access</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin("admin")}
                disabled={loading}
                className="inline-flex justify-center items-center py-2 px-4 border border-[#e2e8f0] rounded-xl bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Shield className="h-4 w-4 mr-2 text-[#2563eb]" />
                As Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("employee")}
                disabled={loading}
                className="inline-flex justify-center items-center py-2 px-4 border border-[#e2e8f0] rounded-xl bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <User className="h-4 w-4 mr-2 text-emerald-600" />
                As Employee
              </button>
            </div>
            
            <div className="mt-4 bg-gray-50 border border-[#e2e8f0] p-3 rounded-xl flex items-start space-x-2 text-xs text-[#64748b] leading-normal">
              <Info className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-600">Default Logins:</p>
                <p>Admin: <span className="font-mono text-gray-700">admin@company.com</span> / <span className="font-mono text-gray-700">admin123</span></p>
                <p>Employees: Any employee email (e.g. <span className="font-mono text-gray-700">john.doe@example.com</span>) / <span className="font-mono text-gray-700 font-bold text-emerald-600">employee123</span></p>
              </div>
            </div>

            {/* Clickable list of employees with their passwords */}
            <div className="mt-4 border border-[#e2e8f0] rounded-xl overflow-hidden bg-[#f8fafc]">
              <button
                type="button"
                onClick={() => setShowEmployeeList(!showEmployeeList)}
                className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors text-xs font-semibold text-gray-700 cursor-pointer"
              >
                <div className="flex items-center space-x-1.5">
                  <Key className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>Demo Employee Accounts & Passwords</span>
                </div>
                {showEmployeeList ? (
                  <ChevronUp className="h-3.5 w-3.5 text-gray-500" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                )}
              </button>

              {showEmployeeList && (
                <div className="p-3 space-y-2 max-h-48 overflow-y-auto border-t border-[#e2e8f0] divide-y divide-[#e2e8f0]/60 text-xs bg-white">
                  {[
                    { name: "John Doe", email: "john.doe@example.com", dept: "IT" },
                    { name: "Jane Smith", email: "jane.smith@example.com", dept: "HR" },
                    { name: "Alex Rivera", email: "alex.rivera@example.com", dept: "Product" },
                    { name: "bhargu", email: "michael.chen@example.com", dept: "IT" },
                    { name: "Sarah Johnson", email: "sarah.johnson@example.com", dept: "Marketing" },
                    { name: "David Kim", email: "david.kim@example.com", dept: "Sales" },
                    { name: "veena", email: "gurupadappa4@gmail.com", dept: "IT" }
                  ].map((emp) => (
                    <div
                      key={emp.email}
                      onClick={() => handleSelectEmployee(emp.email)}
                      className="pt-2 first:pt-0 flex items-center justify-between cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors group"
                    >
                      <div>
                        <p className="font-semibold text-[#0f172a] group-hover:text-[#2563eb] transition-colors">
                          {emp.name} <span className="text-[10px] font-normal text-gray-400">({emp.dept})</span>
                        </p>
                        <p className="font-mono text-[10px] text-gray-500">{emp.email}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-blue-50 text-[10px] font-mono text-[#2563eb] font-semibold">
                          employee123
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
