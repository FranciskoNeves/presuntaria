export type CommissionLine = {
  unitPriceCents: number;
  quantity: number;
  commissionBps: number;
};

export type CalculatedLine = CommissionLine & {
  lineTotalCents: number;
  commissionCents: number;
  supplierAmountCents: number;
};

export function calculateLine(line: CommissionLine): CalculatedLine {
  if (!Number.isInteger(line.unitPriceCents) || line.unitPriceCents < 0) {
    throw new Error("O preço tem de ser um valor inteiro positivo.");
  }
  if (!Number.isInteger(line.quantity) || line.quantity < 1) {
    throw new Error("A quantidade tem de ser pelo menos 1.");
  }
  if (!Number.isInteger(line.commissionBps) || line.commissionBps < 0 || line.commissionBps > 10_000) {
    throw new Error("A comissão tem de estar entre 0 e 10000 pontos base.");
  }

  const lineTotalCents = line.unitPriceCents * line.quantity;
  const commissionCents = Math.round((lineTotalCents * line.commissionBps) / 10_000);

  return {
    ...line,
    lineTotalCents,
    commissionCents,
    supplierAmountCents: lineTotalCents - commissionCents,
  };
}

export function calculateOrderTotals(lines: CommissionLine[]) {
  const calculated = lines.map(calculateLine);

  return calculated.reduce(
    (totals, line) => ({
      totalCents: totals.totalCents + line.lineTotalCents,
      commissionCents: totals.commissionCents + line.commissionCents,
      supplierTotalCents: totals.supplierTotalCents + line.supplierAmountCents,
    }),
    { totalCents: 0, commissionCents: 0, supplierTotalCents: 0 },
  );
}
