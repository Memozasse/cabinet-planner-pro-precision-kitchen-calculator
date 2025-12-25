import React, { useState, useMemo } from 'react';
import { 
  Settings2, 
  Ruler, 
  Box, 
  DoorOpen, 
  ClipboardCopy, 
  Table as TableIcon, 
  ListOrdered,
  LayoutDashboard,
  Calculator
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { calculateCabinetPlan, generateCuttingList, CabinetInput } from '@/lib/cabinet-calculator';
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
  });
  const plan = useMemo(() => calculateCabinetPlan(inputs), [inputs]);
  const cuttingList = useMemo(() => generateCuttingList(inputs, plan), [inputs, plan]);
  const handleInputChange = (field: keyof CabinetInput, value: number | boolean) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };
  const copyCsv = () => {
    const headers = "Cabinet #,Width,Doors,Door Width,Door Height\n";
    const rows = plan.map(c => `${c.id},${c.width},${c.doorCount},${c.doorWidth},${c.doorHeight}`).join("\n");
    navigator.clipboard.writeText(headers + rows);
    toast.success("Cabinet plan copied to clipboard as CSV");
  };
  const stats = {
    totalCabinets: plan.length,
    minWidth: plan.length > 0 ? Math.min(...plan.map(p => p.width)) : 0,
    maxWidth: plan.length > 0 ? Math.max(...plan.map(p => p.width)) : 0,
    totalSpan: plan.reduce((sum, p) => sum + p.width, 0),
  };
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
              <p className="text-muted-foreground">Professional precision kitchen calculator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="static" />
            <Button variant="outline" onClick={copyCsv} className="gap-2">
              <ClipboardCopy className="w-4 h-4" /> Export CSV
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar - Controls */}
          <aside className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Ruler className="w-4 h-4" /> Dimensions (cm)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="totalWallLength">Total Wall Length</Label>
                  <Input 
                    id="totalWallLength" 
                    type="number" 
                    value={inputs.totalWallLength} 
                    onChange={e => handleInputChange('totalWallLength', parseFloat(e.target.value) || 0)} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxWidth">Max Width</Label>
                    <Input 
                      id="maxWidth" 
                      type="number" 
                      value={inputs.maxCabinetWidth} 
                      onChange={e => handleInputChange('maxCabinetWidth', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minWidth">Min Width</Label>
                    <Input 
                      id="minWidth" 
                      type="number" 
                      value={inputs.minCabinetWidth} 
                      onChange={e => handleInputChange('minCabinetWidth', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="height">Height</Label>
                    <Input 
                      id="height" 
                      type="number" 
                      value={inputs.cabinetHeight} 
                      onChange={e => handleInputChange('cabinetHeight', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="depth">Depth</Label>
                    <Input 
                      id="depth" 
                      type="number" 
                      value={inputs.cabinetDepth} 
                      onChange={e => handleInputChange('cabinetDepth', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Box className="w-4 h-4" /> Construction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="thickness">Board (cm)</Label>
                    <Input 
                      id="thickness" 
                      type="number" 
                      step="0.1" 
                      value={inputs.materialThickness} 
                      onChange={e => handleInputChange('materialThickness', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inset">Back Inset</Label>
                    <Input 
                      id="inset" 
                      type="number" 
                      step="0.1" 
                      value={inputs.backPanelInset} 
                      onChange={e => handleInputChange('backPanelInset', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <DoorOpen className="w-4 h-4" /> Door Rules
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="doorGap">Gap (cm)</Label>
                  <Input 
                    id="doorGap" 
                    type="number" 
                    step="0.1" 
                    value={inputs.doorGap} 
                    onChange={e => handleInputChange('doorGap', parseFloat(e.target.value) || 0)} 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="singleDoor">Force Single Door</Label>
                  <Switch 
                    id="singleDoor" 
                    checked={inputs.forceSingleDoor} 
                    onCheckedChange={checked => handleInputChange('forceSingleDoor', checked)} 
                  />
                </div>
              </CardContent>
            </Card>
          </aside>
          {/* Main Content - Results */}
          <main className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-accent/50 border-none">
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Cabinets</p>
                  <p className="text-2xl font-bold">{stats.totalCabinets}</p>
                </CardContent>
              </Card>
              <Card className="bg-accent/50 border-none">
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Min Width</p>
                  <p className="text-2xl font-bold font-mono">{stats.minWidth} cm</p>
                </CardContent>
              </Card>
              <Card className="bg-accent/50 border-none">
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Max Width</p>
                  <p className="text-2xl font-bold font-mono">{stats.maxWidth} cm</p>
                </CardContent>
              </Card>
              <Card className={`border-none ${Math.abs(stats.totalSpan - inputs.totalWallLength) < 0.1 ? 'bg-green-100/50 dark:bg-green-900/20' : 'bg-red-100/50 dark:bg-red-900/20'}`}>
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Precision</p>
                  <p className="text-2xl font-bold font-mono">{(stats.totalSpan).toFixed(1)} cm</p>
                </CardContent>
              </Card>
            </div>
            <Tabs defaultValue="plan" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="plan" className="gap-2">
                  <TableIcon className="w-4 h-4" /> Cabinet Plan
                </TabsTrigger>
                <TabsTrigger value="cutting" className="gap-2">
                  <ListOrdered className="w-4 h-4" /> Cutting List
                </TabsTrigger>
              </TabsList>
              <TabsContent value="plan" className="border rounded-xl bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">No.</TableHead>
                      <TableHead>Width (cm)</TableHead>
                      <TableHead>Doors</TableHead>
                      <TableHead>Door W (cm)</TableHead>
                      <TableHead>Door H (cm)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plan.map((cab) => (
                      <TableRow key={cab.id} className="hover:bg-accent/30 font-mono">
                        <TableCell className="font-medium">#{cab.id}</TableCell>
                        <TableCell>{cab.width.toFixed(1)}</TableCell>
                        <TableCell>{cab.doorCount}</TableCell>
                        <TableCell>{cab.doorWidth.toFixed(1)}</TableCell>
                        <TableCell>{cab.doorHeight.toFixed(1)}</TableCell>
                      </TableRow>
                    ))}
                    {plan.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                          Adjust dimensions to see calculation results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="cutting" className="border rounded-xl bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Part Name</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>L (cm)</TableHead>
                      <TableHead>W (cm)</TableHead>
                      <TableHead className="hidden md:table-cell">Description</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cuttingList.map((part, i) => (
                      <TableRow key={i} className="hover:bg-accent/30 font-mono">
                        <TableCell className="font-medium font-sans">{part.name}</TableCell>
                        <TableCell>{part.quantity}</TableCell>
                        <TableCell>{part.length.toFixed(1)}</TableCell>
                        <TableCell>{part.width.toFixed(1)}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground font-sans text-xs">
                          {part.description}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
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