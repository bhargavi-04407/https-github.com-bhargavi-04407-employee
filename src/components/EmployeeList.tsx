import { useState, useMemo } from "react";
import { Employee } from "../types";
import { Search, Filter, Download, Plus, Edit, Trash2, Eye, User, FileSpreadsheet, Building2, TrendingUp, Users } from "lucide-react";

interface EmployeeListProps {
  employees: Employee[];
  onAddClick: () => void;
  onEditClick: (employee: Employee) => void;
  onDeleteClick: (id: string) => void;
  onViewClick: (id: string) => void;
}

const DEPARTMENTS = ["All", "IT", "Human Resources", "Product", "Marketing", "Sales", "Finance"];
const ROLES = [
  "All",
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

export default function EmployeeList({
  employees,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onViewClick
}: EmployeeListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedRole, setSelectedRole] = useState("All");

  // Advanced searching and filtering
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDept === "All" || emp.department === selectedDept;
      const matchesRole = selectedRole === "All" || emp.role === selectedRole;

      return matchesSearch && matchesDept && matchesRole;
    });
  }, [employees, searchTerm, selectedDept, selectedRole]);

  // Statistics calculations
  const stats = useMemo(() => {
    const total = employees.length;
    
    // Recent hires (joining_date in 2026)
    const recent = employees.filter((emp) => {
      if (!emp.joining_date) return false;
      const year = new Date(emp.joining_date).getFullYear();
      return year >= 2026;
    }).length;

    // Top department
    const deptCounts: Record<string, number> = {};
    employees.forEach((emp) => {
      deptCounts[emp.department] = (deptCounts[emp.department] || 0) + 1;
    });

    let topDept = "N/A";
    let maxCount = 0;
    Object.entries(deptCounts).forEach(([dept, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topDept = dept;
      }
    });

    return { total, recent, topDept, maxCount };
  }, [employees]);

  // Client-side CSV export
  const handleExportCSV = () => {
    const headers = ["Employee ID", "Name", "Email", "Role", "Department", "Joining Date"];
    const csvRows = [
      headers.join(","), // Header row
      ...filteredEmployees.map((emp) =>
        [
          `"${emp.id}"`,
          `"${emp.name.replace(/"/g, '""')}"`,
          `"${emp.email.replace(/"/g, '""')}"`,
          `"${emp.role.replace(/"/g, '""')}"`,
          `"${emp.department.replace(/"/g, '""')}"`,
          `"${emp.joining_date}"`
        ].join(",")
      )
    ];

    const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const blobUrl = URL.createObjectURL(csvBlob);
    
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", `employee_records_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Metrics Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 animate-slide-up">
        {/* Total Employees */}
        <div className="bg-white p-5 rounded-2xl border border-[#e2e8f0] shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-[#e0f2fe] text-[#075985] rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Total Headcount</p>
            <h4 className="text-2xl font-bold text-[#0f172a] mt-1">{stats.total}</h4>
          </div>
        </div>

        {/* Recent Hires */}
        <div className="bg-white p-5 rounded-2xl border border-[#e2e8f0] shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-[#dcfce7] text-[#166534] rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Joined (2026+)</p>
            <h4 className="text-2xl font-bold text-[#0f172a] mt-1">{stats.recent}</h4>
          </div>
        </div>

        {/* Leading Department */}
        <div className="bg-white p-5 rounded-2xl border border-[#e2e8f0] shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-slate-50 text-[#64748b] rounded-xl">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Top Sector</p>
            <h4 className="text-base font-bold text-[#0f172a] mt-1 truncate max-w-[180px]">
              {stats.topDept} ({stats.maxCount})
            </h4>
          </div>
        </div>
      </div>

      {/* Main List Management Panel */}
      <div className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xs overflow-hidden animate-slide-up">
        {/* Table Toolbar controls */}
        <div className="p-6 border-b border-[#e2e8f0] space-y-4 lg:space-y-0 lg:flex lg:items-center lg:justify-between gap-4">
          {/* Left: Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748b]" />
            <input
              type="text"
              placeholder="Search by name, email, or employee ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-[#e2e8f0] pl-10 pr-4 py-2.5 text-sm text-[#0f172a] placeholder-gray-400 outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-colors bg-[#f8fafc]"
            />
          </div>

          {/* Right: Filters & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Dept Filter */}
            <div className="flex items-center space-x-1 border border-[#e2e8f0] rounded-xl px-2.5 py-1.5 bg-white">
              <Building2 className="h-4 w-4 text-[#64748b]" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="text-xs font-semibold text-[#0f172a] outline-none bg-transparent cursor-pointer"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === "All" ? "All Sectors" : dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Role Filter */}
            <div className="flex items-center space-x-1 border border-[#e2e8f0] rounded-xl px-2.5 py-1.5 bg-white">
              <Filter className="h-4 w-4 text-[#64748b]" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="text-xs font-semibold text-[#0f172a] outline-none bg-transparent cursor-pointer max-w-[150px]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r === "All" ? "All Roles" : r}
                  </option>
                ))}
              </select>
            </div>

            {/* Export CSV Button */}
            <button
              onClick={handleExportCSV}
              title="Export database table as CSV"
              className="inline-flex items-center justify-center p-2.5 border border-[#e2e8f0] hover:bg-[#f8fafc] text-gray-700 rounded-xl cursor-pointer transition-colors bg-white"
            >
              <Download className="h-4 w-4 text-[#64748b]" />
              <span className="hidden sm:inline ml-2 text-xs font-semibold text-[#0f172a]">Export CSV</span>
            </button>

            {/* Add Employee Button */}
            <button
              onClick={onAddClick}
              className="inline-flex items-center justify-center px-4 py-2.5 bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-xs"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Record
            </button>
          </div>
        </div>

        {/* Dynamic List Table */}
        <div className="overflow-x-auto">
          {filteredEmployees.length === 0 ? (
            <div className="p-12 text-center text-[#64748b]">
              <p className="text-base font-semibold">No employees found matching the filters.</p>
              <p className="text-xs text-gray-400 mt-1">Try widening your search terms or selecting another department.</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#e2e8f0]">
              <thead className="bg-[#f8fafc]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                    Full Name & ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                    Official Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                    Sector
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                    Joining Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#e2e8f0]">
                {filteredEmployees.map((emp) => {
                  const isNewHire = new Date(emp.joining_date).getFullYear() >= 2026;
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {/* Profile thumbnail */}
                          <div className="h-10 w-10 rounded-full overflow-hidden border border-[#e2e8f0] bg-gray-50 shrink-0 flex items-center justify-center">
                            {emp.profile_picture ? (
                              <img
                                src={emp.profile_picture}
                                alt={emp.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="font-bold text-sm text-gray-600 font-display">
                                {emp.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-sm font-semibold text-[#0f172a]">{emp.name}</span>
                              {isNewHire && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-[#dcfce7] text-[#166534] uppercase tracking-wider">
                                  New
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#64748b] font-mono">{emp.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-800">{emp.role}</div>
                        <div className="text-xs text-[#64748b] break-all">{emp.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#e0f2fe] text-[#075985]">
                          {emp.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#64748b] font-medium">
                        {new Date(emp.joining_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end items-center space-x-2">
                          <button
                            onClick={() => onViewClick(emp.id)}
                            title="View employee profile"
                            className="p-1.5 rounded-lg text-[#64748b] hover:text-[#2563eb] hover:bg-[#e0f2fe] cursor-pointer transition-colors"
                          >
                            <Eye className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => onEditClick(emp)}
                            title="Edit employee details"
                            className="p-1.5 rounded-lg text-[#64748b] hover:text-emerald-600 hover:bg-[#dcfce7] cursor-pointer transition-colors"
                          >
                            <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => onDeleteClick(emp.id)}
                            title="Delete record from system"
                            className="p-1.5 rounded-lg text-[#64748b] hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
