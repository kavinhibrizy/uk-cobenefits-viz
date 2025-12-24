'use client';

import { useEffect, useState } from 'react';

export default function TestData() {
  const [result, setResult] = useState('Testing...');
  const [level1Count, setLevel1Count] = useState(0);

  useEffect(() => {
    const testFetch = async () => {
      try {
        console.log('🧪 Test: Fetching level1.json...');
        const response = await fetch('/data/level1.json');
        console.log('🧪 Test: Response status:', response.status);
        
        if (!response.ok) {
          setResult(`❌ Fetch failed: ${response.status} ${response.statusText}`);
          return;
        }
        
        const data = await response.json();
        console.log('🧪 Test: Data loaded:', data.length, 'items');
        console.log('🧪 Test: First item:', data[0]);
        
        setLevel1Count(data.length);
        setResult(`✅ SUCCESS! Loaded ${data.length} areas`);
      } catch (error) {
        console.error('🧪 Test: Error:', error);
        setResult(`❌ Error: ${error}`);
      }
    };
    
    testFetch();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl">
        <h1 className="text-2xl font-bold mb-4">Data Loading Test</h1>
        <div className="text-lg mb-4">{result}</div>
        {level1Count > 0 && (
          <div className="space-y-2">
            <p className="text-green-600 font-bold">✅ Data Count: {level1Count.toLocaleString()}</p>
            <p className="text-sm text-gray-600">Check browser console (F12) for detailed logs</p>
          </div>
        )}
        <div className="mt-6">
          <a href="/" className="text-blue-600 hover:underline">← Back to Main App</a>
        </div>
      </div>
    </div>
  );
}
