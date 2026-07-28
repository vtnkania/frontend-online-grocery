import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const promos = [
  {
    title: "Fresh deals delivered fast",
    text: "Save on produce, dairy, and pantry staples from the closest store.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80",
  },
  {
    title: "Breakfast essentials in one cart",
    text: "Milk, fruit, bread, and eggs ready for your morning routine.",
    image:
      "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=1600&q=80",
  },
  {
    title: "Local vegetables picked fresh",
    text: "Explore crisp greens and everyday ingredients while stock lasts.",
    image:
      "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=1600&q=80",
  },
];

export default function HeroCarousel() {
  return (
    <Carousel
      opts={{ loop: true }}
      className="overflow-hidden rounded-2xl bg-slate-900 shadow-md"
    >
      <CarouselContent className="-ml-0">
        {promos.map((promo) => (
          <CarouselItem className="pl-0" key={promo.title}>
            <div className="relative h-[380px]">
              <img
                className="h-full w-full object-cover opacity-75"
                src={promo.image}
                alt={promo.title}
              />
              <div className="absolute inset-0 flex items-center px-8 md:px-16">
                <div className="max-w-xl text-white">
                  <h1 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
                    {promo.title}
                  </h1>
                  <p className="mt-5 max-w-md leading-7 text-slate-100">
                    {promo.text}
                  </p>
                  <Link
                    className="mt-8 inline-flex rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-800"
                    href="/products"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="hidden md:inline-flex" />
      <CarouselNext className="hidden md:inline-flex" />
    </Carousel>
  );
}
