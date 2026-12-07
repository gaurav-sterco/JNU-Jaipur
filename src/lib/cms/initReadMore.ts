export function InitReadMore(root: HTMLElement): () => void {
  const buttons = root.querySelectorAll<HTMLElement>(".read-btn");
  const cleanups: (() => void)[] = [];

  buttons.forEach((btn) => {
    const block = btn.closest<HTMLElement>(".read-block") ?? btn.parentElement;
    const moreTexts = block?.querySelectorAll<HTMLElement>(".more-text");
    const MORE = btn.dataset.more ?? "+";
    const LESS = btn.dataset.less ?? "-";
    const hideContent = btn.classList.contains("read-btn--label");
    const targetSections: HTMLElement[] = [];
    const targetSelector =
      btn.dataset.target ??
      ".health_vision, .health_btom.hero_bg_pattern, .about_soet";

    if (hideContent) {
      const sourceSection = btn.closest<HTMLElement>("section");
      let sibling = sourceSection?.nextElementSibling ?? null;

      targetSelector.split(",").forEach((selector) => {
        while (sibling && !sibling.matches(selector.trim())) {
          sibling = sibling.nextElementSibling;
        }
        if (sibling instanceof HTMLElement) {
          targetSections.push(sibling);
          sibling = sibling.nextElementSibling;
        }
      });
    }

    const contentTargets = moreTexts?.length
      ? Array.from(moreTexts)
      : hideContent
        ? Array.from(block?.querySelectorAll<HTMLElement>("blockquote") ?? [])
        : [];
    const targets = [...new Set([...contentTargets, ...targetSections])];
    if (!targets.length) return;

    const initialHiddenStates = targets.map((target) =>
      target.hidden,
    );
    const initialActiveStates = Array.from(moreTexts ?? [], (moreText) =>
      moreText.classList.contains("active"),
    );
    btn.textContent = MORE;

    if (hideContent) {
      targets.forEach((target) => {
        target.hidden = true;
      });
      btn.setAttribute("aria-expanded", "false");
    }

    const onClick = (e: Event) => {
      e.preventDefault();
      const active = hideContent
        ? targets[0].hidden
        : !moreTexts?.[0].classList.contains("active");

      targets.forEach((target) => {
        target.hidden = !active;
      });
      moreTexts?.forEach((moreText) => {
        moreText.classList.toggle("active", active);
      });
      btn.classList.toggle("active", active);
      btn.textContent = active ? LESS : MORE;
      btn.setAttribute("aria-expanded", String(active));
    };

    btn.addEventListener("click", onClick);
    cleanups.push(() => {
      btn.removeEventListener("click", onClick);
      targets.forEach((target, index) => {
        target.hidden = initialHiddenStates[index];
      });
      moreTexts?.forEach((moreText, index) => {
        moreText.classList.toggle("active", initialActiveStates[index]);
      });
      btn.classList.remove("active");
    });
  });

  return () => cleanups.forEach((fn) => fn());
}