/**
 * Computes data quality metrics using Pandas cleaning metadata & column profiles.
 */
export async function computeQualityReport(meta) {
  const totalCells = meta.rowCount * meta.columns.length;
  const totalMissing = meta.columns.reduce((sum, c) => sum + c.missingCount, 0);
  const completenessPct = totalCells > 0
    ? Number((((totalCells - totalMissing) / totalCells) * 100).toFixed(1))
    : 100;

  return {
    fileName: meta.fileName,
    totalRows: meta.rowCount,
    totalColumns: meta.columns.length,
    totalMissing,
    duplicateRows: meta.duplicateRows || 0,
    droppedRows: meta.droppedRows || 0,
    completenessPct,
    columns: meta.columns.map((c) => ({
      name: c.name,
      type: c.type,
      missingCount: c.missingCount,
      missingPct: c.missingPct,
      uniqueCount: c.uniqueCount,
    })),
  };
}
