import { useEffect, useRef, useState, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, LoaderCircle, Share, X } from "lucide-react";
import { recapsService, type RecapDto } from "@/services/recaps.service";

interface RecapPlayerProps {
  recap: RecapDto;
  /** Solo los años con video. */
  recaps: RecapDto[];
  onChange: (recap: RecapDto) => void;
  onClose: () => void;
}

/** Reproductor a pantalla completa, con paso entre años y opción de compartir. */
export function RecapPlayer({ recap, recaps, onChange, onClose }: RecapPlayerProps) {
  const index = recaps.findIndex(({ year }) => year === recap.year);
  const previous = recaps[index - 1];
  const next = recaps[index + 1];
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="safe-top safe-bottom fixed inset-0 z-[60] flex flex-col bg-black text-white outline-none"
        >
          <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center px-2 py-1">
            <IconButton label="Volver a los años" onClick={onClose}>
              <X />
            </IconButton>
            <DialogPrimitive.Title className="font-display text-2xl">
              {recap.year}
            </DialogPrimitive.Title>
            <div className="flex justify-end">
              {recaps.length > 1 ? (
                <>
                  <IconButton
                    label="Año anterior"
                    disabled={!previous}
                    onClick={() => previous && onChange(previous)}
                  >
                    <ChevronLeft />
                  </IconButton>
                  <IconButton
                    label="Año siguiente"
                    disabled={!next}
                    onClick={() => next && onChange(next)}
                  >
                    <ChevronRight />
                  </IconButton>
                </>
              ) : null}
              <ShareButton
                key={recap.year}
                recap={recap}
                onShare={() => videoRef.current?.pause()}
              />
            </div>
          </div>
          <video
            ref={videoRef}
            key={recap.year}
            src={recap.videoUrl ?? undefined}
            aria-label={`Video de ${recap.year}`}
            controls
            autoPlay
            playsInline
            className="min-h-0 w-full flex-1 object-contain"
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function ShareButton({ recap, onShare }: { recap: RecapDto; onShare: () => void }) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<File | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleShare = async () => {
    onShare();
    setMessage(null);
    let file = fileRef.current;
    if (!file) {
      const controller = new AbortController();
      abortRef.current = controller;
      setIsPreparing(true);
      try {
        file = await recapsService.downloadVideo(recap, controller.signal);
        fileRef.current = file;
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setMessage("No se pudo preparar el video. Inténtalo de nuevo.");
        return;
      } finally {
        setIsPreparing(false);
      }
    }

    const data = { files: [file], title: `Recap ${recap.year}` };
    if (!navigator.canShare?.(data)) {
      saveFile(file);
      setMessage("Este navegador no permite compartir videos; lo descargamos.");
      return;
    }
    try {
      await navigator.share(data);
    } catch (error) {
      if (!(error instanceof DOMException) || error.name === "AbortError") return;
      // El navegador exige un toque reciente, y la descarga pudo tardar más.
      if (error.name === "NotAllowedError")
        setMessage("El video está listo. Toca compartir otra vez.");
      else setMessage("No se pudo compartir el video.");
    }
  };

  return (
    <>
      <IconButton
        label={isPreparing ? "Preparando el video" : "Compartir video"}
        disabled={isPreparing}
        onClick={() => void handleShare()}
      >
        {isPreparing ? <LoaderCircle className="animate-spin" /> : <Share />}
      </IconButton>
      <p
        role="status"
        className="absolute inset-x-4 top-20 z-10 mx-auto w-fit rounded-full bg-white px-4 py-2 text-center text-sm text-black empty:hidden"
      >
        {message}
      </p>
    </>
  );
}

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function IconButton({
  label,
  disabled = false,
  onClick,
  children
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-12 cursor-pointer items-center justify-center rounded-full disabled:opacity-40 [&_svg]:size-6"
    >
      {children}
    </button>
  );
}
