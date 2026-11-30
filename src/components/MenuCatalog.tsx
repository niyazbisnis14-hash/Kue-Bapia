import { useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  PRODUCTS,
  formatRupiah,
  type Product,
  type ProductCategory,
} from '../data/products';
import { ProductImage } from './ProductImage';

interface MenuCatalogProps {
  getItemQuantity: (productId: string) => number;
  onAddItem: (product: Product) => void;
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
}

const CATEGORIES: ProductCategory[] = ['Semua', 'Klasik', 'Cokelat & Keju', 'Spesial'];

export function MenuCatalog({
  getItemQuantity,
  onAddItem,
  onUpdateQuantity,
}: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');

  const filteredProducts =
    selectedCategory === 'Semua'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === selectedCategory);

  return (
    <section id="menu" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header + category filter tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#1B4332] tracking-wide mb-3">
              Menu Bakpia
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
              Pilihan Varian Rasa Segar
            </h2>
            <p className="text-base text-stone-600 mt-3 leading-relaxed">
              Seluruh varian dikemas rapi berisi 15 pcs per kotak dan dipanggang segar setiap hari.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori rasa bakpia"
            className="inline-flex items-center gap-1 p-1 bg-[#F3F2EE] border border-stone-200/80 rounded-lg self-start md:self-auto overflow-x-auto max-w-full"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                    active
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Uniform 4-column desktop / 2-column tablet / 1-column mobile product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const quantity = getItemQuantity(product.id);
            return (
              <article
                key={product.id}
                className="group flex flex-col bg-white border border-stone-200/90 rounded-xl overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:border-stone-300"
              >
                {/* Product photo (uniform 4:3) */}
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F2EE]">
                  <ProductImage
                    src={product.image}
                    alt={`${product.name} — ${product.unitLabel}`}
                    fallbackTitle={product.name}
                    accentHex={product.accentHex}
                    className={`${product.imageClassName ?? 'object-center'} transition-transform duration-300 ease-out group-hover:scale-[1.04]`}
                  />
                </div>

                {/* Card content */}
                <div className="flex flex-col flex-1 p-5">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                    <span className="tabular-nums">{product.unitLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.flavorNote}</span>
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-[#1C1917] leading-snug mb-2">
                    {product.name}
                  </h3>

                  <p className="text-sm text-stone-600 leading-relaxed mb-5 line-clamp-2">
                    {product.shortDescription}
                  </p>

                  {/* Aligned price + action footer */}
                  <div className="mt-auto pt-4 border-t border-stone-100">
                    <div className="flex items-baseline justify-between mb-3.5">
                      <span className="text-xs text-stone-500">Harga per kotak</span>
                      <span className="text-base font-bold text-[#1C1917] tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                    </div>

                    {quantity === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddItem(product)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
                      >
                        <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Tambah ke Keranjang</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 p-1 rounded-lg bg-[#F3F2EE] border border-stone-200 min-h-[42px]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          aria-label={`Kurangi jumlah ${product.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-white border border-stone-200 text-[#1C1917] hover:bg-stone-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="text-sm font-semibold text-[#1C1917] tabular-nums whitespace-nowrap">
                          {quantity} kotak
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                          aria-label={`Tambah jumlah ${product.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-[#1B4332] hover:bg-[#143326] text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
