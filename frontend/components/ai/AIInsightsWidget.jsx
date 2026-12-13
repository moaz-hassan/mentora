"use client";

import { useCourseAiInsights } from "@/hooks/ai/useAiWidgets";

export default function AIInsightsWidget({ courseId, courseData }) {
  const { insights, loading } = useCourseAiInsights(courseId, courseData);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">AI-Powered Insights</h3>
        <p className="text-gray-600">Loading insights...</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg shadow p-6">
      <div className="flex items-center mb-4">
        <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center mr-3">
          <span className="text-white text-xl">✨</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900">
          AI-Powered Insights
        </h3>
      </div>

      {insights ? (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-800 whitespace-pre-wrap">{insights}</p>
        </div>
      ) : (
        <p className="text-gray-600">No insights available at this time.</p>
      )}
    </div>
  );
}
