"use client";

import { useState } from "react";
import { Button, Select } from "antd";
import { FiFilter, FiX } from "react-icons/fi";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SEARCH_PARAMS } from "@/data/routes";
import {
  useProductBrands,
  useProductFeatures,
  useProductGroups,
} from "@/hooks/useProducts";

interface FilterDraft {
  key: string;
  brands: string[];
  groups: string[];
  features: string[];
}

export default function CategoryFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const committedGroups = searchParams.getAll(SEARCH_PARAMS.group);
  const committedBrands = searchParams.getAll(SEARCH_PARAMS.brand);
  const committedFeatures = searchParams.getAll(SEARCH_PARAMS.feature);

  const groupsKey = committedGroups.join("|");
  const brandsKey = committedBrands.join("|");
  const featuresKey = committedFeatures.join("|");
  const committedKey = `${brandsKey}__${groupsKey}__${featuresKey}`;

  // URL dəyişəndə draft avtomatik sıfırlanır (useEffect-də setState olmadan)
  const [draft, setDraft] = useState<FilterDraft | null>(null);

  const activeDraft = draft && draft.key === committedKey ? draft : null;
  const pendingBrands = activeDraft ? activeDraft.brands : committedBrands;
  const pendingGroups = activeDraft ? activeDraft.groups : committedGroups;
  const pendingFeatures = activeDraft ? activeDraft.features : committedFeatures;

  const updateDraft = (patch: Partial<Omit<FilterDraft, "key">>) => {
    setDraft({
      key: committedKey,
      brands: patch.brands ?? pendingBrands,
      groups: patch.groups ?? pendingGroups,
      features: patch.features ?? pendingFeatures,
    });
  };

  const { data: brands, isLoading: brandsLoading } = useProductBrands();
  const { data: groups, isLoading: groupsLoading } = useProductGroups(pendingBrands);
  const { data: features } = useProductFeatures(pendingGroups);

  const brandOptions = (brands ?? []).map((brand) => ({
    value: brand.name,
    label:
      brand.count !== undefined
        ? `${brand.label ?? brand.name} (${brand.count})`
        : (brand.label ?? brand.name),
  }));

  const groupOptions = (groups ?? []).map((group) => ({
    value: group.name,
    label:
      group.count !== undefined
        ? `${group.label ?? group.name} (${group.count})`
        : (group.label ?? group.name),
  }));

  const featureOptions = (features ?? []).map((feature) => ({
    value: feature.name,
    label: feature.label ?? feature.name,
  }));

  const showFeatures = pendingGroups.length > 0 && featureOptions.length > 0;

  const isDirty =
    pendingBrands.join("|") !== brandsKey ||
    pendingGroups.join("|") !== groupsKey ||
    pendingFeatures.join("|") !== featuresKey;

  const hasAnySelection =
    pendingBrands.length > 0 || pendingGroups.length > 0 || pendingFeatures.length > 0;

  const applyFilters = () => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete(SEARCH_PARAMS.brand);
    next.delete(SEARCH_PARAMS.group);
    next.delete(SEARCH_PARAMS.feature);
    pendingBrands.forEach((value) => next.append(SEARCH_PARAMS.brand, value));
    pendingGroups.forEach((value) => next.append(SEARCH_PARAMS.group, value));
    pendingFeatures.forEach((value) => next.append(SEARCH_PARAMS.feature, value));
    next.delete(SEARCH_PARAMS.page);
    setDraft(null);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  const clearFilters = () => {
    setDraft(null);
    const next = new URLSearchParams(searchParams.toString());
    next.delete(SEARCH_PARAMS.brand);
    next.delete(SEARCH_PARAMS.group);
    next.delete(SEARCH_PARAMS.feature);
    next.delete(SEARCH_PARAMS.page);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="mb-7 rounded-2xl bg-white border border-brand-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(22,20,18,0.03)]">
      <div
        className={`grid grid-cols-1 gap-4 ${showFeatures ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        <div>
          <p className="text-[11px] font-bold text-brand-muted uppercase tracking-[0.14em] mb-2">
            Brendlər
          </p>
          <Select
            mode="multiple"
            allowClear
            showSearch
            value={pendingBrands}
            onChange={(val) => updateDraft({ brands: val })}
            options={brandOptions}
            optionFilterProp="label"
            placeholder="Bütün brendlər"
            className="w-full"
            loading={brandsLoading}
          />
        </div>

        <div>
          <p className="text-[11px] font-bold text-brand-muted uppercase tracking-[0.14em] mb-2">
            Qruplar
          </p>
          <Select
            mode="multiple"
            allowClear
            showSearch
            value={pendingGroups}
            onChange={(val) => updateDraft({ groups: val })}
            options={groupOptions}
            optionFilterProp="label"
            placeholder="Bütün qruplar"
            className="w-full"
            loading={groupsLoading}
          />
        </div>

        {showFeatures && (
          <div>
            <p className="text-[11px] font-bold text-brand-muted uppercase tracking-[0.14em] mb-2">
              Xüsusiyyətlər
            </p>
            <Select
              mode="multiple"
              allowClear
              showSearch
              value={pendingFeatures}
              onChange={(val) => updateDraft({ features: val })}
              options={featureOptions}
              optionFilterProp="label"
              placeholder="Hamısı"
              className="w-full"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 mt-4 pt-3.5 border-t border-brand-border/70">
        {hasAnySelection && (
          <Button icon={<FiX />} onClick={clearFilters}>
            Təmizlə
          </Button>
        )}
        <Button
          type="primary"
          icon={<FiFilter />}
          onClick={applyFilters}
          disabled={!isDirty}
          className="font-semibold"
        >
          Filtrlə
        </Button>
      </div>
    </div>
  );
}
