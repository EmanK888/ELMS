import { Routes } from '@angular/router';
import { userAccessGuard } from './guards/user-access.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () =>
            import('./pages/auth/login/login').then(m => m.Login)
    },
    {
        path: 'register',
        loadComponent: () =>
            import('./pages/auth/register/register').then(m => m.Register)
    },
    {
        path: 'pending',
        loadComponent: () =>
            import('./pages/auth/pending/pending').then(m => m.Pending),
        canActivate: [userAccessGuard],
        data: { statuses: ['pending'] }
    },
    {
        path: 'admin',
        loadComponent: () =>
            import('./pages/admin/dashboard/dashboard').then(m => m.Dashboard),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },
    {
        path: 'admin/users',
        loadComponent: () =>
            import('./pages/admin/users/users').then(m => m.Users),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },
    {
        path: 'instructor/my-courses',
        loadComponent: () =>
            import('./course-management/my-coureses/my-coureses')
                .then(m => m.MyCoureses),
        canActivate: [userAccessGuard],
        data: {
            roles: ['instructor'],
            statuses: ['active']
        }
    },

    {
        path: 'admin/courses',
        loadComponent: () =>
            import('./course-management/admin-courses/admin-courses')
                .then(m => m.AdminCourses),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },

    // ===== P3: Enrollment, Student Courses & Assignments (start) =====
    {
        path: 'admin/enrollments',
        loadComponent: () =>
            import('./enrollment-management/admin-enrollment/admin-enrollment')
                .then(m => m.AdminEnrollment),
        canActivate: [userAccessGuard],
        data: {
            roles: ['admin'],
            statuses: ['active']
        }
    },
    {
        path: 'student/courses',
        loadComponent: () =>
            import('./enrollment-management/student-courses/student-courses')
                .then(m => m.StudentCourses),
        canActivate: [userAccessGuard],
        data: {
            roles: ['student'],
            statuses: ['active']
        }
    },
    {
        path: 'student/courses/:courseId',
        loadComponent: () =>
            import('./enrollment-management/course-details/course-details')
                .then(m => m.CourseDetails),
        canActivate: [userAccessGuard],
        data: {
            roles: ['student'],
            statuses: ['active']
        }
    },
    {
        path: 'instructor/assignments',
        loadComponent: () =>
            import('./assignment-management/instructor-assignments/instructor-assignments')
                .then(m => m.InstructorAssignments),
        canActivate: [userAccessGuard],
        data: {
            roles: ['instructor'],
            statuses: ['active']
        }
    },
    // ===== P3 (end) =====
    // ===== P4: Submissions & Grading (start) =====
    {
        path: 'student/my-assignments',
        loadComponent: () =>
            import('./submission-management/student-assignments/student-assignments')
                .then(m => m.StudentAssignments),
        canActivate: [userAccessGuard],
        data: {
            roles: ['student'],
            statuses: ['active']
        }
    },
    {
        path: 'instructor/grading',
        loadComponent: () =>
            import('./submission-management/instructor-grading/instructor-grading')
                .then(m => m.InstructorGrading),
        canActivate: [userAccessGuard],
        data: {
            roles: ['instructor'],
            statuses: ['active']
        }
    },

    // ===== P4 (end) =====





    {
        path: '**',
        redirectTo: 'login'
    },
];