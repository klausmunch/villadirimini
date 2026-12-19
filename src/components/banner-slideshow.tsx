import { useEffect, useState } from "react";

interface Slide {
  src: string;
  alt: string;
}

interface BannerSlideshowProps {
  slides: Slide[];
  interval?: number;
}

export function BannerSlideshow({ slides, interval = 5000 }: BannerSlideshowProps) {
  const [current, setCurrent] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, interval);
    return () => clearInterval(timer);
  }, [slides.length, interval]);

  if (slides.length === 0) {
    // Fotos ainda carregando: reserva o espaço sem mostrar imagem provisória.
    return <div className="aspect-[1600/585] w-full bg-black/5" aria-hidden="true" />;
  }

  if (!mounted) {
    return (
      <img
        src={slides[0]?.src}
        alt={slides[0]?.alt}
        className="aspect-[1600/585] w-full object-cover"
      />
    );
  }

  return (
    // Altura fixa (proporção dos banners, 1600×585): a seção seguinte não pula quando o slide troca.
    <div className="relative aspect-[1600/585] w-full overflow-hidden">
      {slides.map((slide, index) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
