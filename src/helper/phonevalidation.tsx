"use client";

import { useCallback, useEffect, useRef } from "react";
import IMask from "imask";

export interface PhoneMaskItem {
  mask: string;
  regex: string;
}

export const PHONE_MASKS: PhoneMaskItem[] = [
  { mask: "+994 (00) 000-00-00", regex: "994" },
  { mask: "+90 (000) 000-00-00", regex: "90" },
  { mask: "+1 (000) 000-0000", regex: "1" },
  { mask: "+44 00 0000 0000", regex: "44" },
  { mask: "+49 000 00000000", regex: "49" },
  { mask: "+33 0 00 00 00 00", regex: "33" },
  { mask: "+7 (000) 000-00-00", regex: "7" },
  { mask: "+380 (00) 000-00-00", regex: "380" },
  { mask: "+995 (000) 00-00-00", regex: "995" },
  { mask: "+998 (00) 000-00-00", regex: "998" },
];

export const DEFAULT_PHONE_MASK: PhoneMaskItem = {
  mask: "+994 (00) 000-00-00",
  regex: "994",
};

export const DEFAULT_PHONE_PLACEHOLDER = DEFAULT_PHONE_MASK.mask;

const DEFAULT_PHONE_MASK_INDEX = PHONE_MASKS.findIndex(
  (m) => m.regex === DEFAULT_PHONE_MASK.regex,
);

const IMASK_PHONE_MASKS = PHONE_MASKS.map(({ mask }) => ({ mask }));

export function phoneDispatch(
  appended: string,
  dynamicMasked: { value: string; compiledMasks: unknown[] },
) {
  const current = (dynamicMasked.value + appended).replace(/\D/g, "");
  const sorted = PHONE_MASKS.map((m, i) => ({ ...m, i })).sort(
    (a, b) => b.regex.length - a.regex.length,
  );
  const found = sorted.find((m) => current.startsWith(m.regex));
  return dynamicMasked.compiledMasks[found ? found.i : DEFAULT_PHONE_MASK_INDEX];
}

export const phoneMaskOptions = {
  mask: IMASK_PHONE_MASKS,
  dispatch: phoneDispatch,
};

export function createPhoneMask(el: HTMLInputElement) {
  return IMask(el, phoneMaskOptions as Parameters<typeof IMask>[1]);
}

export function getAntdNativeInput(
  instance: { input: HTMLInputElement | null; nativeElement?: Element | null } | null,
): HTMLInputElement | null {
  if (!instance) return null;
  if (instance.input) return instance.input;
  const { nativeElement } = instance;
  return nativeElement instanceof HTMLInputElement ? nativeElement : null;
}

export function usePhoneMask(
  value: string | undefined,
  onAccept: (maskedValue: string) => void,
) {
  const maskRef = useRef<ReturnType<typeof createPhoneMask> | null>(null);
  const elementRef = useRef<HTMLInputElement | null>(null);
  const onAcceptRef = useRef(onAccept);
  const valueRef = useRef(value);

  useEffect(() => {
    onAcceptRef.current = onAccept;
  }, [onAccept]);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    const mask = maskRef.current;
    if (!mask || value === undefined) return;
    if (mask.value !== value) {
      mask.value = value;
    }
  }, [value]);

  return useCallback((el: HTMLInputElement | null) => {
    if (!el) {
      maskRef.current?.destroy();
      maskRef.current = null;
      elementRef.current = null;
      return;
    }

    if (elementRef.current === el && maskRef.current) return;

    maskRef.current?.destroy();

    const mask = createPhoneMask(el);
    maskRef.current = mask;
    elementRef.current = el;

    mask.on("accept", () => {
      onAcceptRef.current(mask.value);
    });

    const initial = valueRef.current;
    if (initial !== undefined && mask.value !== initial) {
      mask.value = initial;
    }
  }, []);
}
