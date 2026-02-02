export interface Trigger {
    id?: number;
    trigger_name: string;
    category: string;
    priority: string;
    actionable: string;
    jira_group?: string;
    recommended_action: string;
    team: string;
    department: string;
    responsible_persons: string;
}