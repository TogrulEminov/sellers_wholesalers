import { useEffect, useState } from "react";
import { Button, Select } from "antd";
import { useSearchParams } from "react-router";
import { SEARCH_PARAMS } from "../../data/searchParams";
import { useGroupsForBrands, useProductCountsByGroup } from "../../hooks/useProductGroups";
import { useProductBrands, useProductCountsByBrand } from "../../hooks/useProductBrands";
import { useProductFeatures } from "../../hooks/useProductFeatures";

export default function CategoryFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const committedGroups = searchParams.getAll(SEARCH_PARAMS.group);
  const committedBrands = searchParams.getAll(SEARCH_PARAMS.brand);
  const committedFeatures = searchParams.getAll(SEARCH_PARAMS.feature);

  const [pendingBrands, setPendingBrands] = useState(committedBrands);
  const [pendingGroups, setPendingGroups] = useState(committedGroups);
  const [pendingFeatures, setPendingFeatures] = useState(committedFeatures);

  useEffect(() => {
    setPendingBrands(committedBrands);
    setPendingGroups(committedGroups);
    setPendingFeatures(committedFeatures);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [committedBrands.join("|"), committedGroups.join("|"), committedFeatures.join("|")]);

  const brands = useProductBrands();
  const brandCounts = useProductCountsByBrand();
  const groups = useGroupsForBrands(pendingBrands);
  const groupCounts = useProductCountsByGroup();
  const features = useProductFeatures(pendingGroups);

  useEffect(() => {
    if (features === undefined) return;
    const validNames = new Set(features.map((feature) => feature.name));
    setPendingFeatures((current) => current.filter((feature) => validNames.has(feature)));
  }, [features]);

  const brandOptions = (brands ?? []).map((brand) => ({
    value: brand.name,
    label: `${brand.label} (${brandCounts?.[brand.name] ?? 0})`,
  }));

  const groupOptions = (groups ?? []).map((group) => ({
    value: group.name,
    label: `${group.label} (${groupCounts?.[group.name] ?? 0})`,
  }));

  const featureOptions = (features ?? []).map((feature) => ({
    value: feature.name,
    label: feature.label,
  }));

  const showFeatures = pendingGroups.length > 0 && featureOptions.length > 0;

  const isDirty =
    pendingBrands.join("|") !== committedBrands.join("|") ||
    pendingGroups.join("|") !== committedGroups.join("|") ||
    pendingFeatures.join("|") !== committedFeatures.join("|");

  const hasAnySelection =
    pendingBrands.length > 0 || pendingGroups.length > 0 || pendingFeatures.length > 0;

  const applyFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete(SEARCH_PARAMS.brand);
    next.delete(SEARCH_PARAMS.group);
    next.delete(SEARCH_PARAMS.feature);
    pendingBrands.forEach((value) => next.append(SEARCH_PARAMS.brand, value));
    pendingGroups.forEach((value) => next.append(SEARCH_PARAMS.group, value));
    pendingFeatures.forEach((value) => next.append(SEARCH_PARAMS.feature, value));
    next.delete(SEARCH_PARAMS.page);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setPendingBrands([]);
    setPendingGroups([]);
    setPendingFeatures([]);
    const next = new URLSearchParams(searchParams);
    next.delete(SEARCH_PARAMS.brand);
    next.delete(SEARCH_PARAMS.group);
    next.delete(SEARCH_PARAMS.feature);
    next.delete(SEARCH_PARAMS.page);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mb-6">
      <div
        className={`grid grid-cols-1 gap-3 ${showFeatures ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Brendlər
          </p>
          <Select
            mode="multiple"
            allowClear
            showSearch
            value={pendingBrands}
            onChange={setPendingBrands}
            options={brandOptions}
            optionFilterProp="label"
            placeholder="Bütün brendlər"
            className="w-full"
            loading={brands === undefined}
          />
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Qruplar
          </p>
          <Select
            mode="multiple"
            allowClear
            showSearch
            value={pendingGroups}
            onChange={setPendingGroups}
            options={groupOptions}
            optionFilterProp="label"
            placeholder="Bütün qruplar"
            className="w-full"
            loading={groups === undefined}
          />
        </div>

        {showFeatures && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Xüsusiyyətlər
            </p>
            <Select
              mode="multiple"
              allowClear
              showSearch
              value={pendingFeatures}
              onChange={setPendingFeatures}
              options={featureOptions}
              optionFilterProp="label"
              placeholder="Hamısı"
              className="w-full"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 mt-3">
        {hasAnySelection && (
          <Button onClick={clearFilters}>Təmizlə</Button>
        )}
        <Button type="primary" onClick={applyFilters} disabled={!isDirty}>
          Filtrlə
        </Button>
      </div>
    </div>
  );
}
