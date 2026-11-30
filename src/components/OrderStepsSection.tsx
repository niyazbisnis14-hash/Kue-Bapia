import { ORDER_STEPS } from '../data/products';

export function OrderStepsSection() {
  return (
    <section
      id="cara-pesan"
      className="py-16 sm:py-20 bg-[#F3F2EE] border-y border-stone-200/80"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-12">
          <p className="text-xs font-semibold text-[#1B4332] tracking-wide mb-3">
            Cara Pemesanan
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
            Lima Langkah Mudah Menikmati Bakpia Segar
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6 lg:gap-8">
          {ORDER_STEPS.map((step) => (
            <li
              key={step.number}
              className="pt-5 border-t border-stone-300 flex flex-col"
            >
              <span className="font-serif text-2xl font-semibold text-[#1B4332] tabular-nums mb-3">
                {step.number}.
              </span>
              <h3 className="font-serif text-lg font-semibold text-[#1C1917] leading-snug mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
