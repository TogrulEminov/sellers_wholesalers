import { useSearchParams } from "react-router";
import { ProductGrid } from "../components/Product/ProductGrid";
import CategoryFilter from "../components/Layout/CategoryFilter";
import PageHero from "../components/Layout/PageHero";
import { formatGroupLabel, SEARCH_PARAMS } from "../data/searchParams";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const selectedGroups = searchParams.getAll(SEARCH_PARAMS.group);
  const selectedBrands = searchParams.getAll(SEARCH_PARAMS.brand);
  const selectedFeatures = searchParams.getAll(SEARCH_PARAMS.feature);
  const hasFilters =
    selectedGroups.length > 0 || selectedBrands.length > 0 || selectedFeatures.length > 0;

  const singleGroupLabel =
    selectedGroups.length === 1 && selectedBrands.length === 0
      ? formatGroupLabel(selectedGroups[0])
      : null;

  const pageTitle = singleGroupLabel ?? "Məhsul kataloqu";

  const pageSubtitle = singleGroupLabel
    ? `${singleGroupLabel} qrupu üzrə məhsullar`
    : "Topdan satış · yağlar, qablar və aksesuarlar";

  return (
    <div className="container px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {!hasFilters && (
        <PageHero
          title="Parfumeriya və aksesuar topdan satışı"
          subtitle="Kataloqumuzdakı bütün məhsullar topdan satış qiymətləri ilə hesabınıza bağlıdır."
        />
      )}

      <div className="mb-6">
        <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
          Kataloq
        </p>
        <h1 className="text-brand-dark font-bold text-2xl lg:text-3xl mb-1">{pageTitle}</h1>
        <p className="text-gray-500 text-sm">{pageSubtitle}</p>
      </div>

      <CategoryFilter />
      <ProductGrid />
    </div>
  );
}
