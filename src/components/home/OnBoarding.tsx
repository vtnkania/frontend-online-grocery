export default function OnBoarding() {
  return (
    <section className="mx-auto mt-12 max-w-6xl px-5">
      <div className="overflow-hidden rounded-2xl border border-emerald-600/20 bg-emerald-500 shadow-sm md:grid md:grid-cols-2">
        <div className="p-10 text-white">
          <h2 className="text-3xl font-black tracking-tight">
            Welcome to FreshMart!
          </h2>
          <p className="mt-4 max-w-md leading-7 text-emerald-50">
            Discover fresh products, exclusive offers, and everything you need
            in one place.
          </p>
        </div>
        <img
          className="hidden h-full w-full object-cover mix-blend-multiply md:block"
          src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
          alt="Friends cooking groceries"
        />
      </div>
    </section>
  );
}
