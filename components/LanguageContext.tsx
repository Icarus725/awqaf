'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Language = 'en' | 'ar'

interface LanguageContextType {
    language: Language
    toggleLanguage: () => void
    t: (key: string) => string
}

const translations: Record<Language, Record<string, string>> = {
    en: {
        // Dashboard
        'dashboard.welcome': 'Welcome back, here\'s your daily overview.',
        'dashboard.weeklyMomentum': 'Weekly Momentum',
        'dashboard.performanceOver7Days': 'Your performance over the last 7 days',
        'dashboard.tasksDone': 'TASKS DONE',
        'dashboard.stayConsistent': 'Stay consistent, you got this!',
        'dashboard.dailyTarget': 'Daily Target',
        'dashboard.assignedToday': 'Assigned Today',
        'dashboard.finishedToday': 'Finished Today',
        'dashboard.completion': 'Completion',
        'dashboard.overachieving': 'Overachieving!',
        'dashboard.assignedTasks': 'Assigned Tasks',
        'dashboard.returnedTasks': 'Returned Tasks',
        'dashboard.searchTasks': 'Search tasks...',
        'dashboard.allDepartments': 'All Departments',
        'dashboard.hidden': 'Hidden',
        'dashboard.hiddenTasks': 'Hidden Tasks',
        'dashboard.restoreAll': 'Restore All',
        'dashboard.newTask': 'New Task',

        // Sidebar
        'sidebar.myTasks': 'My Tasks',
        'sidebar.myReports': 'My Reports',
        'sidebar.leaves': 'Leaves',
        'sidebar.analytics': 'Analytics',
        'sidebar.activityLog': 'Activity Log',
        'sidebar.requests': 'Requests',
        'sidebar.manageUsers': 'Manage Users',
        'sidebar.finishedVideos': 'Finished Videos',
        'sidebar.approvedProducts': 'Approved Products',
        'sidebar.department': 'DEPARTMENT',
        'sidebar.general': 'General',

        // Notifications
        'notifications.title': 'Notifications',
        'notifications.new': 'New',
        'notifications.readAll': 'Read All',
        'notifications.clearAll': 'Clear All',
        'notifications.noNew': 'No new notifications',

        // Task Card
        'task.pending': 'Pending',
        'task.inProgress': 'In Progress',
        'task.review': 'Review',
        'task.completed': 'Completed',
        'task.editsRequested': 'Edits Requested',
        'task.details': 'Details',
        'task.due': 'Due',
        'task.latestFeedback': 'Latest Feedback',
        'task.pasteLink': 'Paste work link here (required)...',
        'task.finishTask': 'Finish Task',
        'task.submitAndFinish': 'Submit & Finish',
        'task.reqEdit': 'Req. Edit',
        'task.reject': 'Reject',
        'task.approveToManager': 'Approve (To Manager)',
        'task.finalApprove': 'Final Approve',
        'task.startedLocked': 'Started (Locked)',

        // Task Details
        'task.noDescription': 'No description provided.',
        'task.assignment': 'Assignment',
        'task.unassigned': 'Unassigned',
        'task.assignee': 'Assignee',
        'task.timeline': 'Timeline',
        'task.dueDateLabel': 'Due Date:',
        'task.startedLabel': 'Started:',
        'task.completedLabel': 'Completed:',
        'task.submission': 'Submission',
        'task.assignedByHeader': 'Assigned By',
        'task.createdOn': 'Created On',
        'task.activityComments': 'Activity & Comments',
        'task.unknownUser': 'Unknown User',
        'task.noComments': 'No comments yet. Start the conversation!',
        'task.writeReply': 'Write a reply...',
        'task.reply': 'Reply',
        'task.commentFailed': 'Failed to post comment. Please try again.',

        // Action Modal
        'actionModal.requestChanges.title': 'Request Changes',
        'actionModal.delay.title': 'Delay Task',
        'actionModal.requestEdit.title': 'Request Edit Access',
        'actionModal.delete.title': 'Delete Task',
        'actionModal.requestChanges.desc': 'Please describe the changes needed. This feedback will be sent to the assignee.',
        'actionModal.delay.desc': 'Select a new due date for this task.',
        'actionModal.requestEdit.desc': 'Notify the assignee that you need edit permissions (e.g. Google Drive, Figma). A reason is required.',
        'actionModal.delete.desc': 'Are you sure you want to delete this task? This action cannot be undone.',
        'actionModal.feedbackRequired': 'Feedback (Required)',
        'actionModal.reasonRequired': 'Reason (Required)',
        'actionModal.newDueDate': 'New Due Date',
        'actionModal.placeholder.feedback': 'e.g. The intro needs more energy...',
        'actionModal.placeholder.reason': 'e.g. Need editor access to the Doc...',
        'actionModal.warning': 'Warning:',
        'actionModal.deleteWarning': 'You can only delete tasks that haven\'t started yet (Pending). If this task is in progress, deletion will fail including server side validation.',
        'actionModal.processing': 'Processing...',
        'actionModal.confirm': 'Confirm',

        // Celebration
        'celebration.test': '🎉 Test Celebration',
        'celebration.header': 'ABSOLUTE W 🏆',
        'celebration.title1': 'MAIN CHARACTER',
        'celebration.title2': 'ENERGY',
        'celebration.testMessage': 'TEST USER is going for the sky! 🚀',

        // Create User Modal
        'userModal.title': 'Add New User',
        'userModal.fullName': 'Full Name',
        'userModal.username': 'Username',
        'userModal.password': 'Password',
        'userModal.role': 'Role',
        'userModal.dailyTarget': 'Daily Target',
        'userModal.department': 'Department',
        'userModal.placeholder.name': 'John Doe',
        'userModal.placeholder.username': 'john.doe',
        'userModal.placeholder.password': 'Enter password...',
        'userModal.none': 'None',
        'userModal.createError': 'Failed to create user',
        'userModal.creating': 'Creating...',
        'userModal.createUser': 'Create User',

        // User Management
        'users.addUser': 'Add User',
        'users.table.user': 'User',
        'users.table.role': 'Role',
        'users.table.department': 'Department',
        'users.table.credentials': 'Credentials',
        'users.table.target': 'Target',
        'users.table.actions': 'Actions',
        'users.noUsers': 'No users found.',
        'users.editTitle': 'Edit User',
        'users.deleteTitle': 'Delete User?',
        'users.deleteConfirm': 'Are you sure you want to delete this user? This action cannot be undone.',
        'users.action.edit': 'Edit User',
        'users.action.delete': 'Delete User',
        'users.action.deleting': 'Deleting...',
        'users.action.updateError': 'Failed to update user',
        'users.action.deleteError': 'Failed to delete user',

        // Global Search
        'search.placeholder': 'Type to search tasks or users...',
        'search.noResults': 'No results found for',
        'search.startTyping': 'Start typing to search...',
        'search.proTip': 'Pro tip: Search via ID directly',

        // Leave Requests
        'leave.title': 'Requested Vacations',
        'leave.noPending': 'No pending requests.',
        'leave.hours': 'Hours',
        'leave.days': 'Days',
        'leave.approve': 'Approve',
        'leave.decline': 'Decline',
        'leave.processError': 'Failed to process request',

        // Analytics
        'analytics.title': 'Performance Analytics',
        'analytics.subtitle': 'Track team progress and quality metrics',
        'analytics.topPerformer': 'Top Performer',
        'analytics.tasksCompleted': 'Tasks Completed',
        'analytics.totalTasks': 'Total Tasks',
        'analytics.pendingReview': 'Pending Review',
        'analytics.completionChart': 'Weekly Task Completion',
        'analytics.statusChart': 'Task Status Distribution',
        'analytics.detailedPerformance': 'Detailed Member Performance',
        'analytics.targetInfo': 'Target: Daily (User Set) | Weekly (x5)',
        'analytics.table.member': 'Member',
        'analytics.table.completedToday': 'Completed (Today)',
        'analytics.table.targetDaily': 'Target (Daily)',
        'analytics.table.completedWeek': 'Completed (Week)',
        'analytics.table.targetWeekly': 'Target (Weekly)',
        'analytics.table.status': 'Status',
        'analytics.status.overachieving': 'Overachieving',
        'analytics.status.onTrack': 'On Track',
        'analytics.modal.history': 'Task History & Reports',
        'analytics.modal.noTasks': 'No tasks found for this member.',
        'analytics.modal.viewWork': 'View Work',
        'analytics.range.daily': 'Daily',
        'analytics.range.weekly': 'Weekly',
        'analytics.range.monthly': 'Monthly',

        // Header
        'header.celebrations': 'Celebrations',

        // Performance
        'performance.title': 'Weekly Momentum',
        'performance.subtitle': 'Your performance over the last 7 days',
        'performance.tasksDone': 'Tasks Done',
        'performance.streak': 'Day Streak!',
        'performance.tooltip': 'Tasks',
        'performance.motivation.crushing': 'You\'re crushing your targets! 🚀',
        'performance.motivation.great': 'Great pace! Keep it up. 💪',
        'performance.motivation.good': 'Stay consistent, you got this! ✨',

        // Reports
        'reports.title': 'Performance Report',
        'reports.exportPdf': 'Export PDF',
        'reports.dailyGoal': 'Daily Goal',
        'reports.tasksSuffix': 'tasks',
        'reports.targetMet': 'Target Met!',
        'reports.keepGoing': 'Keep going! There are more.',
        'reports.finished': 'Finished',
        'reports.accepted': 'Accepted',
        'reports.rate': 'Rate',
        'reports.editsNeeded': 'Edits Needed',
        'reports.taskLog': 'Task Log',
        'reports.records': 'records',
        'reports.noTasks': 'No tasks found for this period.',
        'reports.table.title': 'Task Title',
        'reports.table.date': 'Date',
        'reports.table.status': 'Status',
        'reports.table.duration': 'Duration',
        'reports.table.link': 'Link',
        'reports.viewWork': 'View Work',

        // Profile
        'profile.general': 'General',
        'profile.permissions': 'Permissions',
        'profile.vacations': 'Vacations',
        'profile.target': 'Target',
        'profile.thisMonth': 'This Month',
        'profile.tasksPerDay': 'Tasks / Day',
        'profile.today': 'Today',
        'profile.thisWeek': 'This Week',
        'profile.completedTasks': 'Completed Tasks',
        'profile.totalPerformance': 'Total Performance',
        'profile.historyTitle': 'Performance History (Last 7 Days)',

        // Leaves Page
        'leaves.pageTitle': 'Leaves & Permissions',
        'leaves.pageSubtitle': 'Manage your time off and view your balances.',
        'leaves.card.permissions': 'Permissions (Month)',
        'leaves.card.casual': 'Casual (Year)',
        'leaves.card.annual': 'Annual (Year)',
        'leaves.card.usedSuffix': 'used',
        'leaves.card.maxHours': 'Max 4 hours per permission',
        'leaves.form.title': 'Apply for Leave',
        'leaves.type.permission': 'Permission',
        'leaves.type.vacation': 'Vacation',
        'leaves.vacationType': 'Vacation Type',
        'leaves.type.casual': 'Casual',
        'leaves.type.annual': 'Annual',
        'leaves.startDate': 'Start Date',
        'leaves.endDate': 'End Date',
        'leaves.date': 'Date',
        'leaves.hours': 'Hours',
        'leaves.maxHours': 'Max 4 hours',
        'leaves.totalDuration': 'Total duration:',
        'leaves.reason': 'Reason',
        'leaves.reasonPlaceholder': 'Optional reason...',
        'leaves.submit': 'Submit Request',
        'leaves.processing': 'Processing...',
        'leaves.success': 'Request submitted successfully!',

        // Requests
        'requests.noPending.title': 'No Pending Requests',
        'requests.noPending.subtitle': 'All catch up! Enjoy the quiet.',
        'requests.title': 'Pending Leave Requests',
        'requests.noDept': 'No Dept',
        'requests.approve': 'Approve',
        'requests.decline': 'Decline',

        // Approved Products
        'products.title': 'Approved Products',
        'products.finalApproved': 'Final Approved',
        'products.noProducts': 'No approved products yet.',

        // Finished Videos
        'videos.title': 'Finished Videos (Review Pipeline)',
        'videos.noPending': 'No videos pending review.',
        'videos.view': 'View Video',
        'videos.noComments': 'No comments yet.',
        'videos.returnPrompt': 'Enter a reason for return:',
        'videos.return': 'Return (Request Edits)',
        'videos.approveManager': 'Approve to Manager',
        'videos.approveFinal': 'Approve Final Product',

        // Activity
        'activity.title': 'Activity Log',
        'activity.subtitle': 'Audit trail of system actions',
        'activity.searchPlaceholder': 'Search logs...',
        'activity.table.time': 'Time',
        'activity.table.user': 'User',
        'activity.table.action': 'Action',
        'activity.table.details': 'Details',
        'activity.noActivity': 'No activity found.',

        // Dashboard Extra
        'dashboard.updateError': 'Failed to update task status',
        'dashboard.deleteError': 'Failed to delete task',
        'dashboard.noSearchMatches': 'No tasks found matching your search.',
        'dashboard.noAssigned': 'No assigned tasks found.',
        'dashboard.noReturned': 'No returned tasks found.',

        // Modals
        'modal.createTask': 'Create New Task',
        'modal.editTask': 'Edit Task',
        'modal.title': 'Title',
        'modal.description': 'Description',
        'modal.department': 'Department',
        'modal.dueDate': 'Due Date',
        'modal.assignTo': 'Assign To',
        'modal.cancel': 'Cancel',
        'modal.save': 'Save Changes',
        'modal.create': 'Create Task',
        'modal.saving': 'Saving...',

        // Actions
        'action.start': 'Start',
        'action.submit': 'Submit',
        'action.approve': 'Approve',
        'action.return': 'Return',
        'action.delete': 'Delete',
        'action.edit': 'Edit',
        'action.create': 'Create Task',
        'action.cancel': 'Cancel',
        'action.save': 'Save',

        // Header
        'header.signOut': 'Sign Out',
        'header.switchToArabic': 'العربية',
        'header.switchToEnglish': 'English',

        // Departments
        'dept.shariiWriting': 'Shari\'i Writing',
        'dept.contentWriting': 'Content Writing',
        'dept.aiVideoProduction': 'AI Video Production',
        'dept.montage': 'Montage',

        // Roles
        'role.member': 'MEMBER',
        'role.teamLeader': 'TEAM LEADER',
        'role.manager': 'MANAGER',
        'role.superAdmin': 'SUPER ADMIN',
    },
    ar: {
        // Dashboard
        'dashboard.welcome': 'مرحباً بعودتك، إليك نظرة عامة على يومك.',
        'dashboard.weeklyMomentum': 'الزخم الأسبوعي',
        'dashboard.performanceOver7Days': 'أداؤك خلال آخر 7 أيام',
        'dashboard.tasksDone': 'المهام المنجزة',
        'dashboard.stayConsistent': 'استمر على نفس الوتيرة!',
        'dashboard.dailyTarget': 'الهدف اليومي',
        'dashboard.assignedToday': 'المُسندة اليوم',
        'dashboard.finishedToday': 'المنتهية اليوم',
        'dashboard.completion': 'الإنجاز',
        'dashboard.overachieving': 'تجاوزت الهدف!',
        'dashboard.assignedTasks': 'المهام المُسندة',
        'dashboard.returnedTasks': 'المهام المُرجعة',
        'dashboard.searchTasks': 'البحث عن مهام...',
        'dashboard.allDepartments': 'جميع الأقسام',
        'dashboard.hidden': 'مخفي',
        'dashboard.hiddenTasks': 'المهام المخفية',
        'dashboard.restoreAll': 'استعادة الكل',
        'dashboard.newTask': 'مهمة جديدة',

        // Sidebar
        'sidebar.myTasks': 'مهامي',
        'sidebar.myReports': 'تقاريري',
        'sidebar.leaves': 'الإجازات',
        'sidebar.analytics': 'التحليلات',
        'sidebar.activityLog': 'سجل النشاط',
        'sidebar.requests': 'إدارة الطلبات',
        'sidebar.manageUsers': 'إدارة المستخدمين',
        'sidebar.finishedVideos': 'فيديوهات منتهية',
        'sidebar.approvedProducts': 'منتجات معتمدة',
        'sidebar.department': 'القسم',
        'sidebar.general': 'عام',

        // Notifications
        'notifications.title': 'الإشعارات',
        'notifications.new': 'جديد',
        'notifications.readAll': 'قراءة الكل',
        'notifications.clearAll': 'مسح الكل',
        'notifications.noNew': 'لا توجد إشعارات جديدة',

        // Task Card
        'task.pending': 'قيد الانتظار',
        'task.inProgress': 'قيد التنفيذ',
        'task.review': 'قيد المراجعة',
        'task.completed': 'مكتملة',
        'task.editsRequested': 'مطلوب تعديلات',
        'task.details': 'التفاصيل',
        'task.due': 'الموعد',
        'task.latestFeedback': 'آخر ملاحظات',
        'task.pasteLink': 'ضع رابط العمل هنا (مطلوب)...',
        'task.finishTask': 'إنهاء المهمة',
        'task.submitAndFinish': 'إرسال وإنهاء',
        'task.reqEdit': 'طلب تعديل',
        'task.reject': 'رفض',
        'task.approveToManager': 'موافقة (إلى المدير)',
        'task.finalApprove': 'اعتماد نهائي',
        'task.startedLocked': 'تم البدء (مغلق)',

        // Task Details
        'task.noDescription': 'لا يوجد وصف.',
        'task.assignment': 'التعيين',
        'task.unassigned': 'غير معين',
        'task.assignee': 'المسند إليه',
        'task.timeline': 'الجدول الزمني',
        'task.dueDateLabel': 'تاريخ الاستحقاق:',
        'task.startedLabel': 'بدأ:',
        'task.completedLabel': 'اكتمل:',
        'task.submission': 'التسليم',
        'task.assignedByHeader': 'تم التعيين بواسطة',
        'task.createdOn': 'تم الإنشاء في',
        'task.activityComments': 'النشاط والتعليقات',
        'task.unknownUser': 'مستخدم غير معروف',
        'task.noComments': 'لا توجد تعليقات بعد. ابدأ المحادثة!',
        'task.writeReply': 'كتب رد...',
        'task.reply': 'رد',
        'task.commentFailed': 'فشل نشر التعليق. حاول مرة أخرى.',

        // Action Modal
        'actionModal.requestChanges.title': 'طلب تعديلات',
        'actionModal.delay.title': 'تأجيل المهمة',
        'actionModal.requestEdit.title': 'طلب صلاحية تعديل',
        'actionModal.delete.title': 'حذف المهمة',
        'actionModal.requestChanges.desc': 'يرجى وصف التغييرات المطلوبة. سيتم إرسال هذه الملاحظات إلى المسؤول.',
        'actionModal.delay.desc': 'اختر تاريخ استحقاق جديد لهذه المهمة.',
        'actionModal.requestEdit.desc': 'إشعار المسؤول بأنك بحاجة إلى صلاحيات التعديل (مثل Google Drive، Figma). السبب مطلوب.',
        'actionModal.delete.desc': 'هل أنت متأكد أنك تريد حذف هذه المهمة؟ لا يمكن التراجع عن هذا الإجراء.',
        'actionModal.feedbackRequired': 'الملاحظات (مطلوب)',
        'actionModal.reasonRequired': 'السبب (مطلوب)',
        'actionModal.newDueDate': 'تاريخ الاستحقاق الجديد',
        'actionModal.placeholder.feedback': 'مثال: المقدمة تحتاج إلى طاقة أكبر...',
        'actionModal.placeholder.reason': 'مثال: أحتاج إلى صلاحية تحرير للمستند...',
        'actionModal.warning': 'تحذير:',
        'actionModal.deleteWarning': 'يمكنك فقط حذف المهام التي لم تبدأ بعد (قيد الانتظار). إذا كانت المهمة قيد التنفيذ، سيفشل الحذف بما في ذلك التحقق من جانب الخادم.',
        'actionModal.processing': 'جاري المعالجة...',
        'actionModal.confirm': 'تأكيد',

        // Celebration
        'celebration.test': '🎉 تجربة الاحتفال',
        'celebration.header': 'يا سلام 🏆',
        'celebration.title1': 'أداء',
        'celebration.title2': 'أسطوري',
        'celebration.testMessage': 'المستخدم التجريبي يحلق في السماء! 🚀',

        // Create User Modal
        'userModal.title': 'إضافة مستخدم جديد',
        'userModal.fullName': 'الاسم الكامل',
        'userModal.username': 'اسم المستخدم',
        'userModal.password': 'كلمة المرور',
        'userModal.role': 'الدور',
        'userModal.dailyTarget': 'الهدف اليومي',
        'userModal.department': 'القسم',
        'userModal.placeholder.name': 'فلان الفلاني',
        'userModal.placeholder.username': 'example.user',
        'userModal.placeholder.password': 'أدخل كلمة المرور...',
        'userModal.none': 'لا يوجد',
        'userModal.createError': 'فشل إنشاء المستخدم',
        'userModal.creating': 'جاري الإنشاء...',
        'userModal.createUser': 'إنشاء مستخدم',

        // User Management
        'users.addUser': 'إضافة مستخدم',
        'users.table.user': 'المستخدم',
        'users.table.role': 'الدور',
        'users.table.department': 'القسم',
        'users.table.credentials': 'بيانات الدخول',
        'users.table.target': 'الهدف',
        'users.table.actions': 'إجراءات',
        'users.noUsers': 'لم يتم العثور على مستخدمين.',
        'users.editTitle': 'تعديل المستخدم',
        'users.deleteTitle': 'حذف المستخدم؟',
        'users.deleteConfirm': 'هل أنت متأكد أنك تريد حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.',
        'users.action.edit': 'تعديل المستخدم',
        'users.action.delete': 'حذف المستخدم',
        'users.action.deleting': 'جاري الحذف...',
        'users.action.updateError': 'فشل تحديث المستخدم',
        'users.action.deleteError': 'فشل حذف المستخدم',

        // Global Search
        'search.placeholder': 'اكتب للبحث عن المهام أو المستخدمين...',
        'search.noResults': 'لم يتم العثور على نتائج لـ',
        'search.startTyping': 'ابدأ الكتابة للبحث...',
        'search.proTip': 'نصيحة: ابحث عبر المعرف مباشرة',

        // Leave Requests
        'leave.title': 'طلبات الإجازة',
        'leave.noPending': 'لا توجد طلبات معلقة.',
        'leave.hours': 'ساعات',
        'leave.days': 'أيام',
        'leave.approve': 'موافقة',
        'leave.decline': 'رفض',
        'leave.processError': 'فشل معالجة الطلب',

        // Analytics
        'analytics.title': 'تحليلات الأداء',
        'analytics.subtitle': 'تابع تقدم الفريق ومعايير الجودة',
        'analytics.topPerformer': 'الأفضل أداءً',
        'analytics.tasksCompleted': 'مهام مكتملة',
        'analytics.totalTasks': 'إجمالي المهام',
        'analytics.pendingReview': 'قيد المراجعة',
        'analytics.completionChart': 'اكتمال المهام الأسبوعي',
        'analytics.statusChart': 'توزيع حالات المهام',
        'analytics.detailedPerformance': 'أداء الأعضاء بالتفصيل',
        'analytics.targetInfo': 'الهدف: يومي (محدد من المستخدم) | أسبوعي (x5)',
        'analytics.table.member': 'العضو',
        'analytics.table.completedToday': 'مكتمل (اليوم)',
        'analytics.table.targetDaily': 'الهدف (يومي)',
        'analytics.table.completedWeek': 'مكتمل (أسبوع)',
        'analytics.table.targetWeekly': 'الهدف (أسبوعي)',
        'analytics.table.status': 'الحالة',
        'analytics.status.overachieving': 'يتجاوز التوقعات',
        'analytics.status.onTrack': 'على المسار',
        'analytics.modal.history': 'سجل المهام والتقارير',
        'analytics.modal.noTasks': 'لم يتم العثور على مهام لهذا العضو.',
        'analytics.modal.viewWork': 'عرض العمل',
        'analytics.range.daily': 'يومي',
        'analytics.range.weekly': 'أسبوعي',
        'analytics.range.monthly': 'شهري',

        // Header
        'header.celebrations': 'الاحتفالات',

        // Performance
        'performance.title': 'الزخم الأسبوعي',
        'performance.subtitle': 'أداؤك خلال آخر 7 أيام',
        'performance.tasksDone': 'مهام منجزة',
        'performance.streak': 'أيام متتالية!',
        'performance.tooltip': 'مهام',
        'performance.motivation.crushing': 'أنت تحطم أهدافك! 🚀',
        'performance.motivation.great': 'وتيرة رائعة! استمر. 💪',
        'performance.motivation.good': 'حافظ على الاستمرارية، يمكنك فعلها! ✨',

        // Reports
        'reports.title': 'تقرير الأداء',
        'reports.exportPdf': 'تصدير PDF',
        'reports.dailyGoal': 'الهدف اليومي',
        'reports.tasksSuffix': 'مهام',
        'reports.targetMet': 'تحقق الهدف!',
        'reports.keepGoing': 'استمر! هناك المزيد.',
        'reports.finished': 'منتهي',
        'reports.accepted': 'تم قبوله',
        'reports.rate': 'المعدل',
        'reports.editsNeeded': 'تعديلات مطلوبة',
        'reports.taskLog': 'سجل المهام',
        'reports.records': 'سجلات',
        'reports.noTasks': 'لم يتم العثور على مهام لهذه الفترة.',
        'reports.table.title': 'عنوان المهمة',
        'reports.table.date': 'التاريخ',
        'reports.table.status': 'الحالة',
        'reports.table.duration': 'المدة',
        'reports.table.link': 'الرابط',
        'reports.viewWork': 'عرض العمل',

        // Profile
        'profile.general': 'عام',
        'profile.permissions': 'أذونات',
        'profile.vacations': 'إجازات',
        'profile.target': 'الهدف',
        'profile.thisMonth': 'هذا الشهر',
        'profile.tasksPerDay': 'مهام / يوم',
        'profile.today': 'اليوم',
        'profile.thisWeek': 'هذا الأسبوع',
        'profile.completedTasks': 'مهام مكتملة',
        'profile.totalPerformance': 'الإنجاز الكلي',
        'profile.historyTitle': 'سجل الأداء (آخر 7 أيام)',

        // Leaves Page
        'leaves.pageTitle': 'الإجازات والأذونات',
        'leaves.pageSubtitle': 'إدارة إجازاتك وعرض أرصدتك.',
        'leaves.card.permissions': 'أذونات (شهري)',
        'leaves.card.casual': 'عارضة (سنوي)',
        'leaves.card.annual': 'سنوية (سنوي)',
        'leaves.card.usedSuffix': 'مستخدم',
        'leaves.card.maxHours': '4 ساعات كحد أقصى لكل إذن',
        'leaves.form.title': 'تقديم طلب إجازة',
        'leaves.type.permission': 'إذن',
        'leaves.type.vacation': 'إجازة',
        'leaves.vacationType': 'نوع الإجازة',
        'leaves.type.casual': 'عارضة',
        'leaves.type.annual': 'سنوية',
        'leaves.startDate': 'تاريخ البدء',
        'leaves.endDate': 'تاريخ الانتهاء',
        'leaves.date': 'التاريخ',
        'leaves.hours': 'الساعات',
        'leaves.maxHours': '4 ساعات كحد أقصى',
        'leaves.totalDuration': 'المدة الإجمالية:',
        'leaves.reason': 'السبب',
        'leaves.reasonPlaceholder': 'سبب اختياري...',
        'leaves.submit': 'إرسال الطلب',
        'leaves.processing': 'جاري المعالجة...',
        'leaves.success': 'تم إرسال الطلب بنجاح!',

        // Requests
        'requests.noPending.title': 'لا توجد طلبات معلقة',
        'requests.noPending.subtitle': 'كل شيء على ما يرام! استمتع بالهدوء.',
        'requests.title': 'طلبات الإجازة المعلقة',
        'requests.noDept': 'بدون قسم',
        'requests.approve': 'موافقة',
        'requests.decline': 'رفض',

        // Approved Products
        'products.title': 'المنتجات المعتمدة',
        'products.finalApproved': 'تمت الموافقة النهائية',
        'products.noProducts': 'لا توجد منتجات معتمدة بعد.',

        // Finished Videos
        'videos.title': 'الفيديوهات المنتهية (مراحل المراجعة)',
        'videos.noPending': 'لا توجد فيديوهات قيد المراجعة.',
        'videos.view': 'عرض الفيديو',
        'videos.noComments': 'لا توجد تعليقات بعد.',
        'videos.returnPrompt': 'أدخل سبب الإرجاع:',
        'videos.return': 'إرجاع (طلب تعديلات)',
        'videos.approveManager': 'الموافقة للمدير',
        'videos.approveFinal': 'اعتماد المنتج النهائي',

        // Activity
        'activity.title': 'سجل النشاط',
        'activity.subtitle': 'تتبع سجل إجراءات النظام',
        'activity.searchPlaceholder': 'البحث في السجلات...',
        'activity.table.time': 'الوقت',
        'activity.table.user': 'المستخدم',
        'activity.table.action': 'الإجراء',
        'activity.table.details': 'التفاصيل',
        'activity.noActivity': 'لا يوجد نشاط.',

        // Dashboard Extra
        'dashboard.updateError': 'فشل تحديث حالة المهمة',
        'dashboard.deleteError': 'فشل حذف المهمة',
        'dashboard.noSearchMatches': 'لا توجد مهام تطابق بحثك.',
        'dashboard.noAssigned': 'لا توجد مهام معينة.',
        'dashboard.noReturned': 'لا توجد مهام مرجعة.',

        // Modals
        'modal.createTask': 'إنشاء مهمة جديدة',
        'modal.editTask': 'تعديل المهمة',
        'modal.title': 'العنوان',
        'modal.description': 'الوصف',
        'modal.department': 'القسم',
        'modal.dueDate': 'تاريخ الاستحقاق',
        'modal.assignTo': 'تعيين إلى',
        'modal.cancel': 'إلغاء',
        'modal.save': 'حفظ التغييرات',
        'modal.create': 'إنشاء المهمة',
        'modal.saving': 'جاري الحفظ...',

        // Actions
        'action.start': 'بدء',
        'action.submit': 'إرسال',
        'action.approve': 'موافقة',
        'action.return': 'إرجاع',
        'action.delete': 'حذف',
        'action.edit': 'تعديل',
        'action.create': 'إنشاء مهمة',
        'action.cancel': 'إلغاء',
        'action.save': 'حفظ',

        // Header
        'header.signOut': 'تسجيل الخروج',
        'header.switchToArabic': 'العربية',
        'header.switchToEnglish': 'English',

        // Departments
        'dept.shariiWriting': 'الكتابة الشرعية',
        'dept.contentWriting': 'كتابة المحتوى',
        'dept.aiVideoProduction': 'إنتاج فيديو AI',
        'dept.montage': 'المونتاج',

        // Roles
        'role.member': 'عضو',
        'role.teamLeader': 'قائد فريق',
        'role.manager': 'مدير',
        'role.superAdmin': 'مدير عام',
    }
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>('en')

    // Load saved language preference
    useEffect(() => {
        const saved = localStorage.getItem('language') as Language
        if (saved && (saved === 'en' || saved === 'ar')) {
            setLanguage(saved)
        }
    }, [])

    // Update document direction and save preference
    useEffect(() => {
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
        document.documentElement.lang = language
        localStorage.setItem('language', language)
    }, [language])

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'ar' : 'en')
    }

    const t = (key: string): string => {
        return translations[language][key] || key
    }

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}
