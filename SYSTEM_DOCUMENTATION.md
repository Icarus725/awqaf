# System Interface User & Implementation Manual

**Project Name:** Icarus (Awqaf AI Task Tracker)
**Last Updated:** December 15, 2025
**Version:** 1.0 (Production Ready)

---

## 1. System Overview
**Why is this implemented?**
Icarus is a bespoke internal task management platform designed for the Egyptian Ministry of Awqaf's AI Content Production team. Unlike generic tools (Trello/Asana), it enforces strict hierarchical workflows specific to media production:
1.  **Strict Review Pipelines**: Content cannot be "completed" without Manager approval.
2.  **Attendance & Targets**: Integrated leave requests and daily production quotas (Gamified).
3.  **Role-Based Security**: Only specific departments see specific tasks.

---

## 2. User Roles & Access Guide (Who uses it?)

### A. MEMBER (The Creator)
*   **Who**: Writers, Video Editors, AI Specialists.
*   **Capabilities**:
    *   **My Tasks**: View tasks assigned specifically to you.
    *   **Action**: Start tasks (locks the time), Submit tasks (requires link), Request Edits (if stuck).
    *   **Leaves**: Apply for "Vacation" or "Permission" (Hours).
    *   **Performance**: View your own daily progress bar and celebration momentum.
*   **Limitations**: Cannot see other members' tasks. Cannot delete tasks.

### B. TEAM LEADER (The Supervisor)
*   **Who**: Senior Editors, Head Writers.
*   **Capabilities**:
    *   **Assign**: Can create tasks and assign them to members *within their own department only*.
    *   **Monitor**: View progress of their direct team.
*   **Limitations**: Cannot edit User accounts or see other departments.

### C. MANAGER (The Auditor)
*   **Who**: Production Managers, Quality Control.
*   **Capabilities**:
    *   **Global View**: Dashboard shows all 4 departments (Sharii, Content, AI Video, Montage).
    *   **Approvals**:
        *   **Leaves**: Approve/Decline vacation requests.
        *   **Videos**: The "Finished Videos" pipeline allows sending a video back for edits or giving "Final Approval".
    *   **Analytics**: Access full "Analytics" and "Reports" pages to export PDF performance data.
    *   **User List**: View list of all users and passwords (Read-Only).

### D. SUPER ADMIN (The IT/Owner)
*   **Who**: System Administrator.
*   **Capabilities**:
    *   **Full Control**: Includes all Manager features + **User Management**.
    *   **User Management**: Create new accounts, Reset passwords, Delete users, Change Daily Targets.

---

## 3. Features Detail & Implementation Manual (How to use it?)

### 3.1. Dashboard & Task Management
**Implementation Rationale**: To reduce "micro-management" by automating status updates.
*   **Status Flow**: `PENDING` -> `IN_PROGRESS` -> `REVIEW` -> `COMPLETED`.
*   **How to Use**:
    1.  **Start**: Click "Start" on a Pending task. This timestamps the `startTime`.
    2.  **Submit**: Click "Finish", paste the Google Drive/YouTube link. Status moves to `REVIEW`.
    3.  **Approve/Return**: Managers see the `REVIEW` task. They can "Approve" (Task Done) or "Return" (Task goes back to `EDITS_REQUESTED`).

### 3.2. "Finished Videos" Pipeline (Special Feature)
**Implementation Rationale**: Video production requires multiple eyes (Lead -> Manager -> Final).
*   **Location**: Sidebar -> "Finished Videos".
*   **Flow**:
    *   When a Montage task is finished, it enters this special queue.
    *   **Manager Decision**:
        *   **Return**: Sends back to Member with specific feedback (e.g., "Fix audio at 0:30").
        *   **Approve Final**: Moves to "Approved Products".

### 3.3. Analytics & Gamification
**Implementation Rationale**: To boost morale and provide objective data for evaluation.
*   **Daily Target**: Each user has a target (default: 5 tasks).
*   **Celebration**: When a user completes `Target + 1` tasks, a "Party Mode" pops up for everyone (configurable).
*   **Momentum**: "Weekly Momentum" chart shows the last 7 days of activity to encourage streaks.

### 3.4. Leave Management
**Implementation Rationale**: To centralize HR requests within the workflow tool.
*   **Types**: Annual (Days), Casual (Days), Permission (Hours - Max 4).
*   **How to Use**:
    *   **Member**: Go to "Leaves" -> Fill form -> Submit.
    *   **Manager**: Go to "Requests" -> Click "Approve" or "Decline".

### 3.5. Multilingual Support (AR/EN)
**Implementation Rationale**: The organization operates in an Arabic-speaking environment.
*   **Features**: Full UI translation (RTL layout) and English fallback.
*   **Toggle**: Click the "EN/AR" button in the Top Header.
*   **Persistance**: Preference is saved in the browser/database.

### 3.6. Search & Notifications
**User**: All Roles.
*   **Notifications**: Real-time alerts for "New Task Assigned", "Task Returned", "Leave Approved".
*   **Global Search**: Press `Ctrl + Shift` to open. Search by Title, User Name, or ID.

---

## 4. Technical Configuration (For Admin/Developers)

### 4.1. Database Schema (Prisma)
*   **User**: Stores auth & preference (`showCelebrations`).
*   **Task**: The core unit. Contains `startTime`, `endTime`, `duration`.
*   **AuditLog**: Tracks who did what (Security trail).

### 4.2. Running the System
1.  **Start Server**: `npm run dev` (Runs on Port 3000).
2.  **Database**: SQLite file located at `../dev.db`.
3.  **Updates**: If you modify `prisma/schema.prisma`, run `npx prisma generate` then restart the server.

### 4.3. Troubleshooting
*   **"Prisma Client Error"**: usually happens if the server was running during a schema update. Stop server -> `npx prisma generate` -> Start server.
*   **"Port in Use"**: Kill the existing Node.js process using Task Manager or terminal.

---

## 5. Contact & Maintenance
For bug reports or feature requests, please contact the **Super Admin** or the Development Team responsible for the "Icarus" repository.
