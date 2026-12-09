# n8n Workflow Automation

```mermaid
sequenceDiagram
  participant UI as Educator UI
  participant API as Express Automation API
  participant n8n as n8n Workflow
  participant Core as Generator/Critic Services
  UI->>API: POST /api/automations/:id/run
  API->>n8n: Signed Webhook (runId)
  n8n->>API: POST /api/internal/automation/runs/:id/generate
  API->>Core: generateAssessment()
  n8n->>API: POST /api/internal/automation/runs/:id/audit
  API->>Core: auditQuestion()
  n8n->>API: POST /api/internal/automation/runs/:id/regenerate
  API->>Core: regenerateQuestion()
  n8n->>API: POST /api/internal/automation/runs/:id/complete
  API->>UI: In-App Notification (Awaiting Human Review)
```

Automations never auto-approve questions, auto-publish assessments, or auto-export answer keys.
