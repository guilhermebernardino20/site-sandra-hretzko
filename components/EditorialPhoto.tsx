import Image from "next/image";

/** Foto em preto e branco, igual às fotos dos procedimentos. */
export function EditorialPhoto({ src, sizes, className = "", priority = false }: { src: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-areia ${className}`}>
      <Image
        src={src}
        alt=""
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover grayscale contrast-[1.05] transition-transform duration-700 group-hover:scale-105"
      />
    </div>
  );
}
