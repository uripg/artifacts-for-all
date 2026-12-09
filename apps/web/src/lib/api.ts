import type {
  AccountUsage,
  ArtifactCanvasNode,
  ArtifactComment,
  ArtifactType,
  ArtifactView,
  AskMessage,
  AssetMeta,
  CatalogPlan,
  CanvasCreateSubArtifactRequest,
  CliTokenSummary,
  CommentAnchor,
  FormAnswerValue,
  FormResponse,
  OwnedPokkiSummary,
  UserProfile,
  VersionSummary,
  EditOp,
  Suggestion,
} from '@afa/shared';
import { authClient, oauthPost, oauthSignInSocial } from './authClient.js';
import { setSignedInHint } from './storage.js';

function authHeaders(opts?: {
  editSecret?: string | null;
  writeToken?: string | null;
}): HeadersInit {
  const headers: Record<string, string> = {};
  if (opts?.editSecret) headers['X-Edit-Secret'] = opts.editSecret;
  if (opts?.writeToken) headers['X-Write-Token'] = opts.writeToken;
  return headers;
}

export interface AuthMeResponse {
  user: UserProfile | null;
  usage: AccountUsage | null;
  providers: { google: boolean; github: boolean; cloudflare: boolean; polar: boolean };
}

export async function getMe(): Promise<AuthMeResponse> {
  const res = await fetch('/api/v1/auth/me', { credentials: 'same-origin' });
  if (!res.ok) {
    return { user: null, usage: null, providers: { google: false, github: false, cloudflare: false, polar: false } };
  }
  const me = (await res.json()) as AuthMeResponse;
  setSignedInHint(!!me.user);
  return me;
}

export async function signInWith(
  provider: 'google' | 'github' | 'cloudflare',
  callbackURL = '/',
): Promise<void> {
  // On a page an MCP client sent here, sign-in must carry its authorization request along.
  const res = hasOAuthRequest() ? await oauthSignInSocial(provider, callbackURL) : await authClient.signIn.social({ provider, callbackURL });
  if (res?.error) {
    throw new Error(res.error.message || `${provider} sign-in failed`);
  }
}

export async function logout(): Promise<void> {
  await authClient.signOut();
  setSignedInHint(false);
}

