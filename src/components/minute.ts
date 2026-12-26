/** Calls back once a minute, on the minute; quiet while the tab is hidden. */
export function subscribeMinute(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        onChange();
        schedule();
      },
      60_000 - (Date.now() % 60_000) + 50,
    );
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      onChange();
      schedule();
    } else clearTimeout(timer);
  };
  schedule();
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
