import React, { useState, useRef, useEffect } from "react";
import { User as UserType, Employee } from "../types";
import { Mail, Briefcase, Calendar, Building, Camera, Check, Edit2, X, Loader2, ArrowLeft, Shield } from "lucide-react";
import { api } from "../api";

interface ProfilePageProps {
  user: UserType;
  employeeId: string;
  onBack?: () => void; // Optional back button for admins
}

export default function ProfilePage({ user, employeeId, onBack }: ProfilePageProps) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  
  // Editable fields for owner
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPic, setEditPic] = useState("");
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getEmployeeById(employeeId);
      setEmployee(data);
      setEditName(data.name);
      setEditEmail(data.email);
      setEditPic(data.profile_picture || "");
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [employeeId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 4 * 1024 * 1024) {
        setError("Image size must be less than 4MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setEditPic(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!editName || !editEmail) {
      setError("Name and Email are required.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateEmployee(employeeId, {
        name: editName,
        email: editEmail,
        profile_picture: editPic,
      });
      setEmployee(updated);
      setEditing(false);
    } catch (err: any) {
      setError(err.message || "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin h-8 w-8 text-[#2563eb]" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700 rounded-r-lg">
          <p className="font-bold">Error loading profile</p>
          <p>{error || "Employee record not found."}</p>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="mt-4 flex items-center text-sm font-semibold text-gray-700 hover:text-[#2563eb] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
          </button>
        )}
      </div>
    );
  }

  const isOwner = user.role === "employee" && user.employeeId === employeeId;
  const isAdmin = user.role === "admin";

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8 font-sans animate-slide-up">
      {/* Back button for admins */}
      {onBack && (
        <button
          onClick={onBack}
          className="mb-6 flex items-center text-sm font-semibold text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Dashboard
        </button>
      )}

      <div className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xs overflow-hidden">
        {/* Banner area */}
        <div className="h-36 bg-gradient-to-r from-[#1e293b] to-[#0f172a] relative" />

        {/* Profile Header Block */}
        <div className="px-6 pb-6 relative flex flex-col sm:flex-row sm:items-end sm:space-x-5 -mt-16">
          <div className="relative group mx-auto sm:mx-0">
            {editing ? (
              <div className="relative h-28 w-28 rounded-full border-4 border-white overflow-hidden shadow-md bg-gray-50">
                <img
                  src={editPic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                  alt={editName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={triggerUpload}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center text-white cursor-pointer opacity-90 transition-opacity"
                >
                  <Camera className="h-5 w-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
            ) : (
              <div className="h-28 w-28 rounded-full border-4 border-white overflow-hidden shadow-md bg-gray-50">
                {employee.profile_picture ? (
                  <img
                    src={employee.profile_picture}
                    alt={employee.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-gray-100 text-gray-600 text-3xl font-bold font-display">
                    {employee.name.charAt(0)}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 sm:mt-0 text-center sm:text-left flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#0f172a]">
                  {editing ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="border-b border-[#e2e8f0] focus:border-[#2563eb] outline-none pb-1 text-2xl font-bold font-display text-[#0f172a] w-full sm:w-64"
                    />
                  ) : (
                    employee.name
                  )}
                </h2>
                <p className="text-sm font-semibold text-[#64748b] flex items-center justify-center sm:justify-start mt-1">
                  <Briefcase className="h-4 w-4 mr-1 text-[#64748b] shrink-0" />
                  {employee.role}
                </p>
              </div>

              {/* Edit Actions for owner */}
              {isOwner && (
                <div className="mt-4 sm:mt-0 flex justify-center">
                  {editing ? (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="inline-flex items-center px-4 py-2 bg-[#2563eb] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition-all"
                      >
                        {saving ? (
                          <Loader2 className="animate-spin h-3.5 w-3.5 mr-1" />
                        ) : (
                          <Check className="h-3.5 w-3.5 mr-1" />
                        )}
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditing(false);
                          setEditName(employee.name);
                          setEditEmail(employee.email);
                          setEditPic(employee.profile_picture || "");
                        }}
                        className="inline-flex items-center px-4 py-2 border border-[#e2e8f0] hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-all bg-white"
                      >
                        <X className="h-3.5 w-3.5 mr-1" />
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center px-4 py-2 border border-[#e2e8f0] bg-white hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                    >
                      <Edit2 className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                      Edit Profile
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Grid */}
        <div className="border-t border-[#e2e8f0] px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Professional Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-[#64748b] uppercase">
              Corporate Details
            </h3>
            <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl p-4 space-y-4">
              <div className="flex items-start">
                <Building className="h-5 w-5 text-[#64748b] shrink-0 mt-0.5 mr-3" />
                <div>
                  <p className="text-xs text-gray-400">Department</p>
                  <p className="text-sm font-semibold text-gray-800">{employee.department}</p>
                </div>
              </div>

              <div className="flex items-start">
                <Calendar className="h-5 w-5 text-[#64748b] shrink-0 mt-0.5 mr-3" />
                <div>
                  <p className="text-xs text-gray-400">Joining Date</p>
                  <p className="text-sm font-semibold text-gray-800">
                    {new Date(employee.joining_date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <Shield className="h-5 w-5 text-[#64748b] shrink-0 mt-0.5 mr-3" />
                <div>
                  <p className="text-xs text-gray-400">Employee ID</p>
                  <p className="text-sm font-mono font-semibold text-gray-800">{employee.id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Personal Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-[#64748b] uppercase">
              Contact Information
            </h3>
            <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl p-4 space-y-4">
              <div className="flex items-start">
                <Mail className="h-5 w-5 text-[#64748b] shrink-0 mt-0.5 mr-3" />
                <div className="flex-1">
                  <p className="text-xs text-gray-400">Email Address</p>
                  {editing ? (
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="border-b border-[#e2e8f0] focus:border-[#2563eb] outline-none text-sm text-gray-800 w-full mt-1"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-800 break-all">{employee.email}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start">
                <Shield className="h-5 w-5 text-[#64748b] shrink-0 mt-0.5 mr-3" />
                <div>
                  <p className="text-xs text-gray-400">Security Clearance</p>
                  <p className="text-sm font-semibold text-[#2563eb] capitalize">
                    {isOwner ? "Personal Access Only" : "Standard Corporate"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Informational footer box */}
        {isOwner && (
          <div className="bg-blue-50/50 border-t border-blue-50 p-4 flex items-start space-x-2 text-xs text-blue-800">
            <Shield className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Note: Fields such as <strong>Department</strong>, <strong>Role</strong>, and <strong>Joining Date</strong> are locked for security clearance. If you need to make changes to your official position, please contact human resources.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
