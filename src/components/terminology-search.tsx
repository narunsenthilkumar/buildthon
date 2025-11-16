'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  terminologyData,
  type Terminology,
} from '@/lib/terminology-data';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileJson, Search as SearchIcon, Loader2 } from 'lucide-react';
import { lookupTerminology } from '@/ai/flows/lookup-terminology-flow';
import { generateProblemList } from '@/lib/fhir-generator';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

export function TerminologySearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<Terminology | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [externalResults, setExternalResults] = useState<Terminology[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const localFilteredData = useMemo(() => {
    if (!searchTerm) {
      return terminologyData;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return terminologyData.filter(
      (item) =>
        item.namasteTerm.toLowerCase().includes(lowercasedTerm) ||
        item.namasteCode.toLowerCase().includes(lowercasedTerm) ||
        item.icd11TmTerm.toLowerCase().includes(lowercasedTerm) ||
        item.icd11TmCode.toLowerCase().includes(lowercasedTerm) ||
        item.description.toLowerCase().includes(lowercasedTerm)
    );
  }, [searchTerm]);

  const filteredData = useMemo(() => {
    // Combine and remove duplicates, giving preference to local data
    const allResults = [...localFilteredData, ...externalResults];
    const uniqueResults = new Map<string, Terminology>();
    allResults.forEach(item => {
        // Use a composite key to better handle potential duplicates if IDs are not unique
        const key = `${item.namasteCode}-${item.icd11TmCode}`;
        if (!uniqueResults.has(key)) {
            uniqueResults.set(key, item);
        }
    });
    return Array.from(uniqueResults.values());
  }, [localFilteredData, externalResults]);
  
  const handleExternalSearch = useCallback(async () => {
    if (!searchTerm || localFilteredData.length > 0) {
      setExternalResults([]);
      return;
    };
    
    setIsLoading(true);
    setError(null);
    setExternalResults([]);

    try {
      const result = await lookupTerminology({ term: searchTerm });
      if (result) {
        const formattedResult: Terminology = {
          ...result,
          id: result.id || `lookup-${new Date().getTime()}`,
          system: result.system || 'NAMASTE',
          category: 'AI Generated', // Add category for AI results
        };
        setExternalResults([formattedResult]);
      } else {
        setError('No results found from external knowledge base.');
      }
    } catch (e: any) {
      console.error(e);
      setError('An error occurred while searching the external knowledge base.');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, localFilteredData.length]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localFilteredData.length === 0 && searchTerm) {
      handleExternalSearch();
    } else {
      setExternalResults([]);
    }
  };

  const handleShowDetails = (term: Terminology) => {
    setSelectedTerm(term);
    setIsDialogOpen(true);
  };
  
  const handleGenerateFhir = () => {
    if (!selectedTerm) return;
    const fhirBundle = generateProblemList(selectedTerm);
    navigator.clipboard.writeText(fhirBundle);
    toast({
      title: 'FHIR Bundle Copied!',
      description: 'The problem list has been copied to your clipboard.',
    });
  };

  return (
    <>
      <div className="flex flex-col gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Terminology Search</CardTitle>
                <CardDescription>Search for NAMASTE, ICD-11, and other medical terms across Ayurveda, Siddha, Yoga, and Homoeopathy.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <Input
                    placeholder="Search by term, code, or description..."
                    className="text-base"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                   <Button type="submit" className="px-6" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <SearchIcon />}
                    <span className="ml-2 hidden md:inline">Search</span>
                  </Button>
                </form>
            </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[25%] whitespace-nowrap">NAMASTE Term</TableHead>
                    <TableHead className="whitespace-nowrap">System</TableHead>
                    <TableHead className="whitespace-nowrap">ICD-11 TM2</TableHead>
                    <TableHead className="whitespace-nowrap">Category</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                         <div className="flex justify-center items-center gap-2 text-muted-foreground">
                          <Loader2 className="animate-spin h-5 w-5" />
                          <span>Searching external knowledge base...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                  {!isLoading && error && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-destructive">
                        {error}
                      </TableCell>
                    </TableRow>
                  )}
                  {!isLoading && filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="font-medium">{item.namasteTerm}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.namasteCode}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={item.id.startsWith('lookup-') ? "default" : "secondary"}>{item.system}</Badge>
                           {item.id.startsWith('lookup-') && <Badge variant="outline" className="ml-2 border-primary text-primary">AI</Badge>}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.icd11TmTerm}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.icd11TmCode}
                          </div>
                        </TableCell>
                        <TableCell>
                          {item.category}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShowDetails(item)}
                          >
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    !isLoading && (
                       <TableRow>
                          <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                          No results found. Try a different search term.
                          </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">
              {selectedTerm?.namasteTerm}
            </DialogTitle>
            <DialogDescription>
              {selectedTerm?.namasteCode} &bull; {selectedTerm?.system}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto px-1 pr-4">
            
            <div className="space-y-4 text-sm">
                <div className="grid grid-cols-3 gap-4">
                    <div className="font-semibold text-muted-foreground">Disease</div>
                    <div className="col-span-2">{selectedTerm?.namasteTerm}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="font-semibold text-muted-foreground">Category</div>
                    <div className="col-span-2">{selectedTerm?.category}</div>
                </div>
                 <div className="grid grid-cols-3 gap-4">
                    <div className="font-semibold text-muted-foreground">Description</div>
                    <div className="col-span-2">{selectedTerm?.description}</div>
                </div>
            </div>

            <Separator />
            
            <div className="space-y-4 text-sm">
                <div className="grid grid-cols-3 gap-4">
                    <div className="font-semibold text-muted-foreground">ICD-11 TM Code</div>
                    <div className="col-span-2 font-mono text-xs bg-muted/80 p-1 rounded-sm inline-block">{selectedTerm?.icd11TmCode}</div>
                </div>
                 <div className="grid grid-cols-3 gap-4">
                    <div className="font-semibold text-muted-foreground">ICD-11 TM Term</div>
                    <div className="col-span-2">{selectedTerm?.icd11TmTerm}</div>
                </div>
            </div>

            {selectedTerm?.symptoms && selectedTerm.symptoms.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-muted-foreground text-sm mb-3">Common Symptoms</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTerm.symptoms.map((symptom, index) => (
                      <Badge key={index} variant="outline" className="font-normal">{symptom}</Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

          </div>
          <DialogFooter className="sm:justify-between gap-2">
            <Button type="button" onClick={handleGenerateFhir} variant="outline" className="w-full sm:w-auto">
              <FileJson className="mr-2 h-4 w-4" />
              Copy FHIR ProblemList
            </Button>
            <DialogClose asChild>
              <Button type="button" className="w-full sm:w-auto">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
