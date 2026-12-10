// R2 helpers for the Hearix audio pipeline.
// Usage:
//   cd app && node scripts/r2.mjs list
//   cd app && node scripts/r2.mjs upload <file> <key>
//   cd app && node scripts/r2.mjs publish <file> <itemId>
//   cd app && node scripts/r2.mjs sign <key>
//   cd app && node scripts/r2.mjs create-bucket
//   cd app && node scripts/r2.mjs public
// Reads credentials from app/.env. Never prints the secret key.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  S3Client,
  ListBucketsCommand,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  CreateBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const envPath = resolve(import.meta.dirname, '../.env');
const env = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const bucket = env.R2_BUCKET;
const client = new S3Client({
  region: 'auto',
  endpoint: env.R2_ENDPOINT,
  credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
});

const [command, ...args] = process.argv.slice(2);

function contentTypeFor(key) {
  if (key.endsWith('.wav')) return 'audio/wav';
  if (key.endsWith('.mp3')) return 'audio/mpeg';
  if (key.endsWith('.m4a')) return 'audio/mp4';
  if (key.endsWith('.jpg') || key.endsWith('.jpeg')) return 'image/jpeg';
  if (key.endsWith('.png')) return 'image/png';
  if (key.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

async function put(file, key) {
  const body = readFileSync(resolve(process.cwd(), file));
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentTypeFor(key) }));
  const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  return head.ContentLength ?? body.length;
}

if (command === 'list') {
  const result = await client.send(new ListBucketsCommand({}));
  console.log(JSON.stringify((result.Buckets ?? []).map((b) => ({ name: b.Name, created: b.CreationDate })), null, 2));
} else if (command === 'upload') {
  const [file, key] = args;
  if (!file || !key) throw new Error('usage: upload <file> <key>');
  const bytes = await put(file, key);
  console.log(`uploaded ${key} (${bytes} bytes) to ${bucket}`);
} else if (command === 'publish') {
  // One step for an editor: clip in, catalog line out.
  const [file, itemId] = args;
  if (!file || !itemId) throw new Error('usage: publish <file> <itemId>');
  const ext = (file.match(/\.[a-z0-9]+$/i)?.[0] ?? '.mp3').toLowerCase();
  const key = `audio/${itemId}${ext}`;
  const bytes = await put(file, key);
  console.log(`published ${key} (${bytes} bytes) to ${bucket}`);
  console.log(`catalog entry: audioUrl: 'r2:${key}'`);
} else if (command === 'create-bucket') {
  await client.send(new CreateBucketCommand({ Bucket: bucket }));
  console.log(`created bucket ${bucket}`);
} else if (command === 'public') {
  // Turn on the free r2.dev URL and allow browser playback from any origin.
  const api = `https://api.cloudflare.com/client/v4/accounts/${env.R2_ACCOUNT_ID}/r2/buckets/${bucket}`;
  const headers = { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' };
  const enable = await fetch(`${api}/domains/managed`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ enabled: true }),
  }).then((r) => r.json());
  console.log('managed domain:', JSON.stringify(enable.result ?? enable.errors));
  const cors = await fetch(`${api}/cors`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      rules: [
        {
          allowed: {
            origins: ['*'],
            methods: ['GET', 'HEAD', 'PUT'],
            headers: ['*'],
          },
          exposeHeaders: ['Content-Length', 'Content-Range', 'Accept-Ranges'],
          maxAgeSeconds: 3600,
        },
      ],
    }),
  }).then((r) => r.json());
  console.log('cors:', cors.success ? 'ok' : JSON.stringify(cors.errors));
} else if (command === 'sign') {
  const [key] = args;
  if (!key) throw new Error('usage: sign <key>');
  const url = await getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn: 3600 });
  console.log(url);
} else {
  console.log('usage: list | upload <file> <key> | publish <file> <itemId> | create-bucket | public | sign <key>');
}
