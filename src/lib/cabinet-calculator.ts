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
  // New Phase 2 Fields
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
  const roundedWidths = widths.map(w => Math.round(w * 10) / 10);
  const sum = roundedWidths.reduce((a, b) => a + b, 0);
  const diff = Math.round((totalWallLength - sum) * 10) / 10;
  const centerIdx = Math.floor((n - 1) / 2);
  roundedWidths[centerIdx] = Math.round((roundedWidths[centerIdx] + diff) * 10) / 10;
  return roundedWidths.map((w, i) => {
    const cabId = i + 1;
    const doorCount = (input.forceSingleDoor || w < 60) ? 1 : 2;
    const doorHeight = input.cabinetHeight - (input.doorGap * 2);
    const doorWidth = (w - (doorCount + 1) * input.doorGap) / doorCount;
    const parts: CuttingPart[] = [];
    const H = input.cabinetHeight;
    const D = input.cabinetDepth;
    const T = input.materialThickness;
    // Sides logic
    const sideHeight = input.hasToeKick ? H - input.toeKickHeight : H;
    parts.push({ 
      name: 'Side Panel', 
      length: Math.round(sideHeight * 10) / 10, 
      width: D, 
      quantity: 2, 
      description: `Cabinet ${cabId}` 
    });
    if (input.hasToeKick) {
      parts.push({ 
        name: 'Toe-kick Filler', 
        length: input.toeKickHeight, 
        width: D, 
        quantity: 2, 
        description: `Cabinet ${cabId}` 
      });
    }
    // Bottom & Top Rails
    const bottomWidth = input.bottomInset ? w - 2 * T : w;
    parts.push({ 
      name: 'Bottom Panel', 
      length: Math.round(bottomWidth * 10) / 10, 
      width: D, 
      quantity: 1, 
      description: `Cabinet ${cabId}` 
    });
    // Top Rails (Standard: 2 rails)
    const topRailWidth = w - 2 * T;
    parts.push({ 
      name: 'Top Rail', 
      length: Math.round(topRailWidth * 10) / 10, 
      width: 10, // Standard 10cm rail
      quantity: 2, 
      description: `Cabinet ${cabId}` 
    });
    // Back Panel
    if (input.hasBackPanel) {
      const bw = input.backPanelInsetToggle ? w - 2 * T : w;
      const bh = input.backPanelInsetToggle ? H - 2 * T : H;
      parts.push({ 
        name: 'Back Panel (3mm)', 
        length: Math.round(bh * 10) / 10, 
        width: Math.round(bw * 10) / 10, 
        quantity: 1, 
        description: `Cabinet ${cabId}` 
      });
    }
    // Shelves
    if (input.numShelves > 0) {
      parts.push({ 
        name: 'Internal Shelf', 
        length: Math.round((w - 2 * T) * 10) / 10, 
        width: Math.round((D - 1) * 10) / 10, // 1cm depth clearance
        quantity: input.numShelves, 
        description: `Cabinet ${cabId}` 
      });
    }
    // Doors
    const roundedDoorW = Math.round(doorWidth * 10) / 10;
    const roundedDoorH = Math.round(doorHeight * 10) / 10;
    parts.push({ 
      name: 'Door', 
      length: roundedDoorH, 
      width: roundedDoorW, 
      quantity: doorCount, 
      description: `Cabinet ${cabId}` 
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
    area: Math.round((p.length * p.width * p.quantity) * 10) / 10
  }));
}