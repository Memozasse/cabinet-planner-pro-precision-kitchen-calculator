import React, { useState, useMemo } from 'react';
import {
  Ruler,
  Box,
  DoorOpen,
  ClipboardCopy,
  Download,
  Table as TableIcon,
  ListOrdered,
  Calculator,
  ChevronDown,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { calculateCabinetPlan, generateCuttingList, CabinetInput, CabinetResult } from '@/lib/cabinet-calculator';
import { cn } from '@/lib/utils';
export function HomePage() {
  const [inputs, setInputs] = useState<CabinetInput>({
    totalWallLength: 300,
    maxCabinetWidth: 60,
    minCabinetWidth: 30,
    cabinetHeight: 72,
    cabinetDepth: 56,
    materialThickness: 1.8,
    backPanelInset: 0.3,
    doorGap: 0.3,
    forceSingleDoor: false,
    hasToeKick: false,
    toeKickHeight: 10,
    bottomInset: true,
    hasBackPanel: true,
    backPanelInsetToggle: true,
    numShelves: 0,
  });
  const [expandedCabinets, setExpandedCabinets] = useState<Set<number>>(new Set());
  const plan = useMemo(() => calculateCabinetPlan(inputs), [inputs]);
  const cuttingList = useMemo(() => generateCuttingList(inputs, plan), [inputs, plan]);
  const handleInputChange = (field: keyof CabinetInput, value: number | boolean) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };
  const toggleCabinet = (id: number) => {
    const next = new Set(expandedCabinets);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedCabinets(next);
  };
  const validate = (val: number) => val > 0;
  const exportCsv = (mode: 'copy' | 'download') => {
    const headers = "Part Name,Quantity,Length (cm),Width (cm),Area (cm2),Description\n";
    const rows = cuttingList.map(p => 
      `"${p.name}",${p.quantity},${p.length},${p.width},${p.area},"${p.description}"`
    ).join("\n");
    const content = headers + rows;
    if (mode === 'copy') {
      navigator.clipboard.writeText(content);
      toast.success("Cutting list copied to clipboard");
    } else {
      const blob = new Blob([content], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cabinet-cutting-list-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Downloading CSV file...");
    }
  };
  const totalArea = cuttingList.reduce((sum, p) => sum + (p.area || 0), 0);
  const sheetUsage = (totalArea / (244 * 122)).toFixed(2); // Standard 8x4 sheet approx
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b pb-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg">
              <Calculator className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Cabinet Planner Pro</h1>
              <p className="text-muted-foreground">Precision engineering for bespoke cabinetry</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="static" />
            <Button variant="outline" size="sm" onClick={() => exportCsv('copy')} className="gap-2">
              <ClipboardCopy className="w-4 h-4" /> Copy CSV
            </Button>
            <Button variant="default" size="sm" onClick={() => exportCsv('download')} className="gap-2 bg-orange-600 hover:bg-orange-700">
              <Download className="w-4 h-4" /> Download CSV
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"><Ruler className="w-4 h-4" /> Dimensions</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="totalWallLength">Wall Length (cm)</Label>
                  <Input id="totalWallLength" type="number" value={inputs.totalWallLength} onChange={e => handleInputChange('totalWallLength', parseFloat(e.target.value) || 0)} />
                  {!validate(inputs.totalWallLength) && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Required &gt; 0</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="maxWidth">Max Cab Width</Label>
                    <Input id="maxWidth" type="number" value={inputs.maxCabinetWidth} onChange={e => handleInputChange('maxCabinetWidth', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="height">Overall Height</Label>
                    <Input id="height" type="number" value={inputs.cabinetHeight} onChange={e => handleInputChange('cabinetHeight', parseFloat(e.target.value) || 0)} />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"><Box className="w-4 h-4" /> Construction</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="hasToeKick">Toe-kick Plinth</Label>
                  <Switch id="hasToeKick" checked={inputs.hasToeKick} onCheckedChange={v => handleInputChange('hasToeKick', v)} />
                </div>
                {inputs.hasToeKick && (
                  <div className="pl-4 border-l-2 border-accent space-y-2">
                    <Label htmlFor="toeKickHeight">Toe-kick Height (cm)</Label>
                    <Input id="toeKickHeight" type="number" value={inputs.toeKickHeight} onChange={e => handleInputChange('toeKickHeight', parseFloat(e.target.value) || 0)} />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <Label htmlFor="bottomInset">Bottom Inset (internal)</Label>
                  <Switch id="bottomInset" checked={inputs.bottomInset} onCheckedChange={v => handleInputChange('bottomInset', v)} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="hasBackPanel">Back Panel</Label>
                  <Switch id="hasBackPanel" checked={inputs.hasBackPanel} onCheckedChange={v => handleInputChange('hasBackPanel', v)} />
                </div>
                {inputs.hasBackPanel && (
                  <div className="flex items-center justify-between pl-4 border-l-2 border-accent">
                    <Label htmlFor="backPanelInsetToggle" className="text-xs">Inset back panel</Label>
                    <Switch id="backPanelInsetToggle" checked={inputs.backPanelInsetToggle} onCheckedChange={v => handleInputChange('backPanelInsetToggle', v)} />
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"><DoorOpen className="w-4 h-4" /> Interior & Doors</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="numShelves">Shelves per Cabinet</Label>
                  <Input id="numShelves" type="number" min="0" value={inputs.numShelves} onChange={e => handleInputChange('numShelves', parseInt(e.target.value) || 0)} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="singleDoor">Force Single Door</Label>
                  <Switch id="singleDoor" checked={inputs.forceSingleDoor} onCheckedChange={v => handleInputChange('forceSingleDoor', v)} />
                </div>
              </CardContent>
            </Card>
          </aside>
          <main className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Cabinets" value={plan.length} />
              <MetricCard label="Wall Coverage" value={`${(plan.reduce((s, p) => s + p.width, 0)).toFixed(1)} cm`} />
              <MetricCard label="Total Area" value={`${(totalArea / 10000).toFixed(2)} m²`} />
              <MetricCard label="Est. Sheets" value={sheetUsage} sublabel="244x122 standard" />
            </div>
            <Tabs defaultValue="plan" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="plan" className="gap-2"><TableIcon className="w-4 h-4" /> Detailed Plan</TabsTrigger>
                <TabsTrigger value="cutting" className="gap-2"><ListOrdered className="w-4 h-4" /> Master Cut List</TabsTrigger>
              </TabsList>
              <TabsContent value="plan" className="mt-4 border rounded-lg bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Cabinet</TableHead>
                      <TableHead>Width</TableHead>
                      <TableHead>Doors</TableHead>
                      <TableHead className="text-right">Door Size</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plan.map(cab => (
                      <React.Fragment key={cab.id}>
                        <TableRow className="cursor-pointer hover:bg-accent/50 group" onClick={() => toggleCabinet(cab.id)}>
                          <TableCell>{expandedCabinets.has(cab.id) ? <ChevronDown className="w-4 h-4"/> : <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground"/>}</TableCell>
                          <TableCell className="font-medium">#{cab.id}</TableCell>
                          <TableCell className="font-mono">{cab.width.toFixed(1)} cm</TableCell>
                          <TableCell>{cab.doorCount}x</TableCell>
                          <TableCell className="text-right font-mono text-xs">{cab.doorWidth.toFixed(1)} x {cab.doorHeight.toFixed(1)}</TableCell>
                        </TableRow>
                        {expandedCabinets.has(cab.id) && (
                          <TableRow className="bg-muted/30">
                            <TableCell colSpan={5} className="p-0">
                              <div className="px-12 py-4">
                                <Table>
                                  <TableHeader><TableRow className="hover:bg-transparent border-none"><TableHead className="h-8 text-2xs uppercase">Part</TableHead><TableHead className="h-8 text-2xs uppercase">Qty</TableHead><TableHead className="h-8 text-2xs uppercase text-right">Dimensions (cm)</TableHead></TableRow></TableHeader>
                                  <TableBody>
                                    {cab.parts.map((p, idx) => (
                                      <TableRow key={idx} className="border-none hover:bg-transparent"><TableCell className="py-1 text-xs">{p.name}</TableCell><TableCell className="py-1 text-xs">{p.quantity}</TableCell><TableCell className="py-1 text-xs text-right font-mono">{p.length.toFixed(1)} x {p.width.toFixed(1)}</TableCell></TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="cutting" className="mt-4 border rounded-lg bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Part Description</TableHead>
                      <TableHead className="text-center">Qty</TableHead>
                      <TableHead>Length</TableHead>
                      <TableHead>Width</TableHead>
                      <TableHead className="text-right">Area (cm²)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cuttingList.map((part, i) => (
                      <TableRow key={i} className="font-mono text-sm">
                        <TableCell className="font-sans font-medium">{part.name}</TableCell>
                        <TableCell className="text-center">{part.quantity}</TableCell>
                        <TableCell>{part.length.toFixed(1)}</TableCell>
                        <TableCell>{part.width.toFixed(1)}</TableCell>
                        <TableCell className="text-right">{(part.area || 0).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow className="bg-muted/50 font-bold">
                      <TableCell colSpan={4}>Total Surface Area</TableCell>
                      <TableCell className="text-right font-mono">{totalArea.toLocaleString()} cm²</TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
function MetricCard({ label, value, sublabel }: { label: string; value: string | number; sublabel?: string }) {
  return (
    <Card className="bg-accent/30 border-none shadow-none">
      <CardContent className="pt-6">
        <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        {sublabel && <p className="text-[10px] text-muted-foreground mt-1">{sublabel}</p>}
      </CardContent>
    </Card>
  );
}