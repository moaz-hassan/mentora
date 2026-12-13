"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Gift, Loader2, Mail, MessageSquare } from "lucide-react";
import { useGiftCourseModal } from "@/hooks/modals/useActionModals";

export default function GiftCourseModal({ isOpen, onClose, courseId, courseTitle }) {
  const {
    recipientEmail,
    setRecipientEmail,
    personalMessage,
    setPersonalMessage,
    loading,
    handleSubmit,
    handleClose,
  } = useGiftCourseModal({ courseId, onClose });

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Gift This Course
          </DialogTitle>
          <DialogDescription>
            Send <strong>{courseTitle}</strong> as a gift to a friend. They'll receive an email with access to the course.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="recipientEmail" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Recipient's Email
            </Label>
            <Input
              id="recipientEmail"
              type="email"
              placeholder="friend@example.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              disabled={loading}
              required
            />
            <p className="text-xs text-muted-foreground">
              The recipient must have a registered account.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="personalMessage" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Personal Message (Optional)
            </Label>
            <Textarea
              id="personalMessage"
              placeholder="Write a personal message to include in the gift email..."
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              disabled={loading}
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending Gift...
                </>
              ) : (
                <>
                  <Gift className="h-4 w-4 mr-2" />
                  Send Gift
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
