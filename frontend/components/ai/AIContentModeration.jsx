"use client";

import { useContentModeration } from "@/hooks/ai/useAiWidgets";

export default function AIContentModeration({ content, contentId, contentType }) {
  const { analysis, loading, analyzeContent } = useContentModeration(content);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">AI Content Moderation</h3>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">
          Content Type: <span className="font-medium">{contentType}</span>
        </p>
        <p className="text-sm text-gray-600">
          Content ID: <span className="font-medium">{contentId}</span>
        </p>
      </div>

      <button
        onClick={analyzeContent}
        disabled={loading}
        className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed mb-4"
      >
        {loading ? "Analyzing..." : "Analyze Content"}
      </button>

      {analysis && (
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Analysis Result</h4>
          <p className="text-gray-800 whitespace-pre-wrap">{analysis}</p>
        </div>
      )}
    </div>
  );
}
