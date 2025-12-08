# Icarus / Awqaf AI - Project Status Report

**Date:** December 8, 2025
**Version:** 1.0 (Feature Complete)

## 1. Project Overview
"Icarus" (Awqaf AI) is an internal task management and content production dashboard designed for a media organization. It facilitates verifying user attendance, tracking task progress, managing video production pipelines, and handling administrative user management.

## 2. Core Features Implemented

### Authentication & Security
*   **Login System**: Secure login using `username` and `password`.
*   **Role-Based Access Control (RBAC)**: Middleware protects routes based on 4 roles:
    *   `SUPER_ADMIN`: Full access to everything.
    *   `MANAGER`: Can view all data, manage leaves, verify tasks, but cannot edit user credentials.
    *   `TEAM_LEADER`: Restricted to their own Department. Can assign tasks to members.
    *   `MEMBER`: Can only view/edit their own assigned tasks and report leaves.
*   **Session Management**: JWT-based session handling via secure cookies.

### Dashboard & Task Management
*   **Task Lifecycle**: Tasks move through states: `PENDING` -> `IN_PROGRESS` -> `REVIEW` -> `COMPLETED`.
*   **Advanced Pipelines (Montage)**:
    *   "Finished Videos" page for multi-stage review: `LEAD_REVIEW` -> `MANAGER_REVIEW` -> `APPROVED_PRODUCT`.
    *   "Approved Products" gallery for final assets.
*   **Actions**:
    *   **Start/End Task**: Tracks exact duration.
    *   **Request Edit**: Members can request edits/access (mandatory comment required).
    *   **Delay**: Request deadline checking.
*   **Department Grouping**: Managers see a dashboard organized by departments (Sharii, Content, AI Video, Montage).

### User Management
*   **Admin Powers**: `SUPER_ADMIN` can Create, Edit, and Delete users.
*   **Safety**: Deleting a user safely unassigns their tasks (task history preserved) while removing their comments/notifications.
*   **Manager View**: Managers have a "Read-Only" view of the User list for reference.

### Leaves & Attendance
*   **Leave Requests**: Members can request Annual/Casual leave.
*   **Approval**: Managers can Approve/Reject requests. status updates instantly.

### Analytics & Reports
*   **Daily Targets**: Visual progress bars showing completed tasks vs. Daily Target (default 5). "Overachiever" status highlighted.
*   **Performance Metrics**: Managers can view Detailed Reports per member, including Task Duration, Submission Links, and Completion Rate.

## 3. Technical Architecture

### Stack
*   **Framework**: Next.js 14+ (App Router, Server Actions)
*   **Database**: SQLite (via Prisma ORM)
*   **Styling**: Tailwind CSS (Lucide Icons)
*   **Language**: TypeScript

### Key Components
*   `actions/*.ts`: Server-side logic for security and database operations.
*   `components/TaskCard.tsx`: The central UI unit, handling all status transitions and conditional rendering based on Roles.
*   `app/dashboard/finished-videos`: Specialized workflow for the Montage team.

## 4. Recent Critical Fixes
*   **User Deletion**: Fixed a foreign key constraint crash. Now, when a User is deleted:
    *   Their created/assigned tasks remain (Assignee set to `NULL`).
    *   Their comments/likes/notifications are hard deleted (`Cascade`).
*   **Prisma Sync**: Resolved `assigneeId` mismatch by regenerating the Prisma Client.

## 5. Next Steps / Recommendations
*   **Deployment**: The app is currently running locally (`dev.db`). For production, migrate SQLite to PostgreSQL using `prisma migrate`.
*   **File Storage**: Currently using simple link inputs. Integrated file uploads (S3/Blob) could be added next.

---
**Status**: All requested features from Phases 1-12 are **COMPLETE**.
