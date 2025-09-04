import xlsx from 'xlsx';
import prisma from '../src/prisma.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// const filePath = '../../data/Tiền cầu lông.xlsx'; // uploaded file from your session
const filePath = path.join(__dirname, '../../data/Tiền cầu lông.xlsx'); // uploaded file from your session
console.log('Reading', filePath);

function parseNumber(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/[.,\s\u00A0currencyVNĐ₫₫]/g, '').replace(/[^0-9-]/g, '');
  if (s === '' || isNaN(Number(s))) return null;
  return Number(s);
}

function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  const d = new Date(v);
  if (isNaN(d)) return null;
  return d;
}

async function run() {
  const wb = xlsx.readFile(filePath);
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const json = xlsx.utils.sheet_to_json(ws, { defval: null });

  console.log('Found rows:', json.length);
  let imported = 0;
  for (const row of json) {
    const u = parseNumber(row['u']);
    const ngay = parseDate(row['Ngày']);
    const tien_nguoi = parseNumber(row['tiền /người']);
    const chua_tra_raw = row['chưa trả'];
    const chua_tra = !!chua_tra_raw;
    const tien_an = parseNumber(row['tiền ăn']);
    const momo = parseNumber(row['momo']);
    const ocb = parseNumber(row['OCB']);

    try {
      await prisma.kinhPhi.create({
        data: { u, ngay, tien_nguoi, chua_tra, tien_an, momo, ocb }
      });
      imported++;
    } catch (e) {
      console.error('Error inserting row', e);
    }
  }

  console.log('Imported:', imported);
  await prisma.$disconnect();
}

run().catch(e => { console.error(e); prisma.$disconnect(); process.exit(1); });
