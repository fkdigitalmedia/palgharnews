export interface AuditEventParams {
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, any>;
}

export async function logAuditEvent(params: AuditEventParams): Promise<void> {
  console.log(`[AUDIT LOG] Action: ${params.action} | Entity: ${params.entityType} | ID: ${params.entityId || 'N/A'}`);
}
