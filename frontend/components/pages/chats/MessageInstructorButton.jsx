"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMessageInstructor } from "@/hooks/chat/useChatModules";

export function MessageInstructorButton({
  instructorId,
  instructorName,
  courseId,
  variant = "default",
  size = "default",
  className = "",
}) {
  const { loading, handleMessageInstructor } = useMessageInstructor({
    instructorId,
    courseId,
  });

  return (
    <Button
      onClick={handleMessageInstructor}
      disabled={loading}
      variant={variant}
      size={size}
      className={className}
    >
      <MessageCircle className="w-4 h-4 mr-2" />
      {loading
        ? "Starting chat..."
        : `Message ${instructorName || "Instructor"}`}
    </Button>
  );
}
