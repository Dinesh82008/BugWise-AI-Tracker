
import { Bug, BugStatus, BugPriority, BugSeverity, Project, User, Client, Invoice, InvoiceStatus, Brand } from "../types";

export const initialUsers: User[] = [
  { id: 'admin-1', name: 'Dinesh Admin', email: 'dinesh82008@gmail.com', role: 'Administrator' },
  { id: 'u1', name: 'John Doe', email: 'john@example.com', role: 'Senior Developer' },
  { id: 'u2', name: 'Jane Smith', email: 'jane@example.com', role: 'QA Lead' },
  { id: 'u3', name: 'Alice Johnson', email: 'alice@example.com', role: 'Product Manager' }
];

export const initialBrands: Brand[] = [
  {
    id: "BRAND-1",
    name: "BugWise AI Labs",
    address: "Plot 12, Tech Park Central, Cyber Hub, Bengaluru - 560001",
    gstNo: "29AABCU1234F1Z5",
    email: "billing@bugwise.ai",
    phone: "+91 80 4567 8910",
    bankAccountName: "BugWise AI Labs Private Limited",
    bankAccountNumber: "4455123488990011",
    bankIfsc: "DCBK0009876",
    bankName: "Digital Commerce Bank",
    createdAt: new Date().toISOString()
  }
];

export const initialProjects: Project[] = [
  {
    id: "PROJ-1",
    name: "E-Commerce Rebirth",
    description: "Full revamp of the customer-facing storefront and checkout flow.",
    lead: "PM Alice",
    status: "Active",
    createdAt: new Date(Date.now() - 2592000000).toISOString(),
  },
  {
    id: "PROJ-2",
    name: "Internal Admin 2.0",
    description: "New dashboard for warehouse management and inventory tracking.",
    lead: "PM Bob",
    status: "Active",
    createdAt: new Date(Date.now() - 1592000000).toISOString(),
  }
];

export const initialClients: Client[] = [
  {
    id: "CLI-1",
    name: "Robert Fox",
    company: "Fox Trading Co.",
    email: "robert@foxtrading.com",
    phone: "+1 (555) 012-3456",
    address: "789 Pine St, Seattle, WA",
    createdAt: new Date(Date.now() - 5000000000).toISOString()
  },
  {
    id: "CLI-2",
    name: "Sarah Chen",
    company: "Vertex Solutions",
    email: "sarah.c@vertex.io",
    phone: "+1 (555) 987-6543",
    address: "456 Oak Blvd, San Francisco, CA",
    createdAt: new Date(Date.now() - 3000000000).toISOString()
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: "INV-2024-001",
    clientId: "CLI-1",
    projectId: "PROJ-1",
    brandId: "BRAND-1",
    status: InvoiceStatus.PAID,
    createdAt: new Date(Date.now() - 1500000000).toISOString(),
    dueDate: new Date(Date.now() - 500000000).toISOString(),
    total: 4500,
    items: [
      { description: "UI Revamp Phase 1", quantity: 1, rate: 3000 },
      { description: "Bug Squashing Marathon", quantity: 30, rate: 50 }
    ]
  }
];

export const initialBugs: Bug[] = [
  {
    id: "BUG-101",
    projectId: "PROJ-1",
    title: "Checkout page crashes on mobile Safari",
    description: "When a user attempts to add a credit card on an iPhone 13, the browser freezes and eventually restarts.",
    status: BugStatus.OPEN,
    priority: BugPriority.CRITICAL,
    severity: BugSeverity.BLOCKER,
    reporter: "QA Jane",
    assignee: "Dev Mike",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    comments: [
      { id: "c1", author: "Dev Mike", text: "I can reproduce this on the simulator. Looks like a memory leak in the card component.", createdAt: new Date(Date.now() - 64800000).toISOString() }
    ],
    tags: ["Mobile", "Payment", "High-Priority"]
  }
];
