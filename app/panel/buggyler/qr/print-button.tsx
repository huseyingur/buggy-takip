"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800"
    >
      Yazdır
    </button>
  );
}
