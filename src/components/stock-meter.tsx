/** Stock level with a mark at the reorder point. The scale leaves headroom above both. */
export function StockMeter({ stock, reorderAt }: { stock: number; reorderAt: number }) {
  const scale = Math.max(stock, reorderAt * 3, 1);
  return (
    <span className="meter" aria-hidden="true" style={{ "--fill": stock / scale, "--mark": reorderAt / scale } as React.CSSProperties}>
      <i />
    </span>
  );
}
