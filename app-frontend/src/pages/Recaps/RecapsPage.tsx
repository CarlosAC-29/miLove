import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recapsService, type RecapDto } from "@/services/recaps.service";
import { Screen } from "@/shared/ui/Screen";
import { SurfaceCard } from "@/shared/ui/SurfaceCard";
import { RecapPlayer } from "./RecapPlayer";

export function RecapsPage() {
  const [playing, setPlaying] = useState<RecapDto | null>(null);
  const recapsQuery = useQuery({
    queryKey: ["recaps", "list"],
    queryFn: () => recapsService.listRecaps(),
    // Los enlaces del backend duran dos horas.
    staleTime: 30 * 60 * 1000
  });
  const recaps = recapsQuery.data ?? [];

  return (
    <Screen title="Recaps" subtitle="Nuestros mejores momentos de cada año">
      {recapsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Cargando...</p>
      ) : recapsQuery.isError ? (
        <SurfaceCard className="space-y-3">
          <p className="text-sm text-destructive">No se pudieron cargar los recaps.</p>
          <Button variant="outline" onClick={() => void recapsQuery.refetch()}>
            Reintentar
          </Button>
        </SurfaceCard>
      ) : recaps.length === 0 ? (
        <SurfaceCard>
          <p className="text-sm text-muted-foreground">Todavía no hay recaps.</p>
        </SurfaceCard>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {recaps.map((recap) => (
            <li key={recap.year}>
              <RecapCard recap={recap} onPlay={() => setPlaying(recap)} />
            </li>
          ))}
        </ul>
      )}

      {playing ? (
        <RecapPlayer
          recap={playing}
          recaps={recaps.filter((recap) => recap.videoUrl)}
          onChange={setPlaying}
          onClose={() => setPlaying(null)}
        />
      ) : null}
    </Screen>
  );
}

function RecapCard({ recap, onPlay }: { recap: RecapDto; onPlay: () => void }) {
  if (!recap.videoUrl) {
    return (
      <div className="surface-card flex aspect-[9/16] items-end p-4">
        <span className="font-display text-4xl text-muted-foreground">{recap.year}</span>
        <span className="sr-only">, sin video todavía</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Ver el video de ${recap.year}`}
      className="surface-card pressable relative flex aspect-[9/16] w-full cursor-pointer items-end overflow-hidden p-4"
    >
      {recap.coverUrl ? (
        <img src={recap.coverUrl} alt="" className="absolute inset-0 size-full object-cover" />
      ) : null}
      <span className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 to-transparent" />
      <span className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-linear-to-br from-primary to-accent text-white">
        <Play className="ml-0.5 size-5 fill-current" />
      </span>
      <span className="font-display relative text-4xl text-white">{recap.year}</span>
    </button>
  );
}
