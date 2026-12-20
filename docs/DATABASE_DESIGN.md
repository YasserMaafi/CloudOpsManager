<<<<<<< HEAD
# Database Design

## Entities

| Entity | Purpose |
| --- | --- |
| User | Authentication, role, profile, team membership |
| Team | Group of users and owner of projects |
| Project | Infrastructure grouping managed by a team |
| Environment | Deployment environment belonging to a project |
| Server | Registered infrastructure record in a project |
| Application | Software deployment associated with a server and environment |
| Metric | Timestamped CPU/RAM/availability measurement for a server |
| AlertRule | Enabled threshold rule for a server metric |
| Alert | Historical incident snapshot with lifecycle timestamps |

## Relationships

```mermaid
erDiagram
  TEAM ||--o{ USER : members
  TEAM ||--o{ PROJECT : manages
  PROJECT ||--o{ ENVIRONMENT : contains
  PROJECT ||--o{ SERVER : contains
  SERVER ||--o{ APPLICATION : hosts
  ENVIRONMENT ||--o{ APPLICATION : targets
  SERVER ||--o{ METRIC : measures
  SERVER ||--o{ ALERT_RULE : defines
  ALERT_RULE o|--o{ ALERT : creates
  SERVER ||--o{ ALERT : reports
  METRIC o|--o{ ALERT : triggers

  USER {
    uuid id PK
    varchar email UK
    varchar fullName
    enum role
    boolean isActive
    int teamId FK
  }
  TEAM {
    int id PK
    varchar name UK
  }
  PROJECT {
    int id PK
    int teamId FK
  }
  ENVIRONMENT {
    int id PK
    int projectId FK
  }
  SERVER {
    int id PK
    int projectId FK
  }
  APPLICATION {
    int id PK
    int serverId FK
    int environmentId FK
  }
  METRIC {
    int id PK
    int serverId FK
  }
  ALERT_RULE {
    int id PK
    int serverId FK
  }
  ALERT {
    int id PK
    int serverId FK
    int alertRuleId FK
    int metricId FK
  }
```

## Integrity and delete behavior

- Projects require a team. Servers require projects.
- Applications require server and environment records; application creation also verifies that they belong to the same project.
- Metrics belong to servers and are protected where history exists.
- Alerts retain server and rule name snapshots; rule and metric foreign keys use null-on-delete or restricted deletion according to existing migrations.
- The active-alert unique partial index prevents a second ACTIVE or ACKNOWLEDGED incident for the same rule/server pair.
- The six original migrations are preserved. Profile fields are added by `AddUserProfiles1700000006000`.
- `synchronize: false` is used in production.
=======
# Database Design

## Entities

| Entity | Purpose |
| --- | --- |
| User | Authentication, role, profile, team membership |
| Team | Group of users and owner of projects |
| Project | Infrastructure grouping managed by a team |
| Environment | Deployment environment belonging to a project |
| Server | Registered infrastructure record in a project |
| Application | Software deployment associated with a server and environment |
| Metric | Timestamped CPU/RAM/availability measurement for a server |
| AlertRule | Enabled threshold rule for a server metric |
| Alert | Historical incident snapshot with lifecycle timestamps |

## Relationships

```mermaid
erDiagram
  TEAM ||--o{ USER : members
  TEAM ||--o{ PROJECT : manages
  PROJECT ||--o{ ENVIRONMENT : contains
  PROJECT ||--o{ SERVER : contains
  SERVER ||--o{ APPLICATION : hosts
  ENVIRONMENT ||--o{ APPLICATION : targets
  SERVER ||--o{ METRIC : measures
  SERVER ||--o{ ALERT_RULE : defines
  ALERT_RULE o|--o{ ALERT : creates
  SERVER ||--o{ ALERT : reports
  METRIC o|--o{ ALERT : triggers

  USER {
    uuid id PK
    varchar email UK
    varchar fullName
    enum role
    boolean isActive
    int teamId FK
  }
  TEAM {
    int id PK
    varchar name UK
  }
  PROJECT {
    int id PK
    int teamId FK
  }
  ENVIRONMENT {
    int id PK
    int projectId FK
  }
  SERVER {
    int id PK
    int projectId FK
  }
  APPLICATION {
    int id PK
    int serverId FK
    int environmentId FK
  }
  METRIC {
    int id PK
    int serverId FK
  }
  ALERT_RULE {
    int id PK
    int serverId FK
  }
  ALERT {
    int id PK
    int serverId FK
    int alertRuleId FK
    int metricId FK
  }
```

## Integrity and delete behavior

- Projects require a team. Servers require projects.
- Applications require server and environment records; application creation also verifies that they belong to the same project.
- Metrics belong to servers and are protected where history exists.
- Alerts retain server and rule name snapshots; rule and metric foreign keys use null-on-delete or restricted deletion according to existing migrations.
- The active-alert unique partial index prevents a second ACTIVE or ACKNOWLEDGED incident for the same rule/server pair.
- The six original migrations are preserved. Profile fields are added by `AddUserProfiles1700000006000`.
- `synchronize: false` is used in production.
>>>>>>> origin/main
