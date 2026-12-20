<<<<<<< HEAD
# Role Permission Matrix

| Capability | ADMIN | DEVOPS | VIEWER |
| --- | --- | --- | --- |
| Login/profile/password | Yes | Yes | Yes |
| Manage users and roles | Yes | No | No |
| Deactivate user | Yes, except self and last admin safeguards | No | No |
| Manage teams | Yes | No | Read |
| Manage projects/environments | Yes | No | Read |
| Manage servers | Yes | Yes | Read |
| Manage applications | Yes | Yes | Read |
| Manage alert rules | Yes | Yes | Read |
| Acknowledge/resolve incidents | Yes | Yes | No |
| Read monitoring/dashboard | Yes | Yes | Yes |

Backend authorization does not rely on hidden frontend controls. Protected mutation controllers use `JwtAuthGuard` and `RolesGuard`.

## Current data-scoping limitation

The application has no per-user project or team visibility scope. Authenticated ADMIN, DEVOPS, and VIEWER roles currently receive global dashboard and read model data. This is documented intentionally rather than inventing ownership rules.
=======
# Role Permission Matrix

| Capability | ADMIN | DEVOPS | VIEWER |
| --- | --- | --- | --- |
| Login/profile/password | Yes | Yes | Yes |
| Manage users and roles | Yes | No | No |
| Deactivate user | Yes, except self and last admin safeguards | No | No |
| Manage teams | Yes | No | Read |
| Manage projects/environments | Yes | No | Read |
| Manage servers | Yes | Yes | Read |
| Manage applications | Yes | Yes | Read |
| Manage alert rules | Yes | Yes | Read |
| Acknowledge/resolve incidents | Yes | Yes | No |
| Read monitoring/dashboard | Yes | Yes | Yes |

Backend authorization does not rely on hidden frontend controls. Protected mutation controllers use `JwtAuthGuard` and `RolesGuard`.

## Current data-scoping limitation

The application has no per-user project or team visibility scope. Authenticated ADMIN, DEVOPS, and VIEWER roles currently receive global dashboard and read model data. This is documented intentionally rather than inventing ownership rules.
>>>>>>> origin/main
