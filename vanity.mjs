// Renders go-import pages for hanzo.ai/inc/<name> -> the Factory's hanzo-inc/<name>.
// names.json lists the modules; the edge redirects hanzo.ai/inc/<name>?go-get=1 to
// raw.githubusercontent.com/hanzoai/vanity/main/inc/<name>.html. Run: node vanity.mjs
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const names = JSON.parse(fs.readFileSync(path.join(here, "names.json"), "utf8"));
const out = path.join(here, "inc");
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) fs.rmSync(path.join(out, f));
for (const name of names) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) throw new Error(`bad name ${name}`);
  const pkg = `hanzo.ai/inc/${name}`;
  const url = `https://factory.hanzo.ai/hanzo-inc/${name}`;
  const clone = `https://git.hanzo.ai/hanzo-inc/${name}`;
  fs.writeFileSync(
    path.join(out, `${name}.html`),
    `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n` +
      `<meta name="go-import" content="${pkg} git ${clone}.git">\n` +
      `<meta name="go-source" content="${pkg} ${url} ${url}/src/branch/main{/dir} ${url}/src/branch/main{/dir}/{file}#L{line}">\n` +
      `<meta http-equiv="refresh" content="0; url=${url}">\n</head>\n` +
      `<body><a href="${url}">${pkg}</a></body>\n</html>\n`,
  );
}
// pub.json maps a public name to the Factory repo that holds it, for modules whose
// repository is not hanzoai/<name>: hanzo.ai/<name> -> git.hanzo.ai/<org>/<repo>.
const pub = JSON.parse(fs.readFileSync(path.join(here, "pub.json"), "utf8"));
const pubOut = path.join(here, "pub");
fs.mkdirSync(pubOut, { recursive: true });
for (const f of fs.readdirSync(pubOut)) fs.rmSync(path.join(pubOut, f));
for (const [name, repo] of Object.entries(pub)) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || !/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repo)) throw new Error(`bad pub ${name}`);
  const mod = `hanzo.ai/${name}`;
  const url = `https://factory.hanzo.ai/${repo}`;
  const clone = `https://git.hanzo.ai/${repo}`;
  fs.writeFileSync(
    path.join(pubOut, `${name}.html`),
    `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n` +
      `<meta name="go-import" content="${mod} git ${clone}.git">\n` +
      `<meta name="go-source" content="${mod} ${url} ${url}/src/branch/main{/dir} ${url}/src/branch/main{/dir}/{file}#L{line}">\n` +
      `<meta http-equiv="refresh" content="0; url=${url}">\n</head>\n` +
      `<body><a href="${url}">${mod}</a></body>\n</html>\n`,
  );
}
console.log(`${names.length} inc pages, ${Object.keys(pub).length} pub pages`);
