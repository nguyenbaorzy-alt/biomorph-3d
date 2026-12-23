import fs from 'node:fs';
import path from 'node:path';

const repoContentDir = path.resolve(
  '.agents/skills/anatomy-3d-atlas/repos/vet-atlas/content'
);
const outPath = path.resolve('public/models/vet/vet-catalog.json');

const speciesIds = ['dog', 'cat', 'cow', 'horse'];

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function parseMdxTitleAndLead(mdxPath) {
  if (!fs.existsSync(mdxPath)) return { title: null, lead: '' };
  const raw = fs.readFileSync(mdxPath, 'utf8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) return { title: null, lead: '' };
  const fm = fmMatch[1];
  const body = fmMatch[2];
  const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m);
  const cleanBody = body
    .replace(/^#.*$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .trim();
  const firstPara = cleanBody.split(/\r?\n\r?\n/)[0]?.replace(/\r?\n/g, ' ').trim() ?? '';
  return {
    title: titleMatch ? titleMatch[1] : null,
    lead: firstPara.slice(0, 420),
  };
}

const pathologiesMap = {};
const pathDir = path.join(repoContentDir, 'pathologies');
if (fs.existsSync(pathDir)) {
  for (const slug of fs.readdirSync(pathDir)) {
    const metaFile = path.join(pathDir, slug, 'meta.json');
    if (!fs.existsSync(metaFile)) continue;
    const meta = readJson(metaFile);
    const mdx = parseMdxTitleAndLead(path.join(pathDir, slug, 'en.mdx'));
    pathologiesMap[meta.id ?? slug] = {
      id: meta.id ?? slug,
      title: mdx.title ?? slug,
      summary: mdx.lead,
    };
  }
}

const catalog = { species: {} };

for (const sp of speciesIds) {
  const spDir = path.join(repoContentDir, 'species', sp);
  const spMeta = readJson(path.join(spDir, 'species.json'));

  const systems = {};
  const sysDir = path.join(spDir, 'systems');
  for (const f of fs.readdirSync(sysDir)) {
    if (!f.endsWith('.json')) continue;
    const sys = readJson(path.join(sysDir, f));
    systems[sys.slug] = {
      id: sys.id,
      slug: sys.slug,
      nameEn: sys.name?.en ?? sys.slug,
      color: sys.color,
      material: sys.material,
      order: sys.order ?? 0,
      modelUrl: `/models/vet/${sp}/${sys.slug}.glb`,
    };
  }

  const structures = [];
  const structDir = path.join(spDir, 'structures');
  for (const slug of fs.readdirSync(structDir)) {
    const metaFile = path.join(structDir, slug, 'meta.json');
    if (!fs.existsSync(metaFile)) continue;
    const meta = readJson(metaFile);
    const mdx = parseMdxTitleAndLead(path.join(structDir, slug, 'en.mdx'));
    const sysSlug = String(meta.system ?? '').split('.')[1] ?? 'skeletal';

    structures.push({
      id: meta.id,
      slug,
      title: mdx.title ?? slug,
      nav: meta.nav ?? '',
      system: sysSlug,
      region: meta.region ?? '',
      color: meta.color ?? null,
      material: meta.material ?? null,
      meshKeys: (meta.meshes ?? []).map((m) => String(m).replaceAll('.', '_')),
      summary: mdx.lead,
      pathologies: (meta.pathologies ?? [])
        .map((pid) => pathologiesMap[pid]?.title ?? pid)
        .slice(0, 6),
    });
  }

  catalog.species[sp] = {
    id: spMeta.id,
    binomial: spMeta.binomial ?? '',
    nameEn: spMeta.name?.en ?? sp,
    systems,
    structures,
  };
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(catalog));
console.log(
  'Generated vet-catalog.json:',
  Object.entries(catalog.species)
    .map(([k, v]) => `${k}=${v.structures.length} structures`)
    .join(', ')
);
