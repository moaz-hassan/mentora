import { Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInstructorSecurityTab } from "@/hooks/instructor/useInstructorStudio";

export default function SecurityTab({ user }) {
  const { saving, handlePasswordReset } = useInstructorSecurityTab(user);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Security Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="border-t border-gray-200 dark:border-neutral-800 pt-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                Change Password
              </h3>
              <p className="text-sm text-gray-600 dark:text-neutral-400">
                To change your password, we&apos;ll send a secure reset link to
                your email address.
              </p>
            </div>
          </div>
          <Button
            onClick={handlePasswordReset}
            disabled={saving || !user?.email}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Lock className="w-4 h-4 mr-2" />
            {saving ? "Sending..." : "Send Password Reset Link"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
