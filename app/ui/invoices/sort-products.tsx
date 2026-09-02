"use client";
import { useInvoicesNavigation } from "./navigation-context";

export default function SortProducts() {
  const { updateParams } = useInvoicesNavigation();
  function updateSorting(sortOrder: string) {
    updateParams({
      sort: sortOrder,
    });
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={() => updateSorting("asc")}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
      >
        Sort Ascending
      </button>
      <button
        onClick={() => updateSorting("desc")}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
      >
        Sort Descending
      </button>
    </div>
  );
}
