"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ProcessedItem } from '@/lib/stock-logic';
import { PackagePlus, PackageMinus, CheckCircle2 } from 'lucide-react';

interface DataTableProps {
  data: ProcessedItem[];
}

const actionStyles = {
  'Restock Ecommerce': 'bg-green-100 dark:bg-green-900/50',
  'Return to HQ': 'bg-orange-100 dark:bg-orange-900/50',
  'Balanced': '',
};

const actionIcons = {
    'Restock Ecommerce': <PackagePlus className="h-5 w-5 text-green-600 dark:text-green-400" />,
    'Return to HQ': <PackageMinus className="h-5 w-5 text-orange-600 dark:text-orange-400" />,
    'Balanced': <CheckCircle2 className="h-5 w-5 text-gray-500 dark:text-gray-400" />,
}

export function DataTable({ data }: DataTableProps) {
  if (data.length === 0) {
      return (
          <div className="text-center py-10">
              <p className="text-muted-foreground">No data to display. Process your files to see suggestions.</p>
          </div>
      );
  }
  return (
    <div className="rounded-md border max-h-[500px] overflow-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow>
            <TableHead>Item Code</TableHead>
            <TableHead>Product Name</TableHead>
            <TableHead className="text-center">HQ Qty</TableHead>
            <TableHead className="text-center">Ecommerce Qty</TableHead>
            <TableHead>Suggestion</TableHead>
            <TableHead className="text-right">Amount to Move</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index} className={cn(actionStyles[item['Action Suggestion']])}>
              <TableCell className="font-medium">{item['Item Code']}</TableCell>
              <TableCell>{item['Product Name']}</TableCell>
              <TableCell className="text-center">{item['HQ Qty']}</TableCell>
              <TableCell className="text-center">{item['Ecommerce Qty']}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                    {actionIcons[item['Action Suggestion']]}
                    <span>{item['Action Suggestion']}</span>
                </div>
              </TableCell>
              <TableCell className="text-right font-bold">
                {item['Amount to Move'] > 0 ? item['Amount to Move'] : '-'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
