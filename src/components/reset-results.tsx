import { useState } from "react";
import { useNexus } from "@/stores/nexus";

export function ResetResults() {
  const reset = useNexus((state) => state.reset);
  const [sure, setSure] = useState(false);

  return (
    <button
      type="button"
      className="min-h-11 w-full rounded-sm border border-line px-3 text-left text-sm text-muted"
      onClick={() => {
        if (!sure) {
          setSure(true);
          return;
        }
        reset();
        setSure(false);
      }}
    >
      {sure ? "Точно сбросить? Нажми ещё раз" : "Сбросить результаты"}
    </button>
  );
}
