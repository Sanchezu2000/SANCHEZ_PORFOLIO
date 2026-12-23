import { Certificate, Feature, ManagedProject, Profile, Project, SkillCategory } from '../models/portfolio.models';

// Static portfolio content (previously served by the PortfolioApi backend).

export const PROFILE: Profile = {
        firstName: "Raquel",
        lastName: "Sanchez",
        title: "Junior Software Engineer",
        summary: "I build clean, responsive, and user-friendly web applications using modern technologies. " +
                  "I'm passionate about solving problems, learning continuously, and turning ideas into practical solutions.",
        email: "raquelsanlanticse06@gmail.com",
        location: "Cebu, Philippines",
        gitHubUrl: "https://github.com/Sanchezu2000",
        linkedInUrl: "https://www.linkedin.com/",
        cvUrl: "cv/SANCHEZ_CV.pdf"
};

const RAW_PROJECTS = [
        {
            id: 1,
            title: "HRCONNECT – Agentic RAG HR Information System",
            description: "HRCONNECT is a modern Human Resource Information System (HRIS) designed to streamline and automate essential HR processes within an organization. The system provides a centralized platform for managing employee information, leave requests and approvals, attendance, HR records, and other key workforce-related activities.",
            tags: [ "Next.js", "FastAPI", "LangChain", "SQL Server", "JWT" ],
            imageUrl: "images/projects/hrconnect.png",
            gitHubUrl: "https://github.com/Sanchezu2000/HRConnect",
            liveUrl: "demos/hrconnect/"
        },
        {
            id: 7,
            title: "EIMS – Enterprise Inventory Management System",
            description: "EIMS is an enterprise inventory management system that gives warehouse teams one dashboard for stock levels, inventory valuation, purchasing, receiving, issuance and approvals. It covers master data, purchase requisitions and orders, goods receiving, stock adjustments and counting, barcode generation and scanning, approval workflows, reports and analytics, and audit logs.",
            tags: [ "Inventory Management", "Procurement", "Barcode Scanning", "Approval Workflow", "Analytics" ],
            imageUrl: "images/projects/eims-inventory.png",
            gitHubUrl: "#",
            liveUrl: "demos/eims/index.html"
        },
        {
            id: 8,
            title: "Innova PMS – Motel & Inn Booking and Property Management System",
            description: "Innova PMS is a booking and property management system for motels and inns. It handles hourly, overnight, walk-in and advance reservations with a live room status board and reservation calendar, plus check-in and check-out, extensions, billing and cashier shifts with cash and e-wallet payments, housekeeping turnover, rate and policy settings, reports, and a guest booking portal.",
            tags: [ "Angular", "ASP.NET Core", "SQL Server", "Booking System", "Property Management" ],
            imageUrl: "images/projects/innova-pms.png",
            gitHubUrl: "https://github.com/Sanchezu2000/Innova-PMS-Motel-Inn-Booking-and-Property-Management-System",
            liveUrl: "demos/innova-pms/index.html"
        },
        {
            id: 9,
            title: "Meridian – Project & Work Management Platform",
            description: "Meridian is a project and work management platform that gives teams one place to plan and track delivery. It includes a personal home dashboard, task lists and boards, sprints, Gantt charts and roadmaps, timesheets and resource capacity, project intake and templates, approvals, risks and issues, change requests, and budgets.",
            tags: [ "Project Management", "Task Boards", "Gantt & Roadmap", "Timesheets", "Approvals" ],
            imageUrl: "images/projects/meridian.png",
            gitHubUrl: "https://github.com/Sanchezu2000/Meridian-Project-Work-Management-Platform",
            liveUrl: "demos/meridian/index.html"
        },
        {
            id: 10,
            title: "Aurum – Finance & Expense Management System",
            description: "Aurum is a finance and expense management system that gives teams a clear view of their financial position. It tracks cash balance, receivables, payables and net income on one dashboard, with cash flow and spend-by-category charts. It covers expenses, accounts payable and receivable, recurring items, invoices, payments, budgets, approvals, reports and an audit log.",
            tags: [ "Finance", "Expense Management", "Accounts Payable", "Accounts Receivable", "Budgeting" ],
            imageUrl: "images/projects/aurum.png",
            gitHubUrl: "#",
            liveUrl: "demos/aurum/index.html"
        },
        {
            id: 5,
            title: "Ai-Timan",
            description: "The AI-Timan System is a modern healthcare application designed to streamline the outpatient care process by improving the management of patient information, consultations, and clinical workflows.",
            tags: [ "PHP", "Laravel", "React" ],
            imageUrl: "images/projects/ai-timan.png",
            gitHubUrl: "https://github.com/Sanchezu2000/Ai-Timan",
            liveUrl: "#"
        },
        {
            id: 4,
            title: "Asset Management System ",
            description: "The Asset Management System is a web-based application designed to simplify the tracking, monitoring, and management of organizational assets. It provides a centralized platform for recording asset information, assigning assets to employees or departments, monitoring asset status, and maintaining accurate asset records.",
            tags: [ "React", "ASP.NET", "SQL Server Express" ],
            imageUrl: "images/projects/asset-management.png",
            gitHubUrl: "#",
            liveUrl: "#",
            liveLabel: "Live Site"
        },
        {
            id: 2,
            title: "Mini List Inventory",
            description: "The Mini Inventory System is a web-based application designed to simplify and automate the management of products, inventory, and stock movements. It provides a centralized platform where users can add and update products, monitor stock levels, record incoming and outgoing inventory, and maintain accurate inventory records.",
            tags: [ "React", "Tailwind CSS", "ASP.NET", "JWT", "SQL Server Express" ],
            imageUrl: "images/projects/mini-list-inventory.svg",
            gitHubUrl: "https://github.com/Sanchezu2000/MiniListInventorySystem",
            liveUrl: "#"
        },
        {
            id: 3,
            title: "Task Manager",
            description: "The Task Management Application is a web-based system designed to help users efficiently create, organize, track, and manage tasks. It provides a centralized platform where users can set task details, assign priorities, update task statuses, monitor deadlines, and track overall progress.",
            tags: [ "React", "Vite", "ASP.NET", "SQL Server Express" ],
            imageUrl: "images/projects/task-manager.svg",
            gitHubUrl: "https://github.com/Sanchezu2000/TaskApp",
            liveUrl: "#"
        },
        {
            id: 6,
            title: "Star Bee Printing",
            description: "The Joken Star Bee Printing Booking System is a web-based application designed to streamline the booking and management of printing services. It allows customers to conveniently submit printing requests, select available services, provide order details, and track the status of their bookings.",
            tags: [ "ASP.NET MVC", "React", "MongoDB" ],
            imageUrl: "images/projects/star-bee-printing.png",
            gitHubUrl: "#",
            liveUrl: "#"
        }
    ];

