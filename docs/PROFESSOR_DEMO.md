<<<<<<< HEAD
# Professor Demonstration Guide

This scenario uses real API and database workflows. It does not assume fake dashboard data.

1. Start Compose and open the frontend.
2. Sign in as an ADMIN account.
3. Open Users. Create a user and assign DEVOPS or VIEWER.
4. Open Teams. Create a team and assign the new user as a member.
5. Open Projects. Create a project and associate it with the team.
6. Open Environments. Create development, staging, and production environments for the project.
7. Open Servers. Create a server with name, provider, region, CPU, RAM, storage, IP, status, and project.
8. Open Applications. Create an application associated with the server and environment.
9. Open Monitoring and select the server to show persisted simulated CPU/RAM history.
10. Open Alert Rules and create a CPU rule with a low threshold.
11. Wait one monitoring interval; open Alerts to show an automatically created incident.
12. Acknowledge the incident, then resolve it.
13. Open Alerts history and show the preserved incident.
14. Open Dashboard and explain live project/server/application/alert counts and monitoring charts.
15. Open Profile and update profile details or password.
16. Sign in as VIEWER and confirm mutation controls are unavailable or rejected.
17. Optionally run `docker compose ps` and show healthy PostgreSQL, backend, migration, and frontend services.

Expected result: every list reflects PostgreSQL records, incidents follow ACTIVE -> ACKNOWLEDGED -> RESOLVED or ACTIVE -> RESOLVED, and Viewer cannot perform role-protected mutations.
=======
# Professor Demonstration Guide

This scenario uses real API and database workflows. It does not assume fake dashboard data.

1. Start Compose and open the frontend.
2. Sign in as an ADMIN account.
3. Open Users. Create a user and assign DEVOPS or VIEWER.
4. Open Teams. Create a team and assign the new user as a member.
5. Open Projects. Create a project and associate it with the team.
6. Open Environments. Create development, staging, and production environments for the project.
7. Open Servers. Create a server with name, provider, region, CPU, RAM, storage, IP, status, and project.
8. Open Applications. Create an application associated with the server and environment.
9. Open Monitoring and select the server to show persisted simulated CPU/RAM history.
10. Open Alert Rules and create a CPU rule with a low threshold.
11. Wait one monitoring interval; open Alerts to show an automatically created incident.
12. Acknowledge the incident, then resolve it.
13. Open Alerts history and show the preserved incident.
14. Open Dashboard and explain live project/server/application/alert counts and monitoring charts.
15. Open Profile and update profile details or password.
16. Sign in as VIEWER and confirm mutation controls are unavailable or rejected.
17. Optionally run `docker compose ps` and show healthy PostgreSQL, backend, migration, and frontend services.

Expected result: every list reflects PostgreSQL records, incidents follow ACTIVE -> ACKNOWLEDGED -> RESOLVED or ACTIVE -> RESOLVED, and Viewer cannot perform role-protected mutations.
>>>>>>> origin/main
