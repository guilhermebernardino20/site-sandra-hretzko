"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.4, ease: [0.16, 1, 0.3, 1] as const } },
};

/** Container que revela os filhos <Item> em cascata ao entrar na viewport. */
export function Stagger(props: HTMLMotionProps<"div">) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10%" }}
      {...props}
    />
  );
}

export function Item(props: HTMLMotionProps<"div">) {
  return <motion.div variants={item} {...props} />;
}

export function ItemLi(props: HTMLMotionProps<"li">) {
  return <motion.li variants={item} {...props} />;
}

const maskLine = {
  hidden: { y: "108%" },
  visible: { y: "0%", transition: { duration: 1.3, ease: [0.16, 1, 0.3, 1] as const } },
};

/** Linha de título que "sobe" de dentro de uma máscara (use dentro de <Stagger>). */
export function MaskLine({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="block overflow-hidden pt-[0.3em] pr-[0.12em] pb-[0.22em] -mt-[0.3em] -mr-[0.12em] -mb-[0.22em]">
      <motion.span variants={maskLine} className={`block ${className}`}>
        {children}
      </motion.span>
    </span>
  );
}

// Fotos surgem por dissolução, sem recorte: só opacity e transform, para tudo parecer um bloco só
const clip = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.6, ease: [0.4, 0, 0.2, 1] as const } },
};
const zoomOut = {
  hidden: { scale: 1.08 },
  visible: { scale: 1, transition: { duration: 1.9, ease: [0.16, 1, 0.3, 1] as const } },
};

/** Moldura de foto: revela com clip-path e a imagem assenta com um zoom suave (use dentro de <Stagger>). */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={clip} className={className}>
      <motion.div variants={zoomOut} className="absolute inset-0">
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Linha que se desenha da esquerda para a direita ao entrar na tela (use dentro de <Stagger>). */
export function DrawLine({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden
      variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 1.3, delay, ease: [0.16, 1, 0.3, 1] as const } } }}
      className={`block h-px origin-left ${className}`}
    />
  );
}