const RAW_HEPHERION = [
        {
            id: 3,
            title: "Online Marketplace Platform",
            description: "Managed the end-to-end delivery of a multi-vendor online marketplace where sellers list products and buyers browse, order and pay. Coordinated developers, QA and stakeholders from requirements through launch and ongoing releases.",
            status: "Live",
            tags: [ "Project Management", "E-commerce", "Agile", "Product Roadmap" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "Live Site"
        },
        {
            id: 6,
            title: "CRM + Sales Automation System",
            description: "Sales System: Sales command center that manages every lead from first touch to closed-won: visual pipeline, rule-based lead scoring, follow-up reminders, proposal generation, email logging, customer history and sales analytics.",
            status: "Live",
            color: "#f97316",
            color2: "#ef4444",
            tags: [ "Project Management", "CRM", "Sales", "Pipeline", "Analytics" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 5,
            title: "AI Business Automation Platform",
            description: "AI Platform: One platform that automates repetitive work for small teams: AI chatbot, AI email assistant, document and invoice generation, visual workflow automation, internal knowledge base and AI-written reports. Built for SMEs, agencies, accounting and law firms.",
            status: "Live",
            color: "#7c3aed",
            color2: "#a78bfa",
            tags: [ "Project Management", "AI", "Automation", "Chatbot", "Workflow" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 4,
            title: "Digital Payroll System",
            description: "Fintech: Payroll built for construction sites and daily-wage teams: crew roster with daily rates, pay runs for any period, deduction handling per worker, and one-click GCash / PayMaya disbursement with reference codes. Part of the marketplace's ready-made systems, priced at",
            status: "Live",
            color: "#0f9d8a",
            color2: "#3b82f6",
            tags: [ "Project Management", "Fintech", "GCash", "PayMaya", "Payroll" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 7,
            title: "Booking & Appointment Management",
            description: "Scheduling: Built for businesses that run on appointments: online booking calendar synced with staff schedules, SMS reminders, waitlist auto-promotion, payments and customer profiles. Suited to clinics, salons, spas, gyms and coaches.",
            status: "Live",
            color: "#4f46e5",
            color2: "#7c3aed",
            tags: [ "Project Management", "Booking", "Scheduling", "SMS", "Payments" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 8,
            title: "HR & Employee Management",
            description: "HR System: Full employee lifecycle: staff directory, daily attendance with late/absent tracking, leave requests and approvals, recruitment with AI resume screening, and performance reviews. Payroll totals feed the Digital Payroll app.",
            status: "Live",
            color: "#6d5bd0",
            color2: "#14b8a6",
            tags: [ "Project Management", "HR", "AI", "Recruitment", "Attendance" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 9,
            title: "AI Knowledge & Document Management",
            description: "Knowledge System: Secure home for company knowledge: document storage, SOPs and contracts with an AI assistant that answers with source citations, OCR, version control, folder permissions, approval workflows, digital signatures, audit logs and backup.",
            status: "Live",
            color: "#9333ea",
            color2: "#14b8a6",
            tags: [ "Project Management", "AI", "OCR", "Document Management", "Audit Logs" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 10,
            title: "School Management System",
            description: "Education System: All-in-one school platform: student records and enrolment, attendance, online grading, tuition and fee payments, LMS materials, plus parent portal and teacher dashboard. For schools, universities and training centers.",
            status: "Live",
            color: "#6366f1",
            color2: "#d9a21b",
            tags: [ "Project Management", "Education", "LMS", "Grading", "Payments" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 11,
            title: "Healthcare Management System",
            description: "Health System: Clinic operations from one chart: patient records, appointments, medical history, prescriptions, laboratory, billing and an AI triage assistant that supports (never replaces) the clinician.",
            status: "Live",
            color: "#0e9aa7",
            color2: "#4f46e5",
            tags: [ "Project Management", "Healthcare", "AI", "Billing", "Laboratory" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 12,
            title: "Car Rental Management System",
            description: "Fleet & Rental: Online reservations, fleet management with GPS tracking, vehicle availability, driver verification, rental agreements, damage inspection, payment processing, maintenance scheduling and revenue analytics.",
            status: "Live",
            color: "#5b3fa0",
            color2: "#ea7a1f",
            tags: [ "Project Management", "Fleet", "GPS", "Rentals", "Analytics" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        },
        {
            id: 13,
            title: "Laundry & Dry Cleaning Management System",
            description: "Laundry System: Order management from drop-off to delivery: pickup and delivery scheduling, per-garment tracking with barcodes, customer notifications, payments, loyalty program, sales reports and mobile app.",
            status: "Live",
            color: "#0ea5e9",
            color2: "#38bdf8",
            tags: [ "Project Management", "Laundry", "Barcode", "Loyalty", "Mobile App" ],
            liveUrl: "https://vluboweb-001-site1.ltempurl.com/#marketplace",
            liveLabel: "View on Marketplace"
        }
    ];

const RAW_SKILLS = [
        {
            title: "Frontend Development",
            icon: "code",
            items: [
                { name: "Angular", iconType: "cdn", icon: "angular" },
                { name: "React", iconType: "cdn", icon: "react" },
                { name: "TypeScript", iconType: "cdn", icon: "typescript" },
                { name: "JavaScript", iconType: "cdn", icon: "javascript" },
                { name: "HTML5", iconType: "cdn", icon: "html5" },
                { name: "CSS3", iconType: "cdn", icon: "css" },
                { name: "Tailwind CSS", iconType: "cdn", icon: "tailwindcss" },
                { name: "Bootstrap", iconType: "cdn", icon: "bootstrap" }
            ]
        },
        {
            title: "Backend Development",
            icon: "server",
            items: [
                { name: "C#", iconType: "custom", icon: "csharp" },
                { name: ".NET", iconType: "cdn", icon: "dotnet" },
                { name: "ASP.NET Core", iconType: "cdn", icon: "dotnet" },
                { name: "RESTful APIs", iconType: "custom", icon: "restapi" },
                { name: "Entity Framework Core", iconType: "custom", icon: "efcore" }
            ]
        },
        {
            title: "Databases",
            icon: "database",
            items: [
                { name: "SQL Server", iconType: "custom", icon: "sqlserver" },
                { name: "PostgreSQL", iconType: "cdn", icon: "postgresql" },
                { name: "MySQL", iconType: "cdn", icon: "mysql" },
                { name: "MongoDB", iconType: "cdn", icon: "mongodb" }
            ]
        },
        {
            title: "Data & Analytics",
            icon: "chart",
            items: [
                { name: "Power BI", iconType: "custom", icon: "powerbi" },
                { name: "DAX", iconType: "custom", icon: "dax" },
                { name: "Power Query", iconType: "custom", icon: "powerquery" },
                { name: "Data Modeling", iconType: "custom", icon: "datamodeling" },
                { name: "Semantic Models", iconType: "custom", icon: "semanticmodels" }
            ]
        },
        {
            title: "Microsoft Fabric & Cloud",
            icon: "cloud",
            items: [
                { name: "Microsoft Fabric", iconType: "custom", icon: "fabric" },
                { name: "OneLake", iconType: "custom", icon: "onelake" },
                { name: "Lakehouse", iconType: "custom", icon: "lakehouse" },
                { name: "Warehouse", iconType: "custom", icon: "warehouse" },
                { name: "Dataflows Gen2", iconType: "custom", icon: "dataflows" },
                { name: "Pipelines", iconType: "custom", icon: "pipelines" },
                { name: "KQL (Kusto Query Language)", iconType: "custom", icon: "kql" },
                { name: "Microsoft Azure", iconType: "custom", icon: "azure" }
            ]
        },
        {
            title: "DevOps & Tools",
            icon: "tools",
            items: [
                { name: "Git", iconType: "cdn", icon: "git" },
                { name: "GitHub", iconType: "cdn", icon: "github" },
                { name: "Azure DevOps", iconType: "custom", icon: "azuredevops" },
                { name: "Docker", iconType: "cdn", icon: "docker" },
                { name: "VS Code", iconType: "custom", icon: "vscode" }
            ]
        }
    ];

export const PROJECTS: Project[] = RAW_PROJECTS.map((p: any) => ({ liveLabel: 'Live Demo', ...p }));

export const HEPHERION_LABS: ManagedProject[] = RAW_HEPHERION.map((p: any) => ({ role: 'Project Manager', imageUrl: '', color: '', color2: '', liveLabel: 'Live Demo', ...p }));

const namesMatch = (skill: string, tag: string) =>
  tag.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(tag.toLowerCase());

export const SKILLS: SkillCategory[] = RAW_SKILLS.map((c: any) => ({
  ...c,
  items: c.items.map((item: any) => ({
    ...item,
    projectCount: PROJECTS.filter((p) => p.tags.some((t) => namesMatch(item.name, t))).length,
  })),
}));

export const CERTIFICATES: Certificate[] = [
        {
            icon: "📊",
            title: "Microsoft Certified: Power BI Data Analyst Associate",
            description: "Validates skills in preparing, modeling, and visualizing data with Power BI, and using DAX to deliver actionable analytics for data-driven decisions.",
            imageUrl: "images/certificates/power-bi-data-analyst.png",
            relatedSkills: [ "Power BI", "DAX", "Power Query", "Data Modeling", "SQL Server" ]
        },
        {
            icon: "🧩",
            title: "Microsoft Certified: Fabric Analytics Engineer Associate",
            description: "Validates skills in designing, building, and managing analytics solutions in Microsoft Fabric, including data pipelines, lakehouses, and semantic models.",
            imageUrl: "images/certificates/fabric-analytics-engineer.png",
            relatedSkills: [ "Microsoft Fabric", "Lakehouse", "Warehouse", "Pipelines", "Semantic Models", "Microsoft Azure" ]
        },
        {
            icon: "💼",
            title: "Microsoft Certified: Dynamics 365 Business Central Developer Associate",
            description: "Validates skills in developing, customizing, and extending Dynamics 365 Business Central using AL, including APIs, reports, and integrations.",
            imageUrl: "images/certificates/bc-developer-associate.png",
            relatedSkills: [ "Dynamics 365 Business Central", "AL Language", "RDLC Reports", "SQL Server" ]
        }
    ];

export const FEATURES: Feature[] = [
        { icon: "</>", title: "Clean Code", description: "I focus on readable, maintainable, and scalable code." },
        { icon: "💡", title: "Problem Solver", description: "I enjoy turning complex requirements into practical solutions." },
        { icon: "▣", title: "Always Learning", description: "I'm continuously exploring new technologies and improving my skills." }
    ];
