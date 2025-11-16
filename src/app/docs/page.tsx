'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';


function ApiEndpoint({
  method,
  path,
  description,
  children,
}: {
  method: 'GET' | 'POST';
  path: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Badge
            className={
              method === 'GET'
                ? 'bg-sky-600 hover:bg-sky-700'
                : 'bg-green-600 hover:bg-green-700'
            }
          >
            {method}
          </Badge>
          <code className="font-code text-lg font-semibold">{path}</code>
        </div>
        <CardDescription className="pt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-4 rounded-md bg-muted/50 p-4 font-code text-sm overflow-x-auto">
      <code>{children.trim()}</code>
    </pre>
  );
}

export default function DocsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/signin');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-headline text-3xl font-bold">API Documentation</h2>
        <p className="text-muted-foreground">
          Endpoints for the AyusLink Terminology Micro-Service.
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Base URL: <code className="font-code bg-muted/50 p-1 rounded-sm">/api/v1</code> | Authentication: <code className="font-code bg-muted/50 p-1 rounded-sm">Bearer &lt;ABHA_TOKEN&gt;</code>
        </p>
      </div>

      <ApiEndpoint
        method="GET"
        path="/lookup"
        description="FHIR-compliant ValueSet lookup for autocomplete. Searches NAMASTE, WHO, and ICD-11 terms."
      >
        <h4 className="font-semibold">Query Parameters</h4>
        <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground">
          <li>
            <code className="font-code">filter</code> (string, required) - The search string.
          </li>
          <li>
            <code className="font-code">count</code> (number, optional) - Max number of results. Defaults to 10.
          </li>
        </ul>
        <h4 className="font-semibold mt-4">Example Response</h4>
        <CodeBlock>
          {`{
  "resourceType": "ValueSet",
  "status": "active",
  "expansion": {
    "contains": [
      {
        "system": "http://ayush.gov.in/namaste",
        "code": "AS-101",
        "display": "Vataja Kasa (Dry cough)"
      },
      {
        "system": "https://id.who.int/icd/release/11/mms",
        "code": "CA10",
        "display": "Common cold"
      }
    ]
  }
}`}
        </CodeBlock>
      </ApiEndpoint>
      
      <ApiEndpoint
        method="POST"
        path="/translate"
        description="Translates a code from one terminology system to another (e.g., NAMASTE to ICD-11 TM2)."
      >
        <h4 className="font-semibold">Request Body</h4>
        <CodeBlock>
          {`{
  "resourceType": "Parameters",
  "parameter": [
    {
      "name": "code",
      "valueCoding": {
        "system": "http://ayush.govin/namaste",
        "code": "AS-310"
      }
    },
    {
      "name": "target",
      "valueUri": "https://id.who.int/icd/release/11/mms"
    }
  ]
}`}
        </CodeBlock>
         <h4 className="font-semibold mt-4">Example Response</h4>
        <CodeBlock>
          {`{
  "resourceType": "Parameters",
  "parameter": [
    {
      "name": "result",
      "valueBoolean": true
    },
    {
      "name": "match",
      "part": [
        {
          "name": "equivalence",
          "valueCode": "equivalent"
        },
        {
          "name": "concept",
          "valueCoding": {
            "system": "https://id.who.int/icd/release/11/mms",
            "code": "XK5N",
            "display": "Painful obstruction pattern"
          }
        }
      ]
    }
  ]
}`}
        </CodeBlock>
      </ApiEndpoint>

      <ApiEndpoint
        method="POST"
        path="/bundle"
        description="Ingests a FHIR Bundle containing patient data. The service processes and validates NAMASTE and ICD-11 codes."
      >
        <h4 className="font-semibold">Request Body</h4>
        <p className="text-sm text-muted-foreground">A valid FHIR Bundle resource.</p>
        <h4 className="font-semibold mt-4">Example Response (Success)</h4>
        <CodeBlock>
          {`{
  "resourceType": "OperationOutcome",
  "issue": [
    {
      "severity": "information",
      "code": "informational",
      "diagnostics": "Bundle processed successfully."
    }
  ]
}`}
        </CodeBlock>
      </ApiEndpoint>
    </div>
  );
}
