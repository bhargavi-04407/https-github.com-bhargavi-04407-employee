import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "src", "employees.json");

// Parse JSON payloads with a higher limit for base64 images (profile photos)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Helper function to read employees from file
async function getEmployees() {
  try {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading employees file, returning empty array:", error);
    return [];
  }
}

// Helper function to write employees to file
async function saveEmployees(employees: any[]) {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(employees, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing employees file:", error);
  }
}

// Custom Authentication Middleware
// We parse the token from authorization header "Bearer <token>"
// Admin token: "admin-token-xyz"
// Employee token: "employee-token-<id>"
async function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized. Missing token." });
  }

  const token = authHeader.split(" ")[1];
  
  if (token === "admin-token-xyz") {
    req.user = { role: "admin", email: "admin@company.com", name: "System Admin" };
    return next();
  }

  if (token.startsWith("employee-token-")) {
    const empId = token.replace("employee-token-", "");
    const employees = await getEmployees();
    const employee = employees.find((e: any) => e.id === empId);
    
    if (employee) {
      req.user = { role: "employee", email: employee.email, name: employee.name, employeeId: employee.id };
      return next();
    }
  }

  return res.status(401).json({ error: "Unauthorized. Invalid or expired token." });
}

// --- API Endpoints ---

// 1. Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  // Admin login check
  if (email === "admin@company.com" && password === "admin123") {
    return res.json({
      token: "admin-token-xyz",
      user: {
        email: "admin@company.com",
        name: "System Admin",
        role: "admin"
      }
    });
  }

  // Employee login check
  const employees = await getEmployees();
  const employee = employees.find((e: any) => e.email.toLowerCase() === email.toLowerCase());

  if (employee && password === "employee123") {
    return res.json({
      token: `employee-token-${employee.id}`,
      user: {
        email: employee.email,
        name: employee.name,
        role: "employee",
        employeeId: employee.id
      }
    });
  }

  return res.status(401).json({ error: "Invalid email or password. Default admin: admin@company.com / admin123, employees: their email / employee123" });
});

// 2. List employees (Admin only)
app.get("/api/employees", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }

  const employees = await getEmployees();
  res.json(employees);
});

// 3. Add employee (Admin only)
app.post("/api/employees", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }

  const { name, email, role, department, joining_date, profile_picture } = req.body;

  if (!name || !email || !role || !department || !joining_date) {
    return res.status(400).json({ error: "Missing required fields (name, email, role, department, joining_date)." });
  }

  const employees = await getEmployees();
  
  // Check if email already exists
  if (employees.some((e: any) => e.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "An employee with this email already exists." });
  }

  // Create a clean numeric or UUID string id
  const nextIdNum = employees.reduce((max: number, emp: any) => {
    const idParts = emp.id.split("_");
    const num = parseInt(idParts[1], 10);
    return num > max ? num : max;
  }, 0) + 1;
  const newId = `emp_${nextIdNum}`;

  const newEmployee = {
    id: newId,
    name,
    email,
    role,
    department,
    joining_date,
    profile_picture: profile_picture || ""
  };

  employees.push(newEmployee);
  await saveEmployees(employees);

  res.status(201).json(newEmployee);
});

// 4. View employee (Admin or Owner)
app.get("/api/employees/:id", authenticate, async (req: any, res) => {
  const { id } = req.params;
  
  if (req.user.role !== "admin" && req.user.employeeId !== id) {
    return res.status(403).json({ error: "Access denied. You can only view your own profile." });
  }

  const employees = await getEmployees();
  const employee = employees.find((e: any) => e.id === id);

  if (!employee) {
    return res.status(404).json({ error: "Employee not found." });
  }

  res.json(employee);
});

// 5. Update employee (Admin or Owner - Owner can update specific fields like photo/email/name)
app.put("/api/employees/:id", authenticate, async (req: any, res) => {
  const { id } = req.params;

  if (req.user.role !== "admin" && req.user.employeeId !== id) {
    return res.status(403).json({ error: "Access denied. You can only update your own profile." });
  }

  const employees = await getEmployees();
  const index = employees.findIndex((e: any) => e.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Employee not found." });
  }

  const existingEmployee = employees[index];
  const { name, email, role, department, joining_date, profile_picture } = req.body;

  // If role is employee, restrict changing department, role, joining_date
  if (req.user.role === "admin") {
    employees[index] = {
      ...existingEmployee,
      name: name !== undefined ? name : existingEmployee.name,
      email: email !== undefined ? email : existingEmployee.email,
      role: role !== undefined ? role : existingEmployee.role,
      department: department !== undefined ? department : existingEmployee.department,
      joining_date: joining_date !== undefined ? joining_date : existingEmployee.joining_date,
      profile_picture: profile_picture !== undefined ? profile_picture : existingEmployee.profile_picture,
    };
  } else {
    // Employee updating their own profile
    employees[index] = {
      ...existingEmployee,
      name: name !== undefined ? name : existingEmployee.name,
      email: email !== undefined ? email : existingEmployee.email,
      profile_picture: profile_picture !== undefined ? profile_picture : existingEmployee.profile_picture,
      // Keep admin managed properties unchanged
    };
  }

  await saveEmployees(employees);
  res.json(employees[index]);
});

// 6. Delete employee (Admin only)
app.delete("/api/employees/:id", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }

  const { id } = req.params;
  const employees = await getEmployees();
  const initialLength = employees.length;
  
  const filteredEmployees = employees.filter((e: any) => e.id !== id);

  if (filteredEmployees.length === initialLength) {
    return res.status(404).json({ error: "Employee not found." });
  }

  await saveEmployees(filteredEmployees);
  res.json({ message: "Employee deleted successfully." });
});


// --- Vite Dev Server Middleware & Static Routing ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
