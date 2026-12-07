import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../public/data/formasi2026.json');
const EVENT_ID = '01a1f6d0-b9de-7098-8ffc-ea929f5ad285'; // Seleksi CASN Nasional 2026

async function main() {
  console.log('Fetching official CASN 2026 formations from SSCASN BKN public API...');
  const res = await fetch(`https://api-rekrutmen.bkn.go.id/portal/api/spf/${EVENT_ID}`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching SSCASN formations`);
  }
  const json = await res.json();
  const rawList = json.data || [];
  if (!Array.isArray(rawList) || rawList.length < 1000) {
    throw new Error(`Unexpected formation count (${rawList.length}); aborting overwrite.`);
  }
  console.log(`Fetched ${rawList.length} raw formations.`);

  const reqDict = {};
  const reqIdToIndex = new Map();
  let reqCounter = 0;

  const items = rawList.map((r) => {
    const reqRefs = (r.persyaratan || []).map((p) => {
      const key = `${p.mandatory ? 1 : 0}|${(p.nama || '').trim()}`;
      if (!reqIdToIndex.has(key)) {
        const idx = reqCounter++;
        reqIdToIndex.set(key, idx);
        reqDict[idx] = {
          nama: (p.nama || '').trim(),
          mandatory: Boolean(p.mandatory),
        };
      }
      return reqIdToIndex.get(key);
    });

    return {
      id: r.id,
      jabatan: r.nama_jabatan,
      instansi: r.instansi,
      penempatan: r.lokasi_formasi,
      pengadaan: r.nama_event,
      tipe: r.jenis_pengadaan,
      jenisFormasi: r.jenis_formasi,
      kebutuhan: r.jumlah,
      usiaMin: r.usia_min,
      usiaMax: r.usia_max,
      gajiMin: r.penghasilan_min,
      gajiMax: r.penghasilan_max,
      pendidikan: r.nama_pendidikan || '',
      groupPendidikan: r.group_pendidikan || '',
      deskripsi: r.jobdesc || '',
      reqRefs,
    };
  });

  const payload = {
    source: 'https://sscasn.bkn.go.id/daftar-formasi/',
    eventId: EVENT_ID,
    fetchedAt: new Date().toISOString(),
    total: items.length,
    reqDict,
    items,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
  const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(`Saved ${items.length} formations & ${reqCounter} unique requirements to public/data/formasi2026.json (${sizeMB} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