export async function listMyPokkis(): Promise<{
  pokkis: OwnedPokkiSummary[];
  usage: AccountUsage;
}> {
  const res = await fetch('/api/v1/me/pokkis', { credentials: 'same-origin' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
  return data;
}

export async function listCliTokens(): Promise<CliTokenSummary[]> {
  const res = await fetch('/api/v1/auth/tokens', { credentials: 'same-origin' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load CLI tokens');
  return data.tokens || [];
}

export type ConnectedApp = { clientId: string; name: string; host: string | null; scopes: string[]; connectedAt: number; lastUsedAt: number };

export async function listConnectedApps(): Promise<ConnectedApp[]> {
  const res = await fetch('/api/v1/auth/connected-apps', { credentials: 'same-origin' });
  if (!res.ok) return [];
  return ((await res.json()) as { apps: ConnectedApp[] }).apps;
}

export async function revokeConnectedApp(clientId: string): Promise<void> {
  const res = await fetch(`/api/v1/auth/connected-apps/${encodeURIComponent(clientId)}`, { method: 'DELETE', credentials: 'same-origin' });
  if (!res.ok) throw new Error('Failed to disconnect the app');
}

/** True on a page an MCP client's authorization request sent here (it carries a signed query). */
export const hasOAuthRequest = () => new URLSearchParams(window.location.search).has('sig');

/** Public facts about the MCP client asking for access (needs the session the consent page has). */
export async function oauthClientInfo(clientId: string): Promise<{ client_name?: string; client_uri?: string; logo_uri?: string } | null> {
  const res = await fetch(`/api/auth/oauth2/public-client?client_id=${encodeURIComponent(clientId)}`, { credentials: 'same-origin' });
  return res.ok ? ((await res.json()) as { client_name?: string; client_uri?: string; logo_uri?: string }) : null;
}

/** Approve or deny the request on this page; resolves the URL to send the browser to. */
export async function oauthDecide(accept: boolean): Promise<string> {
  const res = await oauthPost<{ url: string }>('/oauth2/consent', { accept });
  if (!res.data?.url) throw new Error(res.error?.message || 'Could not finish the request');
  return res.data.url;
}

/** Resume the authorization request after sign-in; resolves where to go next. */
export async function oauthContinue(): Promise<string> {
  const res = await oauthPost<{ url: string }>('/oauth2/continue', { postLogin: true });
  if (!res.data?.url) throw new Error(res.error?.message || 'Could not continue the request');
  return res.data.url;
}

export async function revokeCliToken(tokenId: string): Promise<void> {
  const res = await fetch(`/api/v1/auth/tokens/${encodeURIComponent(tokenId)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  if (!res.ok) throw new Error('Failed to revoke CLI token');
}

export async function approveDeviceCode(
  userCode: string,
  label?: string,
): Promise<{ ok: boolean; userCode: string; prefix: string }> {
  const res = await fetch('/api/v1/auth/device/approve', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userCode, label }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to authorize device');
  return data;
}

// Plans, prices and benefits as Polar has them (T-055).
export async function listPlans(): Promise<CatalogPlan[]> {
  const res = await fetch('/api/v1/billing/plans', { credentials: 'same-origin' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not load plans');
  return data.plans;
}

export async function createBillingCheckout(productId: string): Promise<string> {
  const res = await fetch('/api/v1/billing/checkout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || 'Could not open checkout');
  return data.url;
}

export async function createBillingPortal(): Promise<string> {
  const res = await authClient.customer.portal({
    redirect: false,
  });
  if (res?.error) {
    throw new Error(res.error.message || 'Failed to open Polar billing portal');
  }
  const url = (res?.data as { url?: string } | undefined)?.url;
  if (!url) {
    throw new Error('Could not open Polar customer portal yet.');
  }
  return url;
}

export async function createArtifact(params: {
  type: ArtifactType;
  title: string;
}): Promise<{
  id: string;
  url: string;
  editUrl: string;
  writeToken: string;
  editSecret: string;
  expiresAt?: number | null;
  artifact: ArtifactView;
}> {
  const res = await fetch('/api/v1/artifacts', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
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

export async function deletePokki(id: string): Promise<void> {
  const res = await fetch(`/api/v1/artifacts/${id}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
}

export async function getArtifact(
  id: string,
  editSecret?: string | null,
): Promise<ArtifactView> {
  const res = await fetch(`/api/v1/artifacts/${id}`, {
    credentials: 'same-origin',
    headers: authHeaders({ editSecret }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error || `Failed (${res.status})`), { code: data.code });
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
    credentials: 'same-origin',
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

/** Structured, all-or-nothing edits (POST /ops); a failed test op answers 400 and changes nothing. */
export async function applyArtifactOps(
  id: string,
  ops: EditOp[],
  editSecret?: string | null,
  message?: string,
): Promise<{ version: number }> {
  const res = await fetch(`/api/v1/artifacts/${id}/ops`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...authHeaders({ editSecret }) },
    body: JSON.stringify({ ops, author: 'human', message }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Failed (${res.status})`), { status: res.status });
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
    credentials: 'same-origin',
    headers: authHeaders({ editSecret }),
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data;
}

export async function getDesignConsumers(id: string): Promise<{ count: number; consumers?: Array<{ id: string; type: ArtifactType; title: string; pin?: number }> }> {
  const res = await fetch(`/api/v1/artifacts/${id}/consumers`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load consumers');
  return data;
}

export async function listSuggestions(id: string): Promise<Suggestion[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/suggestions`, { credentials: 'same-origin' });
  if (!res.ok) return [];
  return ((await res.json()) as { suggestions: Suggestion[] }).suggestions;
}

/** Propose replacing `find` (exact text) with `replace`; an editor accepts or rejects it. */
export async function createSuggestion(id: string, find: string, replace: string, author: string): Promise<void> {
  const res = await fetch(`/api/v1/artifacts/${id}/suggestions`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ find, replace, author }),
  });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || 'Could not suggest this edit');
}

export async function decideSuggestion(id: string, suggestionId: string, action: 'accept' | 'reject', editSecret?: string | null): Promise<void> {
  const res = await fetch(`/api/v1/artifacts/${id}/suggestions/${encodeURIComponent(suggestionId)}/${action}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: editSecret ? { 'X-Edit-Secret': editSecret } : {},
  });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || `Could not ${action} the suggestion`);
}

export type Person = { id: string; name: string };

/** People who can be @-mentioned (owner, grants, workspace members) plus 'agent'; empty without access. */
export async function listPeople(id: string): Promise<Person[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/people`, { credentials: 'same-origin' });
  if (!res.ok) return [];
  return ((await res.json()) as { people: Person[] }).people;
}

/** The "@name" being typed just before the caret, or null. */
export function mentionQuery(text: string, caret: number): string | null {
  const m = /(?:^|\s)@([\p{L}\p{N}._-]*)$/u.exec(text.slice(0, caret));
  return m ? m[1]! : null;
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
    credentials: 'same-origin',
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

export async function askAi(
  id: string,
  args: Record<string, unknown>,
): Promise<{ text: string; credits: { used: number; limit: number } }> {
  const res = await fetch(`/api/v1/artifacts/${id}/ai`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: args.prompt, system: args.system, messages: args.messages }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'AI call failed');
  return data;
}

export async function fetchLiveDataset(
  id: string,
  datasetId: string,
): Promise<{ columns: string[]; rows: Record<string, string | number | boolean | null>[] }> {
  const res = await fetch(`/api/v1/artifacts/${id}/live/${encodeURIComponent(datasetId)}`, { credentials: 'same-origin' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not load live data');
  return data;
}

export async function listComments(id: string): Promise<ArtifactComment[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load comments');
  return data.comments || [];
}

export async function listAsks(id: string): Promise<AskMessage[]> {
  const res = await fetch(`/api/v1/artifacts/${id}/asks`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load asks');
  return data.messages || [];
}

export async function postAsk(
  id: string,
  payload: { body: string; context?: string },
): Promise<{ message: AskMessage; delivery?: 'listener' | 'webhook' | 'none' }> {
  const res = await fetch(`/api/v1/artifacts/${id}/asks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to send ask');
  return data;
}

export async function postComment(
  id: string,
  payload: {
    author: string;
    body: string;
    anchor?: CommentAnchor;
    parentId?: string;
    mentions?: Array<{ id: string; name: string }>;
  },
  editSecret?: string | null,
): Promise<ArtifactComment> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders({ editSecret }) },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to post comment');
  return data.comment;
}

export async function kvRequest(
  id: string,
  method: 'GET' | 'PUT' | 'DELETE',
  opts: { key?: string; value?: unknown } = {},
): Promise<unknown> {
  const query = method === 'GET' && opts.key !== undefined ? `?key=${encodeURIComponent(opts.key)}` : '';
  const res = await fetch(`/api/v1/artifacts/${id}/kv${query}`, {
    method,
    credentials: 'same-origin',
    headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify({ key: opts.key, value: opts.value }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `kv ${method} failed`);
  return data;
}

export interface PokkiAccessSettings {
  requireSignIn: boolean;
  grants: Array<{ email: string; role: 'viewer' | 'commenter' | 'editor'; createdAt: number }>;
}

async function accessFetch<T>(id: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1/artifacts/${id}/access${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Access request failed');
  return data as T;
}

export const getAccess = (id: string) => accessFetch<PokkiAccessSettings>(id, '');
export const addGrant = (id: string, email: string, role: string) =>
  accessFetch(id, '', { method: 'POST', body: JSON.stringify({ email, role }) });
export const removeGrant = (id: string, email: string) =>
  accessFetch(id, `?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
export const setRequireSignIn = (id: string, requireSignIn: boolean) =>
  accessFetch(id, '/settings', { method: 'PUT', body: JSON.stringify({ requireSignIn }) });

export type Listing = 'public' | 'workspace' | null;
export interface ListingSettings {
  listed: Listing;
  description: string | null;
  workspaceId: string | null;
  requireSignIn: boolean;
  owner: boolean;
}
export const getListing = (id: string) => wsFetch<ListingSettings>(`/artifacts/${id}/listing`);
export const setListing = (id: string, body: { listed?: Listing; description?: string | null }) =>
  wsFetch<ListingSettings>(`/artifacts/${id}/listing`, { method: 'PUT', body });

export interface ExplorePokki {
  id: string;
  type: ArtifactType;
  title: string;
  description: string | null;
  version: number;
  listedAt: number;
  author: string | null;
  authorImage: string | null;
  authorHandle: string | null;
  remixes: number;
  featured: boolean;
  url: string;
}
export interface ExploreProfile {
  handle: string;
  name: string;
  image: string | null;
  listed: number;
  remixes: number;
}
export const getProfile = (handle: string) => wsFetch<ExploreProfile>(`/profiles/${encodeURIComponent(handle)}`);
export const listExplore = (opts: { workspace?: string; q?: string; by?: string; kind?: string; sort?: 'popular' | ''; featured?: '1' | ''; before?: number }) => {
  const query = new URLSearchParams(Object.entries(opts).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
  return wsFetch<{ pokkis: ExplorePokki[]; next: number | null }>(`/explore?${query}`);
};
/** Your own copy of a listed pokki; resolves the link that opens it for editing. */
export const remixPokki = (id: string) =>
  wsFetch<{ editUrl: string }>(`/artifacts/${id}/remix`, { method: 'POST', body: {} }).then((d) => d.editUrl);
export const claimHandle = (handle: string) =>
  wsFetch<{ handle: string }>('/me/handle', { method: 'PUT', body: { handle } }).then((d) => d.handle);

export async function rotateEditSecret(id: string): Promise<{ editSecret: string; editUrl: string }> {
  const res = await fetch(`/api/v1/artifacts/${id}/secrets/rotate`, {
    method: 'POST',
    credentials: 'same-origin',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to rotate edit link');
  return data;
}

export async function toggleCommentResolved(
  id: string,
  commentId: string,
  resolved: boolean,
  editSecret?: string | null,
): Promise<ArtifactComment> {
  const res = await fetch(`/api/v1/artifacts/${id}/comments/${commentId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders({ editSecret }) },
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
    credentials: 'same-origin',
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
    credentials: 'same-origin',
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
      credentials: 'same-origin',
      headers: authHeaders({ editSecret }),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as { secrets?: Record<string, string> };
    return data.secrets || {};
  } catch {
    return {};
  }
}

// Workspaces (Team plan)
export type WorkspaceRole = 'owner' | 'editor' | 'commenter' | 'viewer';
export interface WorkspaceSummary {
  id: string;
  name: string;
  seats: number;
  role: WorkspaceRole;
}
export interface WorkspaceMember {
  owner?: boolean;
  email: string;
  role: 'editor' | 'commenter' | 'viewer';
  createdAt: number;
}
export interface WorkspacePokki {
  id: string;
  type: ArtifactType;
  title: string;
  updatedAt: number;
  ownerName: string | null;
  url: string;
}

async function wsFetch<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method: init?.method ?? 'GET',
    credentials: 'same-origin',
    headers: init?.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed (${res.status})`);
  return data as T;
}

export const listWorkspaces = () => wsFetch<{ workspaces: WorkspaceSummary[] }>('/workspaces').then((d) => d.workspaces);
export const createWorkspace = (name: string) => wsFetch<WorkspaceSummary>('/workspaces', { method: 'POST', body: { name } });
export const listWorkspaceMembers = (id: string) =>
  wsFetch<{ members: WorkspaceMember[] }>(`/workspaces/${id}/members`).then((d) => d.members);
export const setWorkspaceMember = (id: string, email: string, role: WorkspaceMember['role']) =>
  wsFetch(`/workspaces/${id}/members`, { method: 'PUT', body: { email, role } });
export const removeWorkspaceMember = (id: string, email: string) =>
  wsFetch(`/workspaces/${id}/members?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
export const listWorkspacePokkis = (id: string) =>
  wsFetch<{ pokkis: WorkspacePokki[] }>(`/workspaces/${id}/pokkis`).then((d) => d.pokkis);
export const startTeamCheckout = (workspaceId: string, seats: number, interval: 'month' | 'year') =>
  wsFetch<{ url: string }>('/billing/team-checkout', { method: 'POST', body: { workspaceId, seats, interval } }).then((d) => d.url);
