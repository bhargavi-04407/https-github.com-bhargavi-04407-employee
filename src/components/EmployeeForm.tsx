import React, { useState, useRef, useEffect } from "react";
import { X, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { Employee } from "../types";

interface EmployeeFormProps {
  employee?: Employee | null; // If provided, we are editing. Otherwise, we are adding.
  onClose: () => void;
  onSave: (employeeData: Omit<Employee, "id"> & { id?: string }) => Promise<void>;
}

const DEPARTMENTS = ["IT", "Human Resources", "Product", "Marketing", "Sales", "Finance"];
const ROLES = [
  "Software Engineer",
  "Senior Developer",
  "Tech Lead",
  "HR Specialist",
  "HR Manager",
  "Senior Designer",
  "Product Manager",
  "Marketing Manager",
  "Sales Executive",
  "Sales Director",
  "Financial Analyst"
];

export default function EmployeeForm({ employee, onClose, onSave }: EmployeeFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ROLES[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [joiningDate, setJoiningDate] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load existing employee data if editing
  useEffect(() => {
    if (employee) {
      setName(employee.name);
      setEmail(employee.email);
      setRole(employee.role);
      setDepartment(employee.department);
      // Format date if needed, usually joining_date is YYYY-MM-DD
      setJoiningDate(employee.joining_date);
      setProfilePicture(employee.profile_picture || "");
    } else {
      // Defaults for new employee
      setName("");
      setEmail("");
      setRole(ROLES[0]);
      setDepartment(DEPARTMENTS[0]);
      // Default to current date YYYY-MM-DD
      const today = new Date().toISOString().split("T")[0];
      setJoiningDate(today);
      setProfilePicture("");
    }
  }, [employee]);

  // Handle file reading
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (png, jpg, jpeg).");
      return;
    }
    if (file.size > 4 * 1024 * 1024) { // 4MB limit
      setError("Image size should be less than 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setProfilePicture(e.target.result as string);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !role || !department || !joiningDate) {
      setError("All fields are required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSave({
        ...(employee ? { id: employee.id } : {}),
        name,
        email,
        role,
        department,
        joining_date: joiningDate,
        profile_picture: profilePicture,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save employee record.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#000000]/40 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl border border-[#e2e8f0] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
          <h3 className="text-xl font-bold font-display text-[#0f172a]">
            {employee ? "Edit Employee Record" : "Add New Employee"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700 rounded-r-lg">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          {/* Profile Picture Upload Section (Drag & Drop) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Photo
            </label>
            <div className="flex items-center space-x-4">
              <div className="relative shrink-0">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-full object-cover border-2 border-[#e2e8f0]"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-gray-50 border border-dashed border-[#e2e8f0] flex items-center justify-center text-gray-400">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                )}
                {profilePicture && (
                  <button
                    type="button"
                    onClick={() => setProfilePicture("")}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-xs cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
                className={`flex-1 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                  dragActive
                    ? "border-[#2563eb] bg-blue-50/50"
                    : "border-[#e2e8f0] hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleChange}
                />
                <Upload className="h-5 w-5 text-gray-400 mx-auto mb-1" />
                <p className="text-xs font-semibold text-gray-700">
                  {dragActive ? "Drop file here" : "Click to upload or drag & drop"}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">PNG, JPG up to 4MB</p>
              </div>
            </div>
          </div>

          {/* Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="form-name" className="block text-xs font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="form-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="block w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#0f172a] outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors"
              />
            </div>
            <div>
              <label htmlFor="form-email" className="block text-xs font-medium text-gray-700 mb-1">
                Corporate Email
              </label>
              <input
                id="form-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.doe@company.com"
                className="block w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#0f172a] outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors"
              />
            </div>
          </div>

          {/* Role & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="form-role" className="block text-xs font-medium text-gray-700 mb-1">
                Job Role
              </label>
              <select
                id="form-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="block w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#0f172a] bg-white outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="form-dept" className="block text-xs font-medium text-gray-700 mb-1">
                Department
              </label>
              <select
                id="form-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="block w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#0f172a] bg-white outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors cursor-pointer"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Joining Date */}
          <div>
            <label htmlFor="form-joining" className="block text-xs font-medium text-gray-700 mb-1">
              Joining Date
            </label>
            <input
              id="form-joining"
              type="date"
              required
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
              className="block w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm text-[#0f172a] outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors cursor-pointer"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#e2e8f0] flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#e2e8f0] rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 border border-transparent rounded-xl text-sm font-semibold text-white bg-[#2563eb] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center transition-all shadow-xs"
            >
              {submitting && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
              {employee ? "Save Changes" : "Create Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
