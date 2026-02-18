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
  'Ecommerce Qty': number;
  'Action Suggestion': 'Restock Ecommerce' | 'Return to HQ' | 'Balanced';
  'Amount to Move': number;
}

export function processStockData(
  hqData: StockItem[],
  ecommerceData: StockItem[],
  hqMapping: Mappings,
  ecommerceMapping: Mappings,
  threshold: number
): ProcessedItem[] {
  const mergedData: Map<string, { hqQty: number; ecommerceQty: number; productName: string }> = new Map();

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

  if (ecommerceMapping.productName) {
    for (const item of ecommerceData) {
      const itemCode = String(item[ecommerceMapping.itemCode]);
      if (itemCode && !itemNames.has(itemCode)) {
        const productName = String(item[ecommerceMapping.productName]);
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
      mergedData.set(itemCode, { hqQty: qty, ecommerceQty: 0, productName: itemNames.get(itemCode) || 'N/A' });
    }
  });

  ecommerceData.forEach((item) => {
    const itemCode = String(item[ecommerceMapping.itemCode]);
    let qty = Number(item[ecommerceMapping.qty]);
    if (isNaN(qty)) {
      qty = 0;
    }
    if (itemCode) {
      if (mergedData.has(itemCode)) {
        const existing = mergedData.get(itemCode)!;
        existing.ecommerceQty = qty;
        mergedData.set(itemCode, existing);
      } else {
        mergedData.set(itemCode, { hqQty: 0, ecommerceQty: qty, productName: itemNames.get(itemCode) || 'N/A' });
      }
    }
  });


  const results: ProcessedItem[] = [];

  mergedData.forEach(({ hqQty, ecommerceQty, productName }, itemCode) => {
    let action: 'Restock Ecommerce' | 'Return to HQ' | 'Balanced' = 'Balanced';
    let amountToMove = 0;

    // Rule 1: Restock Ecommerce
    if (ecommerceQty <= threshold && hqQty > 0) {
      action = 'Restock Ecommerce';
      const required = threshold - ecommerceQty + 1; // Amount to get just above threshold
      amountToMove = Math.min(hqQty, required);
    } 
    // Rule 2: Return to HQ (interpreted as Ecommerce having surplus and HQ being empty)
    else if (ecommerceQty > threshold && hqQty === 0) {
      action = 'Return to HQ';
      // Suggest returning half of the surplus stock
      const surplus = ecommerceQty - threshold;
      amountToMove = Math.floor(surplus / 2);
    }

    results.push({
      'Item Code': itemCode,
      'Product Name': productName,
      'HQ Qty': hqQty,
      'Ecommerce Qty': ecommerceQty,
      'Action Suggestion': action,
      'Amount to Move': amountToMove,
    });
  });

  return results.sort((a, b) => {
    if (a['Action Suggestion'] === b['Action Suggestion']) {
        return 0;
    }
    if (a['Action Suggestion'] === 'Restock Ecommerce') return -1;
    if (b['Action Suggestion'] === 'Restock Ecommerce') return 1;
    if (a['Action Suggestion'] === 'Return to HQ') return -1;
    if (b['Action Suggestion'] === 'Return to HQ') return 1;
    return 0;
  });
}
