"use client";

import type { ChangeEvent } from "react";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";

export function useTinInput(value: string, onChange: (value: string) => void) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const entered = input.value;
    let digits = entered.replace(/\D/g, "").slice(0, 14);
    let digitsBeforeCaret = entered.slice(0, input.selectionStart ?? entered.length).replace(/\D/g, "").length;
    const inputType = (event.nativeEvent as InputEvent).inputType;

    if (digits === value.replace(/\D/g, "") && inputType?.startsWith("delete")) {
      const index = inputType === "deleteContentBackward" ? digitsBeforeCaret - 1 : digitsBeforeCaret;
      if (index >= 0 && index < digits.length) {
        digits = digits.slice(0, index) + digits.slice(index + 1);
        digitsBeforeCaret = index;
      }
    }

    const formatted = FormatTinNumber(digits);
    input.value = formatted;
    onChange(formatted);

    let caret = 0;
    let count = 0;
    while (caret < formatted.length && count < digitsBeforeCaret) {
      if (/\d/.test(formatted[caret])) count += 1;
      caret += 1;
    }
    requestAnimationFrame(() => {
      if (document.activeElement === input) input.setSelectionRange(caret, caret);
    });
  }

  return { value: FormatTinNumber(value), onChange: handleChange };
}
