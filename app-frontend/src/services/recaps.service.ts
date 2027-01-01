import { env } from "@/app/config/env";
import { apiClient } from "@/services/api/client";
import { API_ROUTES } from "@/services/api/config";

export interface RecapDto {
  year: number;
  /** Enlace temporal; null si el año aún no tiene video. */
  videoUrl: string | null;
  coverUrl: string | null;
}

export const recapsService = {
  async listRecaps(): Promise<RecapDto[]> {
    // Los videos son personales: la demo no los muestra.
    if (env.useMocks) return [];
    return apiClient.get<RecapDto[]>(API_ROUTES.recaps.list);
  },

  /** Descarga el video para compartirlo como archivo, nunca como enlace. */
  async downloadVideo(recap: RecapDto, signal: AbortSignal): Promise<File> {
    if (!recap.videoUrl) throw new Error("Este año aún no tiene video.");
    const response = await fetch(recap.videoUrl, { signal });
    if (!response.ok) throw new Error(`Error ${response.status} al descargar el video.`);
    return new File([await response.blob()], `recap-${recap.year}.mp4`, { type: "video/mp4" });
  }
};
