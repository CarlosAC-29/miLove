import { supabaseAdmin } from "../../infrastructure/supabase/client.js";
import { HttpError } from "../../shared/errors/http-error.js";

/** Bucket privado: los videos son personales y solo se sirven con enlaces temporales. */
export const RECAPS_BUCKET = "recaps";

/** Años visibles. Un año sin `<año>.mp4` en el bucket aparece como pendiente. */
const RECAP_YEARS = [2026, 2027];
const LINK_TTL_SECONDS = 2 * 60 * 60;

export interface RecapDto {
  year: number;
  videoUrl: string | null;
  coverUrl: string | null;
}

export const recapsService = {
  async list(): Promise<RecapDto[]> {
    const paths = RECAP_YEARS.flatMap((year) => [`${year}.mp4`, `${year}.webp`]);
    const { data, error } = await supabaseAdmin.storage
      .from(RECAPS_BUCKET)
      .createSignedUrls(paths, LINK_TTL_SECONDS);
    if (error) {
      console.error(error);
      throw new HttpError(502, "No se pudieron cargar los recaps.");
    }

    // Los archivos que no existen llegan con error y sin enlace.
    const links = new Map(data.map((item) => [item.path, item.error ? null : item.signedUrl]));
    return RECAP_YEARS.map((year) => ({
      year,
      videoUrl: links.get(`${year}.mp4`) || null,
      coverUrl: links.get(`${year}.webp`) || null,
    }));
  },
};
