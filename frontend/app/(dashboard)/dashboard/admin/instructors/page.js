"use client";

import { format } from "date-fns";
import {
  Users,
  RefreshCw,
  Eye,
  UserCheck,
  UserX,
  DollarSign,
  BookOpen,
  Star,
  TrendingUp,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AnalyticsCard,
  DataTable,
  ChartWrapper,
} from "@/components/admin/shared";
import { useAdminInstructors } from "@/hooks/admin/useAdminOperations";

const performanceChartConfig = {
  revenue: { label: "Revenue", color: "hsl(var(--chart-1))" },
  enrollments: { label: "Enrollments", color: "hsl(var(--chart-2))" },
};

export default function InstructorManagementPage() {
  const {
    loading,
    refreshing,
    instructors,
    detailDialogOpen,
    setDetailDialogOpen,
    statusDialogOpen,
    setStatusDialogOpen,
    selectedInstructor,
    instructorDetails,
    instructorAnalytics,
    loadingDetails,
    updatingStatus,
    aiEvaluation,
    loadingEvaluation,
    totalInstructors,
    activeInstructors,
    totalRevenue,
    totalStudents,
    handleRefresh,
    handleViewDetails,
    handleEvaluateWithAI,
    handleStatusChange,
    openStatusDialog,
  } = useAdminInstructors();

  
  const columns = [
    {
      accessorKey: "name",
      header: "Instructor",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.original.avatar} />
            <AvatarFallback>
              {row.original.name?.charAt(0)?.toUpperCase() || "I"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-sm text-muted-foreground">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "courseCount",
      header: "Courses",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          {row.original.courseCount || 0}
        </div>
      ),
    },
    {
      accessorKey: "totalStudents",
      header: "Students",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-muted-foreground" />
          {row.original.totalStudents?.toLocaleString() || 0}
        </div>
      ),
    },
    {
      accessorKey: "totalRevenue",
      header: "Revenue",
      cell: ({ row }) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(row.original.totalRevenue || 0),
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          {row.original.rating?.toFixed(1) || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === "active" ? "default" : "destructive"}
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleViewDetails(row.original)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openStatusDialog(row.original)}
          >
            {row.original.status === "active" ? (
              <UserX className="h-4 w-4 text-destructive" />
            ) : (
              <UserCheck className="h-4 w-4 text-green-500" />
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Instructor Management</h1>
          <p className="text-muted-foreground mt-1">
            Oversee instructor accounts and performance
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Instructors"
          value={totalInstructors}
          icon={Users}
          loading={loading}
        />
        <AnalyticsCard
          title="Active Instructors"
          value={activeInstructors}
          icon={UserCheck}
          loading={loading}
        />
        <AnalyticsCard
          title="Total Revenue"
          value={totalRevenue}
          format="currency"
          icon={DollarSign}
          loading={loading}
        />
        <AnalyticsCard
          title="Total Students"
          value={totalStudents}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {}
      <Card>
        <CardHeader>
          <CardTitle>All Instructors</CardTitle>
          <CardDescription>
            Manage instructor accounts and view performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={instructors}
            loading={loading}
            searchKey="name"
            searchPlaceholder="Search instructors..."
            pageSize={10}
          />
        </CardContent>
      </Card>

      {}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Instructor Details</DialogTitle>
            <DialogDescription>
              View instructor profile and performance metrics
            </DialogDescription>
          </DialogHeader>
          
          {loadingDetails ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : instructorDetails ? (
            <Tabs defaultValue="profile" className="mt-4">
              <TabsList>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="courses">Courses</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={instructorDetails.avatar} />
                    <AvatarFallback className="text-lg">
                      {instructorDetails.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold">{instructorDetails.name}</h3>
                    <p className="text-muted-foreground">{instructorDetails.email}</p>
                    <Badge
                      variant={instructorDetails.status === "active" ? "default" : "destructive"}
                      className="mt-1"
                    >
                      {instructorDetails.status}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Joined</p>
                    <p className="font-medium">
                      {instructorDetails.createdAt
                        ? format(new Date(instructorDetails.createdAt), "MMM d, yyyy")
                        : "N/A"}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Total Earnings</p>
                    <p className="font-medium">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(instructorDetails.totalEarnings || 0)}
                    </p>
                  </div>
                </div>

                {/* On-Demand AI Instructor & Catalog-Gap Evaluation */}
                <div className="pt-2 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      AI Evaluation &amp; Catalog Gap Match
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleEvaluateWithAI}
                      disabled={loadingEvaluation}
                      className="gap-1.5 border-brand/30 text-brand hover:bg-brand hover:text-brand-foreground cursor-pointer"
                    >
                      {loadingEvaluation ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      {loadingEvaluation
                        ? "Evaluating..."
                        : aiEvaluation
                        ? "Re-run AI Evaluation"
                        : "Run AI Evaluation"}
                    </Button>
                  </div>

                  {aiEvaluation && (
                    <div className="rounded-xl border border-brand/25 bg-brand-tint/20 p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-ink">
                          Fit Score: {aiEvaluation.fitScore}/100
                        </span>
                        <Badge variant="outline" className="capitalize">
                          {String(aiEvaluation.recommendation || "").replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-ink leading-relaxed">{aiEvaluation.summary}</p>
                      {aiEvaluation.catalogGapMatch && (
                        <p className="rounded-lg bg-surface p-2.5 border border-border text-ink-muted">
                          <span className="font-semibold text-ink">Catalog Gap Match: </span>
                          {aiEvaluation.catalogGapMatch}
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {aiEvaluation.strengths?.length > 0 && (
                          <div className="space-y-1">
                            <p className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="size-3.5" /> Strengths
                            </p>
                            <ul className="list-disc pl-4 space-y-0.5 text-ink-muted">
                              {aiEvaluation.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {aiEvaluation.concerns?.length > 0 && (
                          <div className="space-y-1">
                            <p className="font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                              <AlertTriangle className="size-3.5" /> Concerns
                            </p>
                            <ul className="list-disc pl-4 space-y-0.5 text-ink-muted">
                              {aiEvaluation.concerns.map((c, i) => (
                                <li key={i}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="analytics">
                {instructorAnalytics && (
                  <ChartWrapper
                    title="Performance Trends"
                    type="line"
                    data={instructorAnalytics.trend || []}
                    config={performanceChartConfig}
                    dataKeys={["revenue", "enrollments"]}
                    xAxisKey="month"
                    height={250}
                  />
                )}
              </TabsContent>

              <TabsContent value="courses">
                <div className="space-y-2">
                  {instructorDetails.courses?.length > 0 ? (
                    instructorDetails.courses.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium">{course.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {course.enrollments} enrollments
                          </p>
                        </div>
                        <Badge variant="outline">{course.status}</Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-4">
                      No courses found
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>

      {}
      <AlertDialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedInstructor?.status === "active"
                ? "Suspend Instructor"
                : "Activate Instructor"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedInstructor?.status === "active"
                ? `Are you sure you want to suspend ${selectedInstructor?.name}? Their courses will be hidden from public view.`
                : `Are you sure you want to activate ${selectedInstructor?.name}? Their courses will become visible again.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStatusChange}
              disabled={updatingStatus}
              className={
                selectedInstructor?.status === "active"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : ""
              }
            >
              {updatingStatus
                ? "Updating..."
                : selectedInstructor?.status === "active"
                ? "Suspend"
                : "Activate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
