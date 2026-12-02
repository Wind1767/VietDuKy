/* Gộp + nén style.css, components.css, form-controls.css thành public/css/base*.min.css (giữ đúng thứ tự cascade của từng nhóm trang) (chạy tự động trước deploy). */
import { readFileSync, writeFileSync } from 'node:fs';

const BUNDLES = {
	'base.min.css': ['style', 'components', 'form-controls'],
	'base2.min.css': ['style', 'form-controls', 'components']
};
const min = (s) =>
	s
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/\s+/g, ' ')
		.replace(/\s*([{};,>])\s*/g, '$1')
		.replace(/:\s+/g, ':')
		.replace(/;}/g, '}')
		.trim();

for (const [name, files] of Object.entries(BUNDLES)) {
	const out = files.map((f) => min(readFileSync(`public/css/${f}.css`, 'utf8'))).join('\n');
	writeFileSync(`public/css/${name}`, out);
	console.log(name, out.length, 'bytes');
}

/* Gắn ?v=<hash nội dung> vào link CSS gộp trong các trang HTML để trình duyệt/Cloudflare không giữ bản cũ. */
import { readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
for (const name of Object.keys(BUNDLES)) {
	const v = createHash('sha1').update(readFileSync(`public/css/${name}`)).digest('hex').slice(0, 8);
	const re = new RegExp(`/css/${name.replace(/\./g, '\\.')}(\\?v=[0-9a-f]+)?"`, 'g');
	for (const f of readdirSync('public').filter((x) => x.endsWith('.html'))) {
		const s = readFileSync(`public/${f}`, 'utf8');
		const n = s.replace(re, `/css/${name}?v=${v}"`);
		if (n !== s) {
			writeFileSync(`public/${f}`, n);
		}
	}
}
