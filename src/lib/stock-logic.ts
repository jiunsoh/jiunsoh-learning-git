export type StockItem = { [key: string]: string | number };

export interface Mappings {
  itemCode: string;
  qty: string;
}

export interface ProcessedItem {
  'Item Code': string;
  'HQ Qty': number;
  'Retail Qty': number;
  'Action Suggestion': 'Restock Retail' | 'Return to HQ' | 'Balanced';
  'Amount to Move': number;
}

export function processStockData(
  hqData: StockItem[],
  retailData: StockItem[],
  hqMapping: Mappings,
  retailMapping: Mappings,
  threshold: number
): ProcessedItem[] {
  const mergedData: Map<string, { hqQty: number; retailQty: number }> = new Map();

  hqData.forEach((item) => {
    const itemCode = item[hqMapping.itemCode] as string;
    let qty = Number(item[hqMapping.qty]);
    if (isNaN(qty) || qty < 0) {
      qty = 0;
    }
    if (itemCode) {
      mergedData.set(itemCode, { hqQty: qty, retailQty: 0 });
    }
  });

  retailData.forEach((item) => {
    const itemCode = item[retailMapping.itemCode] as string;
    let qty = Number(item[retailMapping.qty]);
    if (isNaN(qty)) {
      qty = 0;
    }
    if (itemCode) {
      if (mergedData.has(itemCode)) {
        const existing = mergedData.get(itemCode)!;
        existing.retailQty = qty;
        mergedData.set(itemCode, existing);
      } else {
        mergedData.set(itemCode, { hqQty: 0, retailQty: qty });
      }
    }
  });

  const results: ProcessedItem[] = [];

  mergedData.forEach(({ hqQty, retailQty }, itemCode) => {
    let action: 'Restock Retail' | 'Return to HQ' | 'Balanced' = 'Balanced';
    let amountToMove = 0;

    // Rule 1: Restock Retail
    if (retailQty <= threshold && hqQty > 0) {
      action = 'Restock Retail';
      const required = threshold - retailQty + 1; // Amount to get just above threshold
      amountToMove = Math.min(hqQty, required);
    } 
    // Rule 2: Return to HQ (interpreted as Retail having surplus and HQ being empty)
    else if (retailQty > threshold && hqQty === 0) {
      action = 'Return to HQ';
      // Suggest returning half of the surplus stock
      const surplus = retailQty - threshold;
      amountToMove = Math.floor(surplus / 2);
    }

    results.push({
      'Item Code': itemCode,
      'HQ Qty': hqQty,
      'Retail Qty': retailQty,
      'Action Suggestion': action,
      'Amount to Move': amountToMove,
    });
  });

  return results.sort((a, b) => {
    if (a['Action Suggestion'] === b['Action Suggestion']) {
        return 0;
    }
    if (a['Action Suggestion'] === 'Restock Retail') return -1;
    if (b['Action Suggestion'] === 'Restock Retail') return 1;
    if (a['Action Suggestion'] === 'Return to HQ') return -1;
    if (b['Action Suggestion'] === 'Return to HQ') return 1;
    return 0;
  });
}
