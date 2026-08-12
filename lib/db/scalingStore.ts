import {
  SystemQueueJob,
  AICacheEntry,
  FeatureFlag,
  MaintenanceSettings,
  CircuitBreaker,
} from '../types';

let memoryQueueJobs: SystemQueueJob[] = [
  {
    id: 'job-901',
    type: 'FEED',
    priority: 'NORMAL',
    payload: { source: 'TOI Regional RSS' },
    status: 'COMPLETED',
    attempts: 1,
    max_attempts: 3,
    started_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    completed_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 16).toISOString(),
  },
  {
    id: 'job-902',
    type: 'AI',
    priority: 'HIGH',
    payload: { article_id: 'art-101', job_type: 'SUMMARY' },
    status: 'FAILED',
    attempts: 3,
    max_attempts: 3,
    error_message: 'Max retry attempts exceeded: Gateway timeout from upstream LLM provider.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

let memoryAICache: AICacheEntry[] = [];

let memoryFeatureFlags: FeatureFlag[] = [
  { id: 'ff-1', flag_key: 'advanced_ai', name: 'Advanced AI Engine', is_enabled: true, description: 'Enable LLM article drafting, summarization, and tag extraction.' },
  { id: 'ff-2', flag_key: 'story_intelligence', name: 'Story Intelligence & Fact Checking', is_enabled: true, description: 'Enable multi-source story clustering and evidence verification.' },
  { id: 'ff-3', flag_key: 'multilingual_translations', name: 'Multilingual Content Engine', is_enabled: true, description: 'Enable translation matrix for Hindi, Marathi, and RTL Urdu.' },
  { id: 'ff-4', flag_key: 'social_distribution', name: 'Social Media Distribution Hub', is_enabled: true, description: 'Enable social post generation for Telegram and X.' },
  { id: 'ff-5', flag_key: 'direct_advertising', name: 'Direct Advertising Network', is_enabled: true, description: 'Enable direct sponsor campaigns and fallback cascade.' },
];

let memoryMaintenance: MaintenanceSettings = {
  id: 'main-1',
  is_enabled: false,
  message: 'Palghar Khabar is currently undergoing scheduled maintenance. Please check back shortly.',
  allow_admin_access: true,
  updated_at: new Date().toISOString(),
};

let memoryCircuitBreakers: CircuitBreaker[] = [
  { id: 'cb-1', service_name: 'OPENAI', failure_count: 0, status: 'CLOSED', updated_at: new Date().toISOString() },
  { id: 'cb-2', service_name: 'GEMINI', failure_count: 0, status: 'CLOSED', updated_at: new Date().toISOString() },
  { id: 'cb-3', service_name: 'RSS_INGESTION', failure_count: 0, status: 'CLOSED', updated_at: new Date().toISOString() },
  { id: 'cb-4', service_name: 'TELEGRAM', failure_count: 0, status: 'CLOSED', updated_at: new Date().toISOString() },
];

/**
 * Section 18: Content Hashing Algorithm (SHA-256 simulation for client/server)
 */
export function calculateContentHash(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash-${Math.abs(hash).toString(16)}`;
}

/**
 * Section 16 & 17: AI Deduplication & Caching
 */
export async function getAICache(contentHash: string, jobType: string): Promise<any | null> {
  const match = memoryAICache.find((c) => c.content_hash === contentHash && c.job_type === jobType);
  return match ? match.result_json : null;
}

export async function saveAICache(contentHash: string, jobType: string, result: any): Promise<void> {
  memoryAICache.push({
    id: `cache-${Date.now()}`,
    content_hash: contentHash,
    job_type: jobType,
    result_json: result,
    created_at: new Date().toISOString(),
  });
}

/**
 * Section 3, 5, 6, 8: Queue Engine & Dead Letter Queue
 */
export async function getQueueJobs(): Promise<SystemQueueJob[]> {
  return memoryQueueJobs;
}

export async function getDeadLetterJobs(): Promise<SystemQueueJob[]> {
  return memoryQueueJobs.filter((j) => j.status === 'FAILED' && j.attempts >= j.max_attempts);
}

export async function retryDeadLetterJob(jobId: string): Promise<SystemQueueJob | null> {
  const match = memoryQueueJobs.find((j) => j.id === jobId);
  if (match) {
    match.status = 'QUEUED';
    match.attempts = 0;
    match.error_message = undefined;
    match.updated_at = new Date().toISOString();
    return match;
  }
  return null;
}

/**
 * Section 54: Feature Flags Engine
 */
export async function getFeatureFlags(): Promise<FeatureFlag[]> {
  return memoryFeatureFlags;
}

export async function toggleFeatureFlag(flagKey: string, isEnabled: boolean): Promise<FeatureFlag | null> {
  const match = memoryFeatureFlags.find((f) => f.flag_key === flagKey);
  if (match) {
    match.is_enabled = isEnabled;
    return match;
  }
  return null;
}

/**
 * Section 55: Maintenance Mode Manager
 */
export async function getMaintenanceSettings(): Promise<MaintenanceSettings> {
  return memoryMaintenance;
}

export async function updateMaintenanceSettings(settings: Partial<MaintenanceSettings>): Promise<MaintenanceSettings> {
  memoryMaintenance = {
    ...memoryMaintenance,
    ...settings,
    updated_at: new Date().toISOString(),
  };
  return memoryMaintenance;
}

/**
 * Section 57: Circuit Breakers
 */
export async function getCircuitBreakers(): Promise<CircuitBreaker[]> {
  return memoryCircuitBreakers;
}

export async function recordServiceFailure(serviceName: string): Promise<CircuitBreaker | null> {
  const match = memoryCircuitBreakers.find((cb) => cb.service_name === serviceName);
  if (match) {
    match.failure_count += 1;
    match.last_failure_at = new Date().toISOString();
    if (match.failure_count >= 5) {
      match.status = 'OPEN';
      match.cooldown_until = new Date(Date.now() + 1000 * 60 * 5).toISOString(); // 5 min cooldown
    }
    match.updated_at = new Date().toISOString();
    return match;
  }
  return null;
}

export async function recordServiceSuccess(serviceName: string): Promise<CircuitBreaker | null> {
  const match = memoryCircuitBreakers.find((cb) => cb.service_name === serviceName);
  if (match) {
    match.failure_count = 0;
    match.status = 'CLOSED';
    match.cooldown_until = undefined;
    match.updated_at = new Date().toISOString();
    return match;
  }
  return null;
}
