import type {
  ArtifactCanvasNode,
  ArtifactComment,
  ArtifactType,
  ArtifactView,
  AssetMeta,
  CanvasCreateSubArtifactRequest,
  CommentAnchor,
  FormAnswerValue,
  FormResponse,
  VersionSummary,
} from '@afa/shared';

function authHeaders(opts?: {
  factoryKey?: string;
  editSecret?: string | null;
  writeToken?: string | null;
}): HeadersInit {
  const headers: Record<string, string> = {};
  if (opts?.factoryKey) headers['X-Factory-Key'] = opts.factoryKey;
  if (opts?.editSecret) headers['X-Edit-Secret'] = opts.editSecret;
  if (opts?.writeToken) headers['X-Write-Token'] = opts.writeToken;
  return headers;
}

export async function createArtifact(params: {
  type: ArtifactType;
  title: string;
  factoryKey?: string;
}): Promise<{
  id: string;
  url: string;
  editUrl: string;
  writeToken: string;
  editSecret: string;
  artifact: ArtifactView;
}> {
  const res = await fetch('/api/v1/artifacts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders({ factoryKey: params.factoryKey }),
    },
    body: JSON.stringify({
      type: params.type,
      title: params.title,
      author: 'human',
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Failed (${res.status})`);
  }
  return data;
}

export async function getArtifact(
  id: string,
  editSecret?: string | null,
): Promise<ArtifactView> {
  const res = await fetch(`/api/v1/artifacts/${id}`, {
    headers: authHeaders({ editSecret }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Failed (${res.status})`);
  }
  return data;
}

export async function updateArtifact(
  id: string,
  payload: { title?: string; data?: unknown; message?: string },
  editSecret?: string | null,
): Promise<ArtifactView> {
  const res = await fetch(`/api/v1/artifacts/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders({ editSecret }),
    },
    body: JSON.stringify({ ...payload, author: 'human' }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Failed (${res.status})`);
  }
  return data;
}

export async function uploadAsset(
  id: string,
  file: File,
  editSecret?: string | null,
): Promise<{ asset: AssetMeta; assetUrl: string; assetUri: string }> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`/api/v1/artifacts/${id}/assets`, {
    method: 'POST',
    headers: authHeaders({ editSecret }),
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data;
}

export async function listVersions(id: string): Promise<VersionSummary[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/versions`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load versions');
  return data.versions || [];
}

export async function restoreVersion(
  id: string,
  version: number,
  editSecret?: string | null,
): Promise<ArtifactView> {
  const res = await fetch(`/api/v1/artifacts/${id}/versions/${version}/restore`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders({ editSecret }),
    },
    body: JSON.stringify({ author: 'human' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to restore version');
  return data;
}

export async function listComments(id: string): Promise<ArtifactComment[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load comments');
  return data.comments || [];
}

export async function postComment(
  id: string,
  payload: {
    author: string;
    body: string;
    anchor?: CommentAnchor;
    parentId?: string;
  },
): Promise<ArtifactComment> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, role: 'human' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to post comment');
  return data.comment;
}

export async function toggleCommentResolved(
  id: string,
  commentId: string,
  resolved: boolean,
): Promise<ArtifactComment> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments/${commentId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resolved }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update comment');
  return data.comment;
}

export async function listFormResponses(id: string): Promise<FormResponse[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/form/responses`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load responses');
  return data.responses || [];
}

export async function submitFormResponse(
  id: string,
  payload: { respondent: string; answers: Record<string, FormAnswerValue> },
): Promise<{ response: FormResponse; responses: FormResponse[] }> {
  const res = await fetch(`/api/v1/artifacts/${id}/form/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit response');
  return data;
}

export async function clearFormResponses(
  id: string,
  editSecret?: string | null,
): Promise<void> {
  const res = await fetch(`/api/v1/artifacts/${id}/form/responses`, {
    method: 'DELETE',
    headers: authHeaders({ editSecret }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to clear responses');
}

export async function createCanvasSubArtifact(
  canvasId: string,
  payload: CanvasCreateSubArtifactRequest,
  editSecret?: string | null,
): Promise<{
  node: ArtifactCanvasNode;
  child: {
    id: string;
    type: ArtifactType;
    title: string;
    url: string;
    editUrl: string;
    writeToken: string;
    editSecret: string;
  };
  artifact: ArtifactView;
}> {
  const res = await fetch(`/api/v1/artifacts/${canvasId}/canvas/sub-artifacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders({ editSecret }),
    },
    body: JSON.stringify({ ...payload, author: 'human' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
  return data;
}

export async function getCanvasSubSecrets(
  canvasId: string,
  editSecret?: string | null,
): Promise<Record<string, string>> {
  try {
    const res = await fetch(`/api/v1/artifacts/${canvasId}/canvas/sub-secrets`, {
      headers: authHeaders({ editSecret }),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as { secrets?: Record<string, string> };
    return data.secrets || {};
  } catch {
    return {};
  }
}
