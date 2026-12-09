# Page runtime (`pokki.use`)

HTML in an `app` pokki, a canvas HTML node or an HTML slide can keep data and talk to other viewers. Canvas nodes and slides get their own storage keys and room, so two nodes never share state by accident. `pokki.use(name)` resolves to `null` for a capability the page or browser cannot use, so always handle that.

## kv: shared storage

```js
const kv = await pokki.use('kv');        // anyone with the link can read; writers are commenters and up
await kv.set('votes', { yes: 3 });       // JSON values up to 16 KB, keys up to 128 characters, 1000 keys
const votes = await kv.get('votes');     // null when missing
await kv.list(); await kv.delete('votes');
```

## user

```js
const me = await (await pokki.use('user')).get();   // { signedIn, name, role: 'editor' | 'viewer' }
```

## room: live messages

```js
const room = await pokki.use('room');
room.onMessage((payload, from) => {});   // nothing is stored; payloads up to 8 KB
await room.send({ type: 'cursor', x: 10 });
```

## db: rows with per-person rules

```js
const signups = (await pokki.use('db')).collection('signups');
await signups.insert({ name: 'Ana', slot: 'mon' });             // { id, author, authorId, data, createdAt }
const { rows, next } = await signups.list({ where: { slot: 'mon' }, limit: 50 });   // next: pass as {after}
await signups.update(id, { name: 'Ana B' });                    // your own rows, unless you can edit
await signups.delete(id);
```

Default rules: anyone reads, signed-in people write their own rows. The owner sets rules per collection:

```sh
pokki db <id> --rules '{"votes":{"read":"owner","write":"signed-in"}}'
pokki db <id> votes                    # read rows as a table
```

Read: `anyone`, `signed-in`, `owner`. Write: `anyone`, `signed-in`, `own`, `owner`.

## assets, downloads, comments

```js
const assets = await pokki.use('assets');       // editors; signed-in viewers when the owner turned uploads on
const { url } = await assets.upload(file);      // counts against the owner's storage
await (await pokki.use('downloads')).save('report.csv', csvText, 'text/csv');
const comments = await pokki.use('comments');   // the pokki's threads, as the viewer
await comments.post('Looks good');              // also list(), reply(commentId, body)
```

The sandbox frame refuses ordinary downloads, so use `downloads`.

## Speech and AI

```js
const text = await (await pokki.use('dictation'))?.listen();   // speech to text
await (await pokki.use('tts'))?.speak('Saved');                // text to speech
const ai = await pokki.use('ai');                              // only when the owner turned AI on; the owner's credits
```

Owner switches: `pokki access <id> --ai on`, `--uploads on`.

## Rules of thumb

- **Never store secrets** in kv or db: anyone with the link can read kv.
- Treat every value you read as untrusted input; escape before inserting into HTML.
- State that must survive belongs in `db` or `kv`, not in `localStorage`.
- The page runs in a sandbox without `allow-same-origin` on a separate origin, under a strict CSP: no access to the Pokki session.
