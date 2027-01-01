/**
 * Sube los recaps de una carpeta al bucket privado de Supabase.
 * Uso: npm run recaps:upload -- <carpeta con 2026.mp4, 2026.webp...>
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { supabaseAdmin } from "../../infrastructure/supabase/client.js";
import { RECAPS_BUCKET } from "./recaps.service.js";

const CONTENT_TYPES: Record<string, string> = { mp4: "video/mp4", webp: "image/webp" };

async function main() {
  const folder = process.argv[2];
  if (!folder) throw new Error("Indica la carpeta: npm run recaps:upload -- <carpeta>");
  const files = (await readdir(folder)).filter((name) => /^\d{4}\.(mp4|webp)$/.test(name));
  if (files.length === 0) throw new Error("No hay archivos con el formato 2026.mp4 o 2026.webp.");

  const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets();
  if (listError) throw listError;
  const bucket = buckets.find(({ name }) => name === RECAPS_BUCKET);
  if (bucket?.public) throw new Error(`El bucket "${RECAPS_BUCKET}" es público; hazlo privado antes de subir.`);
  if (!bucket) {
    const { error } = await supabaseAdmin.storage.createBucket(RECAPS_BUCKET, { public: false });
    if (error) throw error;
  }

  for (const name of files) {
    const { error } = await supabaseAdmin.storage
      .from(RECAPS_BUCKET)
      .upload(name, await readFile(join(folder, name)), {
        contentType: CONTENT_TYPES[name.split(".")[1]!],
        upsert: true,
      });
    if (error) throw error;
    console.log(`Subido: ${name}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
