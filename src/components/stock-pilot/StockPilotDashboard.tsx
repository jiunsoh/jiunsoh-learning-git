"use client";

import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { processStockData, type StockItem, type Mappings, type ProcessedItem } from '@/lib/stock-logic';
import { FileUpload } from './FileUpload';
import { DataTable } from './DataTable';
import { Download, Rocket, BarChart2 } from 'lucide-react';

export function StockPilotDashboard() {
  const [hqFile, setHqFile] = useState<File | null>(null);
  const [ecommerceFile, setEcommerceFile] = useState<File | null>(null);
  
  const [hqHeaders, setHqHeaders] = useState<string[]>([]);
  const [ecommerceHeaders, setEcommerceHeaders] = useState<string[]>([]);

  const [hqData, setHqData] = useState<StockItem[]>([]);
  const [ecommerceData, setEcommerceData] = useState<StockItem[]>([]);

  const [hqMapping, setHqMapping] = useState<Mappings>({ itemCode: '', qty: '', productName: '' });
  const [ecommerceMapping, setEcommerceMapping] = useState<Mappings>({ itemCode: '', qty: '', productName: '' });

  const [threshold, setThreshold] = useState(2);
  const [processedData, setProcessedData] = useState<ProcessedItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFile = async (file: File, type: 'hq' | 'ecommerce') => {
    setIsLoading(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json<StockItem>(worksheet);
      
      const headers = json.length > 0 ? Object.keys(json[0]) : [];

      if (type === 'hq') {
        setHqFile(file);
        setHqData(json);
        setHqHeaders(headers);
        setHqMapping({ itemCode: '', qty: '', productName: '' });
      } else {
        setEcommerceFile(file);
        setEcommerceData(json);
        setEcommerceHeaders(headers);
        setEcommerceMapping({ itemCode: '', qty: '', productName: '' });
      }
      setProcessedData(null);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error reading file',
        description: 'There was an issue processing your Excel file. Please ensure it is a valid format.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcess = () => {
    setIsLoading(true);
    setTimeout(() => {
      try {
        const result = processStockData(hqData, ecommerceData, hqMapping, ecommerceMapping, threshold);
        setProcessedData(result);
        toast({
          title: 'Success!',
          description: `Processed ${result.length} items. Check out the suggestions.`,
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Processing Error',
          description: 'Could not process the data. Please check column mappings and file integrity.',
        });
      } finally {
        setIsLoading(false);
      }
    }, 500); // Simulate processing time for UX
  };

  const handleExport = () => {
    if (!processedData) return;
    const worksheet = XLSX.utils.json_to_sheet(processedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'StockPilot_Suggestions.xlsx');
    XLSX.writeFile(workbook, 'StockPilot_Suggestions.xlsx');
  };

  const isProcessable = useMemo(() => {
    return (
      hqFile &&
      ecommerceFile &&
      hqMapping.itemCode &&
      hqMapping.qty &&
      ecommerceMapping.itemCode &&
      ecommerceMapping.qty
    );
  }, [hqFile, ecommerceFile, hqMapping, ecommerceMapping]);

  return (
    <div className="max-w-screen-xl mx-auto p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-10">
        <h1 className="text-5xl font-bold font-headline text-primary tracking-tight flex items-center justify-center gap-3">
          <Rocket className="w-12 h-12" />
          StockPilot
        </h1>
        <p className="text-muted-foreground mt-3 text-lg">
          Balance your stock between HQ and Ecommerce with smart suggestions.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card className="lg:col-span-4 xl:col-span-3 shadow-lg">
          <CardHeader>
            <CardTitle>Control Panel</CardTitle>
            <CardDescription>Upload files and set parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <FileUpload label="HQ Stock File" file={hqFile} onFileSelect={(f) => handleFile(f, 'hq')} onClear={() => { setHqFile(null); setHqHeaders([]); setHqData([]); setHqMapping({ itemCode: '', qty: '', productName: '' }) }} />
              {hqHeaders.length > 0 && (
                <div className="space-y-3 p-4 border rounded-md bg-secondary/30">
                  <h4 className="font-semibold text-sm">HQ Column Mapping</h4>
                  <ColumnMapper headers={hqHeaders} mapping={hqMapping} setMapping={setHqMapping} />
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              <FileUpload label="Ecommerce Stock File" file={ecommerceFile} onFileSelect={(f) => handleFile(f, 'ecommerce')} onClear={() => { setEcommerceFile(null); setEcommerceHeaders([]); setEcommerceData([]); setEcommerceMapping({ itemCode: '', qty: '', productName: '' }) }} />
              {ecommerceHeaders.length > 0 && (
                <div className="space-y-3 p-4 border rounded-md bg-secondary/30">
                  <h4 className="font-semibold text-sm">Ecommerce Column Mapping</h4>
                  <ColumnMapper headers={ecommerceHeaders} mapping={ecommerceMapping} setMapping={setEcommerceMapping} />
                </div>
              )}
            </div>

            <Separator />
            
            <div className="space-y-3">
              <Label htmlFor="threshold">Low Stock Threshold: <span className="text-primary font-bold">{threshold}</span></Label>
              <Slider
                id="threshold"
                min={0}
                max={20}
                step={1}
                value={[threshold]}
                onValueChange={(value) => setThreshold(value[0])}
              />
            </div>
            
            <Button onClick={handleProcess} disabled={!isProcessable || isLoading} className="w-full">
              {isLoading ? 'Processing...' : 'Generate Suggestions'}
            </Button>
          </CardContent>
        </Card>

        <main className="lg:col-span-8 xl:col-span-9">
          <Card className="shadow-lg min-h-[600px]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Action Suggestions</CardTitle>
                <CardDescription>Recommended stock movements</CardDescription>
              </div>
              {processedData && (
                 <Button onClick={handleExport} variant="outline">
                   <Download className="mr-2 h-4 w-4" />
                   Export to Excel
                 </Button>
              )}
            </CardHeader>
            <CardContent>
              {isLoading && !processedData && (
                <div className="flex items-center justify-center h-96 flex-col gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    <p className="text-muted-foreground">Analyzing your data...</p>
                </div>
              )}
              {!processedData && !isLoading && (
                 <div className="flex flex-col items-center justify-center text-center h-96 rounded-lg border-2 border-dashed">
                    <BarChart2 className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold">Ready for Analysis</h3>
                    <p className="text-muted-foreground mt-2 max-w-sm">Upload your HQ and Ecommerce stock files, map the columns, and click 'Generate Suggestions' to see the results here.</p>
                 </div>
              )}
              {processedData && <DataTable data={processedData} />}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

const ColumnMapper = ({ headers, mapping, setMapping }: { headers: string[], mapping: Mappings, setMapping: (m: Mappings) => void }) => (
  <>
    <div>
      <Label className="text-xs">Item Code Column</Label>
      <Select value={mapping.itemCode} onValueChange={(value) => setMapping({ ...mapping, itemCode: value })}>
        <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
        <SelectContent>
          {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label className="text-xs">Quantity Column</Label>
      <Select value={mapping.qty} onValueChange={(value) => setMapping({ ...mapping, qty: value })}>
        <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
        <SelectContent>
          {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label className="text-xs">Product Name Column (Optional)</Label>
      <Select value={mapping.productName} onValueChange={(value) => setMapping({ ...mapping, productName: value })}>
        <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
        <SelectContent>
          {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  </>
);
