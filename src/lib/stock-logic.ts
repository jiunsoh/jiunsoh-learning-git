export type StockItem = { [key: string]: string | number };

export interface Mappings {
  itemCode: string;
  qty: string;
  productName?: string;
}

export interface ProcessedItem {
  'Item Code': string;
  'Product Name': string;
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
  const mergedData: Map<string, { hqQty: number; retailQty: number; productName: string }> = new Map();

  const itemNames = new Map<string, string>();

  if (hqMapping.productName) {
    for (const item of hqData) {
      const itemCode = String(item[hqMapping.itemCode]);
      const productName = String(item[hqMapping.productName]);
      if (itemCode && productName) {
        itemNames.set(itemCode, productName);
      }
    }
  }

  if (retailMapping.productName) {
    for (const item of retailData) {
      const itemCode = String(item[retailMapping.itemCode]);
      if (itemCode && !itemNames.has(itemCode)) {
        const productName = String(item[retailMapping.productName]);
        if (productName) {
          itemNames.set(itemCode, productName);
        }
      }
    }
  }


  hqData.forEach((item) => {
    const itemCode = String(item[hqMapping.itemCode]);
    let qty = Number(item[hqMapping.qty]);
    if (isNaN(qty) || qty < 0) {
      qty = 0;
    }
    if (itemCode) {
      mergedData.set(itemCode, { hqQty: qty, retailQty: 0, productName: itemNames.get(itemCode) || 'N/A' });
    }
  });

  retailData.forEach((item) => {
    const itemCode = String(item[retailMapping.itemCode]);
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
        mergedData.set(itemCode, { hqQty: 0, retailQty: qty, productName: itemNames.get(itemCode) || 'N/A' });
      }
    }
  });


  const results: ProcessedItem[] = [];

  mergedData.forEach(({ hqQty, retailQty, productName }, itemCode) => {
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
      'Product Name': productName,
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
