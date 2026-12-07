#!/usr/bin/env node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { ArtifactTypeSchema, type ArtifactType, type HtmlViewport, rowColToA1 } from '@afa/shared';

interface AfaConfig {
  url: string;
  apiKey?: string;
  tokens: Record<string, { writeToken: string; editSecret?: string }>;
}

const DEFAULT_URL = 'https://artifacts.kedalen.dev';

function getConfigPath(): string {
  if (process.env.AFA_CONFIG_PATH) return process.env.AFA_CONFIG_PATH;
  return path.join(os.homedir(), '.config', 'afa', 'config.json');
}

async function loadConfig(): Promise<AfaConfig> {
  const cfgPath = getConfigPath();
  let stored: Partial<AfaConfig> = {};
  try {
    const raw = await fs.readFile(cfgPath, 'utf8');
    stored = JSON.parse(raw) as Partial<AfaConfig>;
  } catch {
    // ignore missing config
  }
  return {
    url: (process.env.AFA_URL || stored.url || DEFAULT_URL).replace(/\/+$/, ''),
    apiKey: process.env.AFA_API_KEY || stored.apiKey,
    tokens: stored.tokens || {},
  };
}

async function saveConfig(cfg: AfaConfig): Promise<void> {
  const cfgPath = getConfigPath();
  await fs.mkdir(path.dirname(cfgPath), { recursive: true });
  await fs.writeFile(cfgPath, JSON.stringify(cfg, null, 2) + '\n', { mode: 0o600 });
}

function parseFlags(args: string[]) {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function strFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const v = flags[key];
  return typeof v === 'string' ? v : undefined;
}

function numFlag(
  flags: Record<string, string | boolean>,
  key: string,
  fallback: number,
): number {
  const v = strFlag(flags, key);
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Flag --${key} must be a number`);
  return n;
}

function guessMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.pdf': 'application/pdf',
    '.csv': 'text/csv',
    '.json': 'application/json',
    '.txt': 'text/plain',
  };
  return map[ext] || 'application/octet-stream';
}

async function apiJson(
  url: string,
  init: RequestInit,
): Promise<{ status: number; data: Record<string, unknown> }> {
  const res = await fetch(url, init);
  const text = await res.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(String(data.error || `HTTP ${res.status}: ${text}`));
  }
  return { status: res.status, data };
}

function requireWriteToken(
  cfg: AfaConfig,
  id: string,
  flags: Record<string, string | boolean>,
): string {
  const explicit = strFlag(flags, 'token') || process.env.AFA_WRITE_TOKEN;
  if (explicit) return explicit;
  const saved = cfg.tokens[id]?.writeToken;
  if (saved) return saved;
  throw new Error(
    `No writeToken found for ${id}. Pass --token <writeToken> or create via afa.`,
  );
}

function printHelp() {
  console.log(`afa — Artifacts for All CLI

Usage:
  afa config set [--url <url>] [--api-key <key>]
  afa config show
  afa create <canvas|doc|sheet|slides|app|dashboard|review|diagram|media|board|form> --title <title> [--file <jsonOrMdPath>] [--json]
  afa get <id> [--json]
  afa push <id> --file <path> [--title <title>] [--message <msg>]
  afa canvas add-page <id> --title <title> [--x N] [--y N] [--width N] [--height N]
  afa canvas add-html <id> --file <htmlPath> --title <title> [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--viewport desktop|tablet|mobile|custom]
  afa canvas add-markdown <id> (--content <text> | --file <mdPath>) [--title <title>] [--x N] [--y N]
  afa canvas add-artifact <id> --type <type> --title <title> [--file <jsonOrMdPath>] [--link <existingArtifactId>] [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--json]
  afa doc push <id> --file <mdPath> [--append]
  afa sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)
  afa slides add <id> --file <slideJsonPath> [--index N]
  afa app push-file <id> --file <path> [--remote-path <name>] [--lang html|css|js|json|md]
  afa board add-card <id> --title <title> [--column <columnId>] [--priority low|medium|high|urgent] [--assignee <name>]
  afa board move <id> <cardId> <columnId>
  afa form responses <id>
  afa upload <id> <filePath> [--add-node | --add-media] [--title <title>] [--page <pageId>] [--x N] [--y N]
  afa comments <id> [--unresolved] [--json]
  afa reply <id> <commentId> --body <text> [--resolve]
  afa delete <id>
