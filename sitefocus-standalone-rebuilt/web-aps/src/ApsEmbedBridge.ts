export interface HostProjectContext {
  projectId: string;
  projectName: string;
  hostPlatform: 'autodesk_acc';
}

export function readHostContextFromUrl(): HostProjectContext | null {
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('project_id');
  if (!projectId) return null;
  return {
    projectId,
    projectName: params.get('project_name') || 'Active Site',
    hostPlatform: 'autodesk_acc',
  };
}
