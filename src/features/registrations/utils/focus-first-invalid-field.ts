export function focusFirstInvalidField(form: HTMLElement): void {
  window.requestAnimationFrame(() => {
    const invalidField = form.querySelector<HTMLElement>("[aria-invalid='true']:not(:disabled)");
    (invalidField ?? form.querySelector<HTMLElement>('[role="alert"][tabindex="-1"]'))?.focus();
  });
}