`);
}

async function readArtifactDataFile(type: ArtifactType, filePath: string): Promise<unknown> {
  const raw = await fs.readFile(filePath, 'utf8');
  if (type === 'doc' && filePath.endsWith('.md')) {
    return { markdown: raw };
  }
  return JSON.parse(raw);
}

async function main() {
  const [, , cmd, subcmd, ...rest] = process.argv;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  const cfg = await loadConfig();

  if (cmd === 'config') {
    const { flags } = parseFlags(rest);
    if (subcmd === 'set') {
      const nextUrl = strFlag(flags, 'url');
      const nextKey = strFlag(flags, 'api-key');
      if (nextUrl) cfg.url = nextUrl.replace(/\/+$/, '');
      if (nextKey !== undefined) cfg.apiKey = nextKey;
      await saveConfig(cfg);
      console.log(`Saved config to ${getConfigPath()}`);
      return;
    }
    if (subcmd === 'show') {
      console.log(
        JSON.stringify(
          {
            configPath: getConfigPath(),
            url: cfg.url,
            hasApiKey: Boolean(cfg.apiKey),
            savedArtifactTokens: Object.keys(cfg.tokens).length,
          },
          null,
          2,
        ),
      );
      return;
    }
    throw new Error(`Unknown config subcommand: ${subcmd}`);
  }

  if (cmd === 'create') {
    const type = ArtifactTypeSchema.parse(subcmd) as ArtifactType;
    const { flags } = parseFlags(rest);
    const title = strFlag(flags, 'title') || `Untitled ${type}`;
    const filePath = strFlag(flags, 'file');
    let data: unknown;
    if (filePath) {
      data = await readArtifactDataFile(type, filePath);
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers['X-Factory-Key'] = cfg.apiKey;

    const res = await apiJson(`${cfg.url}/api/v1/artifacts`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type, title, data, author: 'afa-cli' }),
    });

    const id = String(res.data.id);
    cfg.tokens[id] = {
      writeToken: String(res.data.writeToken),
      editSecret: String(res.data.editSecret),
    };
    await saveConfig(cfg);

    if (flags.json) {
      console.log(JSON.stringify(res.data, null, 2));
    } else {
      console.log(`Created ${type}: ${id}`);
      console.log(`View URL: ${res.data.url}`);
      console.log(`Edit URL: ${res.data.editUrl}`);
      console.log(`Write Token saved to ${getConfigPath()}`);
    }
    return;
  }

  if (cmd === 'get') {
    const id = subcmd;
    if (!id) throw new Error('Missing artifact ID');
    const { flags } = parseFlags(rest);
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, { method: 'GET' });
    if (flags.json) {
      console.log(JSON.stringify(res.data, null, 2));
    } else {
      console.log(`${res.data.title} (${res.data.type}) v${res.data.version}`);
      console.log(JSON.stringify(res.data.data, null, 2));
    }
    return;
  }

  if (cmd === 'push') {
    const id = subcmd;
    if (!id) throw new Error('Missing artifact ID');
    const { flags } = parseFlags(rest);
    const filePath = strFlag(flags, 'file');
    if (!filePath) throw new Error('Missing --file <path>');
    const writeToken = requireWriteToken(cfg, id, flags);

    const raw = await fs.readFile(filePath, 'utf8');
    const payloadData = filePath.endsWith('.md') ? { markdown: raw } : JSON.parse(raw);

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Write-Token': writeToken,
      },
      body: JSON.stringify({
        title: strFlag(flags, 'title'),
        data: payloadData,
        message: strFlag(flags, 'message') || `Pushed from ${path.basename(filePath)}`,
        author: 'afa-cli',
      }),
    });
    console.log(`Updated ${id} -> v${res.data.version}`);
    return;
  }

  if (cmd === 'canvas') {
    const action = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Missing artifact ID');
    const writeToken = requireWriteToken(cfg, id, flags);

    if (action === 'add-page') {
      const title = strFlag(flags, 'title') || 'Page';
      const page = {
        id: strFlag(flags, 'id') || `page-${Date.now().toString(36)}`,
        title,
        x: numFlag(flags, 'x', 0),
        y: numFlag(flags, 'y', 0),
        width: numFlag(flags, 'width', 1280),
        height: numFlag(flags, 'height', 840),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ page, author: 'afa-cli' }),
      });
      console.log(JSON.stringify(res.data.page, null, 2));
      return;
    }

    if (action === 'add-html') {
      const filePath = strFlag(flags, 'file');
      if (!filePath) throw new Error('Missing --file <htmlPath>');
      const html = await fs.readFile(filePath, 'utf8');
      const title = strFlag(flags, 'title') || path.basename(filePath);
      const viewport = (strFlag(flags, 'viewport') || 'desktop') as HtmlViewport;
      const defaultDims =
        viewport === 'mobile'
          ? { w: 390, h: 844 }
          : viewport === 'tablet'
            ? { w: 768, h: 1024 }
            : { w: 1280, h: 800 };
      const node = {
        id: strFlag(flags, 'id') || `html-${Date.now().toString(36)}`,
        kind: 'html',
        title,
        html,
        viewport,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 40),
        y: numFlag(flags, 'y', 40),
        width: numFlag(flags, 'width', defaultDims.w),
        height: numFlag(flags, 'height', defaultDims.h),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ node, author: 'afa-cli' }),
      });
      console.log(JSON.stringify(res.data.node, null, 2));
      return;
    }

    if (action === 'add-markdown') {
      const filePath = strFlag(flags, 'file');
      const content = filePath
        ? await fs.readFile(filePath, 'utf8')
        : strFlag(flags, 'content');
      if (content === undefined) throw new Error('Provide --content or --file');
      const node = {
        id: strFlag(flags, 'id') || `md-${Date.now().toString(36)}`,
        kind: 'markdown',
        title: strFlag(flags, 'title') || 'Note',
        content,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 40),
        y: numFlag(flags, 'y', 40),
        width: numFlag(flags, 'width', 360),
        height: numFlag(flags, 'height', 260),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ node, author: 'afa-cli' }),
      });
      console.log(JSON.stringify(res.data.node, null, 2));
      return;
    }

    if (action === 'add-artifact') {
      const typeFlag = strFlag(flags, 'type');
      if (!typeFlag) throw new Error('Missing --type <artifactType>');
      const subType = ArtifactTypeSchema.parse(typeFlag) as ArtifactType;
      const linkId = strFlag(flags, 'link');
      const title = strFlag(flags, 'title') || `Untitled ${subType}`;

      if (linkId) {
        const node = {
          id: strFlag(flags, 'id') || `art-${linkId.slice(0, 8)}`,
          kind: 'artifact',
          artifactId: linkId,
          artifactType: subType,
          title,
          subtitle: strFlag(flags, 'subtitle'),
          pageId: strFlag(flags, 'page'),
          x: numFlag(flags, 'x', 80),
          y: numFlag(flags, 'y', 100),
          width: numFlag(flags, 'width', 620),
          height: numFlag(flags, 'height', 420),
        };
        const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
          body: JSON.stringify({ node, author: 'afa-cli' }),
        });
        console.log(JSON.stringify(res.data.node, null, 2));
        return;
      }

      const filePath = strFlag(flags, 'file');
      const data = filePath ? await readArtifactDataFile(subType, filePath) : undefined;
      const payload: Record<string, unknown> = {
        type: subType,
        title,
        subtitle: strFlag(flags, 'subtitle'),
        data,
        pageId: strFlag(flags, 'page'),
        author: 'afa-cli',
      };
      if (strFlag(flags, 'id')) payload.nodeId = strFlag(flags, 'id');
      if (flags.x !== undefined) payload.x = numFlag(flags, 'x', 80);
      if (flags.y !== undefined) payload.y = numFlag(flags, 'y', 100);
      if (flags.width !== undefined) payload.width = numFlag(flags, 'width', 620);
      if (flags.height !== undefined) payload.height = numFlag(flags, 'height', 420);

      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/sub-artifacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify(payload),
      });
      const child = res.data.child as { id: string; writeToken: string; editSecret: string; url: string; editUrl: string };
      cfg.tokens[child.id] = {
        writeToken: child.writeToken,
        editSecret: child.editSecret,
      };
      await saveConfig(cfg);
      if (flags.json) {
        console.log(JSON.stringify(res.data, null, 2));
      } else {
        console.log(`Added ${subType} sub-artifact ${child.id} to canvas ${id}`);
        console.log(`View URL: ${child.url}`);
        console.log(`Edit URL: ${child.editUrl}`);
      }
      return;
    }

    throw new Error(`Unknown canvas subcommand: ${action}`);
  }

  if (cmd === 'doc') {
    if (subcmd !== 'push') throw new Error(`Unknown doc subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) throw new Error('Usage: afa doc push <id> --file <mdPath> [--append]');
    const writeToken = requireWriteToken(cfg, id, flags);
    const markdown = await fs.readFile(filePath, 'utf8');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/doc/markdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
      body: JSON.stringify({
        markdown,
        mode: flags.append ? 'append' : 'replace',
        author: 'afa-cli',
      }),
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'sheet') {
    if (subcmd !== 'set') throw new Error(`Unknown sheet subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Usage: afa sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)');
    const writeToken = requireWriteToken(cfg, id, flags);
    const sheetName = strFlag(flags, 'sheet') || 'Sheet 1';
    const cellsJson = strFlag(flags, 'cells');
    const csvPath = strFlag(flags, 'csv');

    let cells: Record<string, unknown>;
    if (cellsJson) {
      cells = JSON.parse(cellsJson) as Record<string, unknown>;
    } else if (csvPath) {
      const csvText = await fs.readFile(csvPath, 'utf8');
      cells = {};
      csvText
        .split(/\r?\n/)
        .filter((l) => l.length > 0)
        .forEach((line, r) => {
          line.split(',').forEach((raw, c) => {
            const trimmed = raw.trim();
            if (!trimmed) return;
            const num = Number(trimmed);
            cells[rowColToA1(r, c)] = {
              v: !Number.isNaN(num) && trimmed !== '' ? num : trimmed,
            };
          });
        });
    } else {
      throw new Error('Provide --cells <json> or --csv <csvPath>');
    }

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/sheet/cells`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
      body: JSON.stringify({ sheetName, cells, author: 'afa-cli' }),
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'slides') {
    if (subcmd !== 'add') throw new Error(`Unknown slides subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) throw new Error('Usage: afa slides add <id> --file <slideJsonPath> [--index N]');
    const writeToken = requireWriteToken(cfg, id, flags);
    const slide = JSON.parse(await fs.readFile(filePath, 'utf8'));
    const indexVal = strFlag(flags, 'index');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/slides`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
      body: JSON.stringify({
        slide,
        index: indexVal !== undefined ? Number(indexVal) : undefined,
        author: 'afa-cli',
      }),
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'app') {
    if (subcmd !== 'push-file') throw new Error(`Unknown app subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) {
      throw new Error('Usage: afa app push-file <id> --file <path> [--remote-path <name>]');
    }
    const writeToken = requireWriteToken(cfg, id, flags);
    const content = await fs.readFile(filePath, 'utf8');
    const remotePath = strFlag(flags, 'remote-path') || path.basename(filePath);
    const ext = path.extname(remotePath).toLowerCase();
    const language =
      strFlag(flags, 'lang') ||
      (ext === '.css' ? 'css' : ext === '.js' ? 'js' : ext === '.json' ? 'json' : ext === '.md' ? 'md' : 'html');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/app/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
      body: JSON.stringify({
        file: { path: remotePath, language, content },
        author: 'afa-cli',
      }),
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'board') {
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Missing artifact ID');
    const writeToken = requireWriteToken(cfg, id, flags);
    if (subcmd === 'add-card') {
      const cardTitle = strFlag(flags, 'title');
      if (!cardTitle) throw new Error('Missing --title <title>');
      const card = {
        id: strFlag(flags, 'id') || `card-${Date.now().toString(36)}`,
        columnId: strFlag(flags, 'column') || 'backlog',
        title: cardTitle,
        description: strFlag(flags, 'description'),
        priority: (strFlag(flags, 'priority') || 'medium') as 'low' | 'medium' | 'high' | 'urgent',
        assignee: strFlag(flags, 'assignee'),
        labels: [],
        checklist: [],
        order: 0,
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/board/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ card, author: 'afa-cli' }),
      });
      console.log(JSON.stringify(res.data, null, 2));
      return;
    }
    if (subcmd === 'move') {
      const cardId = positionals[1];
      const columnId = positionals[2];
      if (!cardId || !columnId) throw new Error('Usage: afa board move <id> <cardId> <columnId>');
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/board/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ cardId, columnId, author: 'afa-cli' }),
      });
      console.log(JSON.stringify(res.data, null, 2));
      return;
    }
    throw new Error(`Unknown board subcommand: ${subcmd}`);
  }

  if (cmd === 'form') {
    if (subcmd !== 'responses') throw new Error(`Unknown form subcommand: ${subcmd}`);
    const { positionals } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Usage: afa form responses <id>');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/form/responses`, {
      method: 'GET',
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'upload') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const filePath = positionals[0];
    if (!id || !filePath) throw new Error('Usage: afa upload <id> <filePath>');
    const writeToken = requireWriteToken(cfg, id, flags);

    const bytes = await fs.readFile(filePath);
    const filename = path.basename(filePath);
    const mimeType = guessMimeType(filePath);

    const form = new FormData();
    form.append('file', new Blob([bytes], { type: mimeType }), filename);

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/assets`, {
      method: 'POST',
      headers: { 'X-Write-Token': writeToken },
      body: form,
    });

    if (flags['add-node']) {
      const asset = res.data.asset as { id: string; mimeType: string; filename: string };
      const isVideo = asset.mimeType.startsWith('video/');
      const node = {
        id: `${isVideo ? 'vid' : 'img'}-${Date.now().toString(36)}`,
        kind: isVideo ? 'video' : 'image',
        title: strFlag(flags, 'title') || asset.filename,
        assetId: asset.id,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 60),
        y: numFlag(flags, 'y', 60),
        width: numFlag(flags, 'width', isVideo ? 560 : 420),
        height: numFlag(flags, 'height', isVideo ? 360 : 320),
      };
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ node, author: 'afa-cli' }),
      });
    }

    if (flags['add-media']) {
      const asset = res.data.asset as { id: string; mimeType: string; filename: string };
      const kind = asset.mimeType.startsWith('video/')
        ? 'video'
        : asset.mimeType.startsWith('audio/')
          ? 'audio'
          : 'image';
      const item = {
        id: `media-${Date.now().toString(36)}`,
        title: strFlag(flags, 'title') || asset.filename,
        kind,
        assetId: asset.id,
        version: 'v1',
      };
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/media/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Write-Token': writeToken },
        body: JSON.stringify({ item, setActive: true, author: 'afa-cli' }),
      });
    }

    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'comments') {
    const id = subcmd;
    if (!id) throw new Error('Missing artifact ID');
    const { flags } = parseFlags(rest);
    const q = flags.unresolved ? '?unresolved=1' : '';
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments${q}`, {
      method: 'GET',
    });
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'reply') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const commentId = positionals[0];
    const body = strFlag(flags, 'body');
    if (!id || !commentId || !body) {
      throw new Error('Usage: afa reply <id> <commentId> --body <text> [--resolve]');
    }
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: strFlag(flags, 'author') || 'Agent',
        role: 'agent',
        body,
        parentId: commentId,
      }),
    });
    if (flags.resolve) {
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments/${commentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: true }),
      });
    }
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  if (cmd === 'delete') {
    const id = subcmd;
    if (!id) throw new Error('Missing artifact ID');
    const { flags } = parseFlags(rest);
    const writeToken = requireWriteToken(cfg, id, flags);
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, {
      method: 'DELETE',
      headers: { 'X-Write-Token': writeToken },
    });
    delete cfg.tokens[id];
    await saveConfig(cfg);
    console.log(JSON.stringify(res.data, null, 2));
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main().catch((err) => {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
