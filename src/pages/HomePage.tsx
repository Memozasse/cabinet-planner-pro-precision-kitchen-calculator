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
  AlertCircle,
  Printer,
  Info,
  Languages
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
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { calculateCabinetPlan, generateCuttingList, CabinetInput } from '@/lib/cabinet-calculator';
import { cn } from '@/lib/utils';
import { useI18n } from '@/hooks/use-i18n';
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
  // Auxiliary state for raw input string handling to prevent "jumpy" UI
  const { t, lang, setLang, isRtl } = useI18n();
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [expandedCabinets, setExpandedCabinets] = useState<Set<number>>(new Set());
  const plan = useMemo(() => calculateCabinetPlan(inputs), [inputs]);
  const cuttingList = useMemo(() => generateCuttingList(inputs, plan), [inputs, plan]);
  const handleInputChange = (field: keyof CabinetInput, value: string) => {
    setInputValues(prev => ({ ...prev, [field]: value }));
    const num = parseFloat(value);
    if (!isNaN(num)) {
      setInputs(prev => ({ ...prev, [field]: num }));
    }
  };
  const toggleCabinet = (id: number) => {
    const next = new Set(expandedCabinets);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedCabinets(next);
  };
  const exportCsv = (mode: 'copy' | 'download') => {
    const timestamp = new Date().toISOString();
    const summary = `${t('csvSummary')}\n${t('csvWallLength')},${inputs.totalWallLength}\n${t('csvTotalCabinets')},${plan.length}\n${t('csvTotalArea')},${totalArea} cm2\n${t('csvGenerated')},${timestamp}\n\n`;
    const planHeader = `${t('csvPlanHeader')}\nCabinet ID,Width (cm),Height (cm),Depth (cm),Door Count,Door Size (W x H)\n`;
    const planRows = plan.map(c =>
      `${c.id},${c.width},${c.height},${c.depth},${c.doorCount},"${c.doorWidth} x ${c.doorHeight}"`
    ).join("\n");
    const cuttingHeader = `\n\n${t('csvMasterHeader')}\nPart Name,Quantity,Length (cm),Width (cm),Total Area (cm2),Description\n`;
    const cuttingRows = cuttingList.map(p =>
      `"${p.name}",${p.quantity},${p.length},${p.width},${p.area},"${p.description}"`
    ).join("\n");
    const content = summary + planHeader + planRows + cuttingHeader + cuttingRows;
    if (mode === 'copy') {
      navigator.clipboard.writeText(content);
      toast.success(t('toastCopySuccess'));
    } else {
      const blob = new Blob([content], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cabinet-project-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(t('toastDownload'));
    }
  };
  const handlePrint = () => window.print();
  const totalArea = cuttingList.reduce((sum, p) => sum + (p.area || 0), 0);
  const sheetArea = 244 * 122; // cm2
  const theoreticalSheets = (totalArea / sheetArea).toFixed(2);
  const realisticSheets = (parseFloat(theoreticalSheets) * 1.15).toFixed(1); // 15% waste factor
  const isValid = inputs.totalWallLength > 0 && inputs.maxCabinetWidth > 0 && inputs.maxCabinetWidth <= inputs.totalWallLength;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 print:p-0">
      <div className="py-8 md:py-10 lg:py-12 print:py-0">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b pb-6 print:mb-4 print:pb-2">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg print:hidden">
              <Calculator className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('appTitle')}</h1>
              <p className="text-muted-foreground print:text-xs">{t('appSubTitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9"><Languages className="w-4 h-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLang('en')} className={cn(lang === 'en' && "bg-accent font-bold")}>English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLang('ar')} className={cn(lang === 'ar' && "bg-accent font-bold")}>العربية</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle className="static" />
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
              <Printer className="w-4 h-4" /> {t('print')}
            </Button>
            <Button variant="default" size="sm" onClick={() => exportCsv('download')} className="gap-2 bg-orange-600 hover:bg-orange-700">
              <Download className="w-4 h-4" /> {t('export')}
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inputs Section */}
          <aside className="lg:col-span-4 space-y-6 print:hidden">
            <Card className="border-accent/40 shadow-sm">
              <CardHeader className="pb-3 border-b bg-muted/20">
                <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-orange-600" /> {t('siteDimensions')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="totalWallLength">{t('wallSpan')}</Label>
                    {inputs.totalWallLength <= 0 && <Badge variant="destructive" className="h-4 text-[8px]">{t('required')}</Badge>}
                  </div>
                  <Input
                    id="totalWallLength"
                    type="number" 
                    placeholder="e.g. 300"
                    value={inputValues.totalWallLength ?? inputs.totalWallLength} 
                    onChange={e => handleInputChange('totalWallLength', e.target.value)} 
                    className={cn(inputs.totalWallLength <= 0 && "border-destructive")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxWidth">{t('maxCabinet')}</Label>
                    <Input id="maxWidth" type="number" value={inputValues.maxCabinetWidth ?? inputs.maxCabinetWidth} onChange={e => handleInputChange('maxCabinetWidth', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">{t('totalHeight')}</Label>
                    <Input id="height" type="number" value={inputValues.cabinetHeight ?? inputs.cabinetHeight} onChange={e => handleInputChange('cabinetHeight', e.target.value)} />
                  </div>
                </div>
                {inputs.maxCabinetWidth > inputs.totalWallLength && (
                  <p className="text-[10px] text-destructive flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3"/> {t('maxWidthError')}
                  </p>
                )}
              </CardContent>
            </Card>
            <Card className="border-accent/40 shadow-sm">
              <CardHeader className="pb-3 border-b bg-muted/20">
                <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                  <Box className="w-4 h-4 text-orange-600" /> {t('carcassConfig')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="hasToeKick" className="cursor-pointer">{t('enableToeKick')}</Label>
                  <Switch id="hasToeKick" checked={inputs.hasToeKick} onCheckedChange={v => setInputs(p => ({...p, hasToeKick: v}))} />
                </div>
                {inputs.hasToeKick && (
                  <div className={cn("border-primary/20 space-y-2 py-1 animate-in slide-in-from-left-2 duration-200", isRtl ? "pr-4 border-r-2" : "pl-4 border-l-2")}>
                    <Label htmlFor="toeKickHeight" className="text-xs text-muted-foreground">{t('plinthHeight')}</Label>
                    <Input id="toeKickHeight" type="number" className="h-8" value={inputValues.toeKickHeight ?? inputs.toeKickHeight} onChange={e => handleInputChange('toeKickHeight', e.target.value)} />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <Label htmlFor="bottomInset" className="cursor-pointer">{t('internalBottom')}</Label>
                  <Switch id="bottomInset" checked={inputs.bottomInset} onCheckedChange={v => setInputs(p => ({...p, bottomInset: v}))} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="hasBackPanel" className="cursor-pointer">{t('includeBack')}</Label>
                  <Switch id="hasBackPanel" checked={inputs.hasBackPanel} onCheckedChange={v => setInputs(p => ({...p, hasBackPanel: v}))} />
                </div>
              </CardContent>
            </Card>
            <Card className="border-accent/40 shadow-sm">
              <CardHeader className="pb-3 border-b bg-muted/20">
                <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                  <DoorOpen className="w-4 h-4 text-orange-600" /> {t('doorsInternal')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="numShelves">{t('shelvesPerUnit')}</Label>
                  <Input id="numShelves" type="number" min="0" value={inputValues.numShelves ?? inputs.numShelves} onChange={e => handleInputChange('numShelves', e.target.value)} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="singleDoor" className="cursor-pointer">{t('forceSingle')}</Label>
                  <Switch id="singleDoor" checked={inputs.forceSingleDoor} onCheckedChange={v => setInputs(p => ({...p, forceSingleDoor: v}))} />
                </div>
                <div className="pt-2 border-t text-[10px] text-muted-foreground flex items-center gap-2">
                  <Info className="w-3 h-3" /> {t('defaultDoorRule')}
                </div>
              </CardContent>
            </Card>
          </aside>
          {/* Results Section */}
          <main className="lg:col-span-8 space-y-6">
            {!isValid ? (
              <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-muted/20 p-8 text-center">
                <AlertCircle className="w-10 h-10 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">{t('invalidConfig')}</h3>
                <p className="text-sm text-muted-foreground max-w-xs">{t('invalidDesc')}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:flex print:gap-8 print:mb-4">
                  <MetricCard label={t('units')} value={plan.length} />
                  <MetricCard label={t('span')} value={`${(plan.reduce((s, p) => s + p.width, 0)).toFixed(1)} cm`} />
                  <MetricCard label={t('area')} value={`${(totalArea / 10000).toFixed(2)} m²`} />
                  <MetricCard label={t('estSheets')} value={realisticSheets} sublabel={t('wasteFactor')} />
                </div>
                <Tabs defaultValue="plan" className="w-full print:hidden">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="plan" className="gap-2"><TableIcon className="w-4 h-4" /> {t('projectPlan')}</TabsTrigger>
                    <TabsTrigger value="cutting" className="gap-2"><ListOrdered className="w-4 h-4" /> {t('masterCutList')}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="plan" className="mt-4 border rounded-xl bg-card shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow>
                          <TableHead className="w-10"></TableHead>
                          <TableHead>{t('cabinet')}</TableHead>
                          <TableHead>{t('width')}</TableHead>
                          <TableHead>{t('doors')}</TableHead>
                          <TableHead className={cn(isRtl ? "text-left" : "text-right")}>{t('doorSize')}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {plan.map(cab => (
                          <React.Fragment key={cab.id}>
                            <TableRow className="cursor-pointer hover:bg-accent/30 group" onClick={() => toggleCabinet(cab.id)}>
                              <TableCell>{expandedCabinets.has(cab.id) ? <ChevronDown className="w-4 h-4"/> : (isRtl ? <ChevronRight className="w-4 h-4 rotate-180 text-muted-foreground group-hover:text-foreground"/> : <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground"/>)}</TableCell>
                              <TableCell className="font-semibold">{t('unitHash')}{cab.id}</TableCell>
                              <TableCell className="font-mono font-medium" dir="ltr">{cab.width.toFixed(1)}</TableCell>
                              <TableCell className="text-muted-foreground">{cab.doorCount}x {t('front')}</TableCell>
                              <TableCell className={cn("font-mono text-xs", isRtl ? "text-left" : "text-right")} dir="ltr">{cab.doorWidth.toFixed(1)} x {cab.doorHeight.toFixed(1)}</TableCell>
                            </TableRow>
                            {expandedCabinets.has(cab.id) && (
                              <TableRow className="bg-muted/10 border-b-2">
                                <TableCell colSpan={5} className="p-0">
                                  <div className={cn("py-4 bg-background/50", isRtl ? "pr-12 pl-4" : "pl-12 pr-4")}>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-orange-600 mb-2">{t('partsBreakdown')}</h4>
                                    <Table>
                                      <TableHeader>
                                        <TableRow className="hover:bg-transparent border-none">
                                          <TableHead className="h-8 text-[10px] uppercase">{t('partName')}</TableHead>
                                          <TableHead className="h-8 text-[10px] uppercase">{t('qty')}</TableHead>
                                          <TableHead className={cn("h-8 text-[10px] uppercase", isRtl ? "text-left" : "text-right")}>{t('sizeLW')}</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {cab.parts.map((p, idx) => (
                                          <TableRow key={idx} className="border-none hover:bg-transparent group/part">
                                            <TableCell className="py-1 text-xs">{t(p.name.toLowerCase().replace(/ /g, '').replace(/[\(\)]/g, '') as any) || p.name}</TableCell>
                                            <TableCell className="py-1 text-xs font-mono">{p.quantity}</TableCell>
                                            <TableCell className={cn("py-1 text-xs font-mono", isRtl ? "text-left" : "text-right")} dir="ltr">{p.length.toFixed(1)} x {p.width.toFixed(1)}</TableCell>
                                          </TableRow>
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
                  <TabsContent value="cutting" className="mt-4 border rounded-xl bg-card shadow-sm overflow-hidden">
                    <MasterCuttingTable cuttingList={cuttingList} totalArea={totalArea} isRtl={isRtl} t={t} />
                  </TabsContent>
                </Tabs>
                {/* Print Only View */}
                <div className="hidden print:block space-y-8">
                  <div className="border-b-2 border-primary pb-2">
                    <h2 className="text-xl font-bold uppercase tracking-wider">{t('projectPlan')}</h2>
                  </div>
                  <Table className="border-2">
                    <TableHeader className="bg-muted">
                      <TableRow>
                        <TableHead>{t('cabinet')}</TableHead>
                        <TableHead>{t('width')}</TableHead>
                        <TableHead>{t('doors')}</TableHead>
                        <TableHead className={cn(isRtl ? "text-left" : "text-right")}>{t('doorSize')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {plan.map(c => (
                        <TableRow key={c.id}>
                          <TableCell className="font-bold">{t('unitHash')}{c.id}</TableCell>
                          <TableCell className="font-mono" dir="ltr">{c.width.toFixed(1)} cm</TableCell>
                          <TableCell>{c.doorCount}x</TableCell>
                          <TableCell className={cn("font-mono", isRtl ? "text-left" : "text-right")} dir="ltr">{c.doorWidth.toFixed(1)} x {c.doorHeight.toFixed(1)} cm</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="border-b-2 border-primary pb-2 pt-8">
                    <h2 className="text-xl font-bold uppercase tracking-wider">{t('masterCutList')}</h2>
                  </div>
                  <MasterCuttingTable cuttingList={cuttingList} totalArea={totalArea} isRtl={isRtl} t={t} />
                </div>
              </>
            )}
          </main>
        </div>
      </div>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
function MasterCuttingTable({ cuttingList, totalArea, isRtl, t }: { cuttingList: any[], totalArea: number, isRtl: boolean, t: any }) {
  return (
    <Table>
      <TableHeader className="bg-muted/30">
        <TableRow>
          <TableHead>{t('partIdentifier')}</TableHead>
          <TableHead className="text-center">{t('qty')}</TableHead>
          <TableHead>{t('lengthCm')}</TableHead>
          <TableHead>{t('widthCm')}</TableHead>
          <TableHead className={cn(isRtl ? "text-left" : "text-right")}>{t('areaCm2')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {cuttingList.map((part, i) => (
          <TableRow key={i} className="font-mono text-sm group hover:bg-accent/20">
            <TableCell className="font-sans font-semibold">
              <span className="text-primary">{t(part.name.toLowerCase().replace(/ /g, '').replace(/[\(\)]/g, '') as any) || part.name}</span>
              <div className="text-[10px] text-muted-foreground font-normal">{part.description}</div>
            </TableCell>
            <TableCell className="text-center font-bold">{part.quantity}</TableCell>
            <TableCell dir="ltr">{part.length.toFixed(1)}</TableCell>
            <TableCell dir="ltr">{part.width.toFixed(1)}</TableCell>
            <TableCell className={cn("text-muted-foreground", isRtl ? "text-left" : "text-right")} dir="ltr">{(part.area || 0).toLocaleString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className="bg-muted/50 font-bold">
          <TableCell colSpan={4} className="text-base">{t('totalCompositeArea')}</TableCell>
          <TableCell className={cn("font-mono text-base", isRtl ? "text-left" : "text-right")} dir="ltr">{totalArea.toLocaleString()} cm²</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
function MetricCard({ label, value, sublabel }: { label: string; value: string | number; sublabel?: string }) {
  return (
    <Card className="bg-accent/20 border-none shadow-none print:bg-transparent print:border print:border-muted">
      <CardContent className="pt-6 pb-4">
        <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-bold tracking-tight text-foreground font-mono">{value}</p>
        {sublabel && <p className="text-[9px] text-muted-foreground mt-1 leading-tight">{sublabel}</p>}
      </CardContent>
    </Card>
  );
}