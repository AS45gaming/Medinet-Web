import { useState } from 'react';
import axios from 'axios';

/**
 * Test page to verify network error detection
 * Navigate to /test-network to use this page
 */
const NetworkTestPage = () => {
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const testFetch = async () => {
        setLoading(true);
        setResult('');
        try {
            // Try to fetch from a non-existent endpoint
            const response = await fetch('https://nonexistent-domain-12345.com/api/test');
            setResult('Success: ' + response.status);
        } catch (error: any) {
            setResult('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const testAxios = async () => {
        setLoading(true);
        setResult('');
        try {
            // Try to make an axios request to a non-existent endpoint
            const response = await axios.get('https://nonexistent-domain-12345.com/api/test');
            setResult('Success: ' + response.status);
        } catch (error: any) {
            setResult('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const simulateOffline = () => {
        // Dispatch offline event
        window.dispatchEvent(new Event('offline'));
        setResult('Offline event dispatched');
    };

    const simulateOnline = () => {
        // Dispatch online event
        window.dispatchEvent(new Event('online'));
        setResult('Online event dispatched');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Network Error Detection Test
                    </h1>
                    <p className="text-gray-600 mb-8">
                        Use the buttons below to test network error detection. Each test should trigger
                        the offline error page if the implementation is working correctly.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        <button
                            onClick={testFetch}
                            disabled={loading}
                            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
                        >
                            Test Fetch API
                        </button>

                        <button
                            onClick={testAxios}
                            disabled={loading}
                            className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
                        >
                            Test Axios
                        </button>

                        <button
                            onClick={simulateOffline}
                            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                        >
                            Simulate Offline
                        </button>

                        <button
                            onClick={simulateOnline}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                        >
                            Simulate Online
                        </button>
                    </div>

                    {result && (
                        <div className="bg-gray-100 rounded-lg p-4 mb-8">
                            <h3 className="font-semibold text-gray-900 mb-2">Result:</h3>
                            <p className="text-gray-700 font-mono text-sm">{result}</p>
                        </div>
                    )}

                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                        <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Expected Behavior:</h3>
                        <ul className="list-disc list-inside text-yellow-800 space-y-1">
                            <li>Clicking "Test Fetch API" or "Test Axios" should trigger the offline error page</li>
                            <li>Clicking "Simulate Offline" should immediately show the offline page</li>
                            <li>Clicking "Simulate Online" should restore normal functionality</li>
                            <li>Turning off WiFi should also trigger the offline page</li>
                        </ul>
                    </div>

                    <div className="mt-8 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                        <h3 className="font-semibold text-blue-900 mb-2">💡 Additional Tests:</h3>
                        <ul className="list-disc list-inside text-blue-800 space-y-1">
                            <li>Open DevTools → Network → Set to "Offline" → Refresh page</li>
                            <li>Disconnect your WiFi/Ethernet and try navigating</li>
                            <li>Stop your backend server and try making API calls</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NetworkTestPage;
