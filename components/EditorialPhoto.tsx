import Image from "next/image";
import { img } from "@/lib/site";

/** Foto em preto e branco, igual às fotos dos procedimentos. */
export function EditorialPhoto({ id, sizes, w = 800, className = "", priority = false }: { id: string; n?: number; sizes: string; w?: number; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-areia ${className}`}>
      <Image
        src={img(id, w)}
        alt=""
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover grayscale contrast-[1.05] transition-transform duration-700 group-hover:scale-105"
      />
    </div>
  );
}
