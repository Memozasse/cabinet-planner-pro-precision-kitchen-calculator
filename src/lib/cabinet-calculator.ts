export interface CabinetInput {
  totalWallLength: number;
  maxCabinetWidth: number;
  minCabinetWidth: number;
  cabinetHeight: number;
  cabinetDepth: number;
  materialThickness: number;
  backPanelInset: number;
  doorGap: number;
  forceSingleDoor: boolean;
}
export interface CabinetResult {
  id: number;
  width: number;
  doorCount: 1 | 2;
  doorWidth: number;
  doorHeight: number;
}
export interface CuttingPart {
  name: string;
  quantity: number;
  length: number;
  width: number;
  description: string;
}
export function calculateCabinetPlan(input: CabinetInput): CabinetResult[] {
  const { totalWallLength, maxCabinetWidth, minCabinetWidth } = input;
  if (totalWallLength <= 0 || maxCabinetWidth <= 0) return [];
  // 1. Determine number of cabinets
  let n = Math.ceil(totalWallLength / maxCabinetWidth);
  let avgWidth = totalWallLength / n;
  // Ensure avgWidth is not below min
  if (avgWidth < minCabinetWidth && n > 1) {
    n = Math.floor(totalWallLength / minCabinetWidth);
    if (n < 1) n = 1;
  }
  // 2. Symmetrical Distribution Logic:
  // Ends are equal. Middle ones are equal and maximized (up to maxCabinetWidth).
  // If n=1, simple. If n=2, both are equal.
  // If n > 2, we try to make inner cabinets = maxCabinetWidth.
  let widths: number[] = new Array(n).fill(0);
  if (n === 1) {
    widths[0] = totalWallLength;
  } else if (n === 2) {
    widths[0] = totalWallLength / 2;
    widths[1] = totalWallLength / 2;
  } else {
    // n >= 3
    // Try to maximize middle (n-2) cabinets
    const innerCount = n - 2;
    let targetInnerWidth = maxCabinetWidth;
    let remainingForEnds = totalWallLength - (innerCount * targetInnerWidth);
    // If remaining for ends is too small (less than min), shrink inner ones
    if (remainingForEnds < minCabinetWidth * 2) {
      // Solve: 2*minWidth + innerCount*X = totalWallLength
      targetInnerWidth = (totalWallLength - 2 * minCabinetWidth) / innerCount;
      remainingForEnds = 2 * minCabinetWidth;
    }
    const endWidth = remainingForEnds / 2;
    widths[0] = endWidth;
    widths[n - 1] = endWidth;
    for (let i = 1; i < n - 1; i++) {
      widths[i] = targetInnerWidth;
    }
  }
  // Rounding and precision correction (handle floating point)
  // We round to 1 decimal place (mm precision for cm inputs)
  const roundedWidths = widths.map(w => Math.round(w * 10) / 10);
  const sum = roundedWidths.reduce((a, b) => a + b, 0);
  const diff = Math.round((totalWallLength - sum) * 10) / 10;
  // Apply correction to the center cabinet (or first of the two center ones)
  const centerIdx = Math.floor((n - 1) / 2);
  roundedWidths[centerIdx] = Math.round((roundedWidths[centerIdx] + diff) * 10) / 10;
  return roundedWidths.map((w, i) => {
    const doorCount = (input.forceSingleDoor || w < 60) ? 1 : 2;
    const doorHeight = input.cabinetHeight - (input.doorGap * 2);
    // doorWidth calculation: (TotalWidth - (gaps between doors + outer gaps)) / count
    // For simplicity: (Width - (doorCount + 1) * gap) / doorCount
    const doorWidth = (w - (doorCount + 1) * input.doorGap) / doorCount;
    return {
      id: i + 1,
      width: w,
      doorCount: doorCount as 1 | 2,
      doorWidth: Math.round(doorWidth * 10) / 10,
      doorHeight: Math.round(doorHeight * 10) / 10,
    };
  });
}
export function generateCuttingList(input: CabinetInput, plan: CabinetResult[]): CuttingPart[] {
  const partsMap = new Map<string, CuttingPart>();
  const addPart = (name: string, length: number, width: number, qty: number, desc: string) => {
    const key = `${name}-${length}-${width}`;
    const existing = partsMap.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      partsMap.set(key, { name, length, width, quantity: qty, description: desc });
    }
  };
  plan.forEach(cab => {
    const { width } = cab;
    const { cabinetHeight: H, cabinetDepth: D, materialThickness: T, backPanelInset: B } = input;
    // Sides (Standard construction: sides go full height)
    addPart('Side Panel', H, D, 2, `Cabinet ${cab.id}`);
    // Bottom & Top (Between sides)
    const internalWidth = width - 2 * T;
    addPart('Bottom/Top Rail', internalWidth, D, 2, `Cabinet ${cab.id}`);
    // Back Panel (Inset)
    const backWidth = width - 2 * T;
    const backHeight = H - 2 * T;
    addPart('Back Panel (3mm)', backHeight, backWidth, 1, `Cabinet ${cab.id} - Inset ${B}mm`);
    // Doors
    addPart('Door', cab.doorHeight, cab.doorWidth, cab.doorCount, `Cabinet ${cab.id}`);
  });
  return Array.from(partsMap.values());
}