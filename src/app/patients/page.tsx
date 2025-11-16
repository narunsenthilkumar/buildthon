'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, UserPlus, Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { terminologyData, type Terminology } from '@/lib/terminology-data';
import { samplePatientData, type PatientRecord } from '@/data/patient-data';

export default function PatientsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [patients, setPatients] = useState<PatientRecord[]>(samplePatientData);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [selectedTermId, setSelectedTermId] = useState<string>('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/signin');
    }
  }, [user, isUserLoading, router]);

  const selectedTerm = useMemo(() => {
    return terminologyData.find((t) => t.id === selectedTermId);
  }, [selectedTermId]);

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile || !selectedTerm) {
      toast({
        title: 'Missing Information',
        description: 'Please fill out all fields to add a patient.',
        variant: 'destructive',
      });
      return;
    }

    const newPatient: PatientRecord = {
      id: `PAT-${1001 + patients.length}`,
      name,
      mobile,
      disease: selectedTerm.namasteTerm,
      symptoms: selectedTerm.symptoms || [],
      icd11Code: selectedTerm.icd11TmCode,
      namasteCode: selectedTerm.namasteCode,
      description: selectedTerm.description,
      category: selectedTerm.category || 'General',
      date: new Date().toISOString().split('T')[0],
    };

    setPatients((prev) => [newPatient, ...prev]);

    // Reset form
    setName('');
    setMobile('');
    setSelectedTermId('');

    toast({
      title: 'Patient Added',
      description: `${name} has been added to the patient history.`,
    });
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="h-6 w-6" />
            <CardTitle>Add New Patient Record</CardTitle>
          </div>
          <CardDescription>
            Fill in the form to add a new patient to the system.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleAddPatient}>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Patient Name</Label>
              <Input
                id="name"
                placeholder="e.g., Ananya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile Number</Label>
              <Input
                id="mobile"
                type="tel"
                placeholder="e.g., 9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="disease">Disease/Condition</Label>
              <Select value={selectedTermId} onValueChange={setSelectedTermId}>
                <SelectTrigger id="disease">
                   <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Search and select a condition..." />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {terminologyData.map((term) => (
                    <SelectItem key={term.id} value={term.id}>
                      {term.namasteTerm} ({term.namasteCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border rounded-lg bg-muted/40">
                <div>
                    <Label className="text-xs text-muted-foreground">Namaste Code</Label>
                    <p className="font-mono text-sm">{selectedTerm?.namasteCode || '...'}</p>
                </div>
                 <div>
                    <Label className="text-xs text-muted-foreground">ICD-11 Code</Label>
                    <p className="font-mono text-sm">{selectedTerm?.icd11TmCode || '...'}</p>
                </div>
                 <div>
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <p className="text-sm">{selectedTerm?.category || '...'}</p>
                </div>
                <div className="md:col-span-2 lg:col-span-1">
                    <Label className="text-xs text-muted-foreground">Symptoms</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                        {selectedTerm?.symptoms?.slice(0, 3).map(s => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>) || <p className="text-sm">...</p>}
                    </div>
                </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Patient
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Patient History</CardTitle>
          <CardDescription>
            A list of all patient records in the system.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Disease</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date Added</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                        <div className="font-medium">{patient.name}</div>
                        <div className="text-xs text-muted-foreground">{patient.id}</div>
                    </TableCell>
                    <TableCell>{patient.mobile}</TableCell>
                    <TableCell>
                        <div className="font-medium">{patient.disease}</div>
                        <div className="text-xs text-muted-foreground">{patient.namasteCode} / {patient.icd11Code}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{patient.category}</Badge>
                    </TableCell>
                    <TableCell>{patient.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
