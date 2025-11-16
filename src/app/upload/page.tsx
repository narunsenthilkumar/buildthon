'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { useFirebase, useUser } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const exampleBundle = `{
  "resourceType": "Bundle",
  "id": "bundle-example-1",
  "type": "collection",
  "entry": [
    {
      "fullUrl": "urn:uuid:list-1",
      "resource": {
        "resourceType": "List",
        "id": "list-1",
        "status": "current",
        "mode": "snapshot",
        "title": "Problem List for Patient",
        "subject": { "reference": "Patient/example" }
      }
    }
  ]
}`;

export default function UploadPage() {
  const [bundle, setBundle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/signin');
    }
  }, [user, isUserLoading, router]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundle) {
      toast({
        title: 'Error',
        description: 'FHIR Bundle content cannot be empty.',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Authentication Error',
        description: 'You must be logged in to upload a bundle.',
        variant: 'destructive',
      });
      return;
    }

    let parsedBundle;
    try {
      parsedBundle = JSON.parse(bundle);
    } catch (error) {
      toast({
        title: 'Invalid JSON',
        description: 'The provided content is not valid FHIR Bundle JSON.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsLoading(true);

    try {
      if (!firestore) {
        throw new Error("Firestore is not initialized");
      }
      const bundlesCollectionRef = collection(firestore, `userBundles/${user.uid}/bundles`);
      await addDocumentNonBlocking(bundlesCollectionRef, {
        createdAt: new Date().toISOString(),
        bundle: parsedBundle,
      });

      toast({
        title: 'Upload Successful',
        description: 'The FHIR Bundle has been ingested successfully.',
      });
      setBundle('');
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUseExample = () => {
    setBundle(exampleBundle);
  };
  
  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>FHIR Bundle Ingestion</CardTitle>
          <CardDescription>
            Paste a FHIR-compliant Bundle resource below to ingest it into the EMR system. Both NAMASTE and ICD-11 codes are processed and stored in your database.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleUpload}>
          <CardContent>
            <div className="grid w-full gap-2">
                <div className="flex justify-between items-center">
                    <Label htmlFor="bundle-textarea">Bundle Content (JSON)</Label>
                    <Button type="button" variant="link" size="sm" onClick={handleUseExample}>Use Example</Button>
                </div>
              <Textarea
                id="bundle-textarea"
                placeholder="Paste your FHIR Bundle JSON here..."
                className="min-h-[300px] font-code text-xs"
                value={bundle}
                onChange={(e) => setBundle(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading || !user}>
              <Upload className="mr-2 h-4 w-4" />
              {isLoading ? 'Uploading...' : 'Upload Bundle'}
            </Button>
            {!user && <p className="text-sm text-muted-foreground ml-4">Please sign in to upload.</p>}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
