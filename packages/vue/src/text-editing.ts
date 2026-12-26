interface TextControl extends HTMLElement {
  value: string;
}

// Browsers can send the final input either before or after compositionend.
export function controlledTextEditing<T extends TextControl>(
  update: (value: string) => void,
) {
  let composing = false;
  let committed: string | undefined;
  return {
    displayValue(model: string, control: T | null) {
      // A parent replacement makes the same string a new edit, not an IME echo.
      if (model !== committed) committed = undefined;
      return composing && control ? control.value : model;
    },
    listeners: {
      onCompositionstart() {
        composing = true;
        committed = undefined;
      },
      onCompositionend(event: CompositionEvent) {
        if (!composing) return;
        composing = false;
        committed = (event.currentTarget as T).value;
        update(committed);
      },
      onInput(event: InputEvent) {
        if (composing || event.isComposing) return;
        const value = (event.currentTarget as T).value;
        const duplicate = value === committed;
        committed = undefined;
        if (!duplicate) update(value);
      },
    },
  };
}
