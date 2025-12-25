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
  hasToeKick: boolean;
  toeKickHeight: number;
  bottomInset: boolean;
  hasBackPanel: boolean;
  backPanelInsetToggle: boolean;
  numShelves: number;
}
export interface CuttingPart {
  name: string;
  quantity: number;
  length: number;
  width: number;
  description: string;
  area?: number; // cm2
}
export interface CabinetResult {
  id: number;
  width: number;
  height: number;
  depth: number;
  doorCount: 1 | 2;
  doorWidth: number;
  doorHeight: number;
  parts: CuttingPart[];
}
/**
 * Rounds to 1 decimal place with precision handling
 */
const round = (num: number) => Math.round(num * 10) / 10;
export function calculateCabinetPlan(input: CabinetInput): CabinetResult[] {
  const { totalWallLength, maxCabinetWidth, minCabinetWidth } = input;
  if (totalWallLength <= 0 || maxCabinetWidth <= 0) return [];
  // 1. Determine number of cabinets
  let n = Math.ceil(totalWallLength / maxCabinetWidth);
  let avgWidth = totalWallLength / n;
  if (avgWidth < minCabinetWidth && n > 1) {
    n = Math.floor(totalWallLength / minCabinetWidth);
    if (n < 1) n = 1;
  }
  // 2. Symmetrical Distribution Logic
  let widths: number[] = new Array(n).fill(0);
  if (n === 1) {
    widths[0] = totalWallLength;
  } else if (n === 2) {
    widths[0] = totalWallLength / 2;
    widths[1] = totalWallLength / 2;
  } else {
    const innerCount = n - 2;
    let targetInnerWidth = maxCabinetWidth;
    let remainingForEnds = totalWallLength - (innerCount * targetInnerWidth);
    if (remainingForEnds < minCabinetWidth * 2) {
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
  // Precision rounding and center correction
  const roundedWidths = widths.map(w => round(w));
  const sum = roundedWidths.reduce((a, b) => a + b, 0);
  const diff = round(totalWallLength - sum);
  // Correction applied to the first of the middle pair or middle cabinet
  const centerIdx = Math.floor((n - 1) / 2);
  roundedWidths[centerIdx] = round(roundedWidths[centerIdx] + diff);
  return roundedWidths.map((w, i) => {
    const cabId = i + 1;
    const doorCount = (input.forceSingleDoor || w < 60) ? 1 : 2;
    const doorHeight = input.cabinetHeight - (input.doorGap * 2);
    const doorWidth = (w - (doorCount + 1) * input.doorGap) / doorCount;
    const parts: CuttingPart[] = [];
    const H = input.cabinetHeight;
    const D = input.cabinetDepth;
    const T = input.materialThickness;
    const cabLabel = `Cabinet #${cabId}`;
    // Sides logic
    const sideHeight = input.hasToeKick ? H - input.toeKickHeight : H;
    parts.push({
      name: 'Side Panel',
      length: round(sideHeight),
      width: D,
      quantity: 2,
      description: `${cabLabel} (Left/Right)`
    });
    if (input.hasToeKick) {
      parts.push({
        name: 'Toe-kick Side Filler',
        length: input.toeKickHeight,
        width: D,
        quantity: 2,
        description: `${cabLabel} (Plinth Supports)`
      });
    }
    // Bottom Panel
    const bottomWidth = input.bottomInset ? w - 2 * T : w;
    parts.push({
      name: 'Bottom Panel',
      length: round(bottomWidth),
      width: D,
      quantity: 1,
      description: `${cabLabel} (Structural)`
    });
    // Top Rails
    const topRailWidth = w - 2 * T;
    parts.push({
      name: 'Top Support Rail',
      length: round(topRailWidth),
      width: 10,
      quantity: 2,
      description: `${cabLabel} (Top Bracing)`
    });
    // Back Panel
    if (input.hasBackPanel) {
      const bw = input.backPanelInsetToggle ? w - 2 * T : w;
      const bh = input.backPanelInsetToggle ? H - 2 * T : H;
      parts.push({
        name: 'Back Panel (3mm)',
        length: round(bh),
        width: round(bw),
        quantity: 1,
        description: `${cabLabel} (Backing)`
      });
    }
    // Shelves
    if (input.numShelves > 0) {
      parts.push({
        name: 'Internal Shelf',
        length: round(w - 2 * T),
        width: round(D - 1.5), // Increased clearance for shelves
        quantity: input.numShelves,
        description: `${cabLabel} (Adjustable)`
      });
    }
    // Doors
    const roundedDoorW = round(doorWidth);
    const roundedDoorH = round(doorHeight);
    parts.push({
      name: 'Front Door',
      length: roundedDoorH,
      width: roundedDoorW,
      quantity: doorCount,
      description: `${cabLabel} (Fascia)`
    });
    return {
      id: cabId,
      width: w,
      height: H,
      depth: D,
      doorCount: doorCount as 1 | 2,
      doorWidth: roundedDoorW,
      doorHeight: roundedDoorH,
      parts
    };
  });
}
export function generateCuttingList(input: CabinetInput, plan: CabinetResult[]): CuttingPart[] {
  const partsMap = new Map<string, CuttingPart>();
  plan.forEach(cab => {
    cab.parts.forEach(part => {
      const key = `${part.name}-${part.length}-${part.width}`;
      const existing = partsMap.get(key);
      if (existing) {
        existing.quantity += part.quantity;
      } else {
        partsMap.set(key, { ...part });
      }
    });
  });
  return Array.from(partsMap.values()).map(p => ({
    ...p,
    area: round(p.length * p.width * p.quantity)
  }));
}