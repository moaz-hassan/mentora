"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { subDays } from "date-fns";
import { toast } from "sonner";
import {
  categoriesAPI,
  subcategoriesAPI,
} from "@/lib/apiCalls/admin/categories.apiCall";
import {
  getAllCoupons,
  getCouponAnalytics,
  createCoupon,
  updateCoupon,
  updateCouponStatus,
} from "@/lib/apiCalls/admin/coupons.apiCall";
import * as financialAPI from "@/lib/apiCalls/admin/financial.apiCall";
import {
  getAdminRevenueAnalytics,
  getUserGrowthAnalytics,
  getEnrollmentAnalytics,
  getCoursePerformanceAnalytics,
  exportAnalyticsData,
} from "@/lib/apiCalls/admin/analytics.apiCall";

export function useAdminCategories() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categories, setCategories] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState({});

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [createSubDialogOpen, setCreateSubDialogOpen] = useState(false);
  const [editSubDialogOpen, setEditSubDialogOpen] = useState(false);
  const [deleteSubDialogOpen, setDeleteSubDialogOpen] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [parentCategoryForSub, setParentCategoryForSub] = useState(null);

  const [formData, setFormData] = useState({ name: "", is_featured: false });
  const [subFormData, setSubFormData] = useState({ name: "", category_id: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoriesAPI.getAll();
      if (res?.success) {
        setCategories(Array.isArray(res.data) ? res.data : []);
      }
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCategories();
    toast.success("Categories refreshed");
  }, [fetchCategories]);

  const toggleCategory = useCallback((categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  }, []);

  const validateForm = useCallback(() => {
    if (!formData.name.trim()) {
      setFormError("Category name is required");
      return false;
    }
    if (formData.name.trim().length < 2) {
      setFormError("Category name must be at least 2 characters");
      return false;
    }
    setFormError("");
    return true;
  }, [formData.name]);

  const validateSubForm = useCallback(() => {
    if (!subFormData.name.trim()) {
      setFormError("Subcategory name is required");
      return false;
    }
    if (subFormData.name.trim().length < 2) {
      setFormError("Subcategory name must be at least 2 characters");
      return false;
    }
    if (!subFormData.category_id) {
      setFormError("Please select a parent category");
      return false;
    }
    setFormError("");
    return true;
  }, [subFormData.category_id, subFormData.name]);

  const handleCreate = useCallback(async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const res = await categoriesAPI.create({ name: formData.name.trim() });
      if (res?.success) {
        toast.success("Category created successfully");
        setCreateDialogOpen(false);
        setFormData({ name: "", is_featured: false });
        fetchCategories();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to create category");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, formData.name, validateForm]);

  const handleEdit = useCallback(async () => {
    if (!validateForm() || !selectedCategory) return;
    setSaving(true);
    try {
      const res = await categoriesAPI.update(selectedCategory.id, {
        name: formData.name.trim(),
        is_featured: formData.is_featured,
      });
      if (res?.success) {
        toast.success("Category updated successfully");
        setEditDialogOpen(false);
        setSelectedCategory(null);
        setFormData({ name: "", is_featured: false });
        fetchCategories();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update category");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, formData.is_featured, formData.name, selectedCategory, validateForm]);

  const handleDelete = useCallback(async () => {
    if (!selectedCategory) return;
    setSaving(true);
    try {
      const res = await categoriesAPI.delete(selectedCategory.id);
      if (res?.success) {
        toast.success("Category deleted successfully");
        setDeleteDialogOpen(false);
        setSelectedCategory(null);
        fetchCategories();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to delete category");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, selectedCategory]);

  const handleCreateSubcategory = useCallback(async () => {
    if (!validateSubForm()) return;
    setSaving(true);
    try {
      const res = await subcategoriesAPI.create({
        name: subFormData.name.trim(),
        category_id: subFormData.category_id,
      });
      if (res?.success) {
        toast.success("Subcategory created successfully");
        setCreateSubDialogOpen(false);
        const parentId = subFormData.category_id;
        setSubFormData({ name: "", category_id: "" });
        setParentCategoryForSub(null);
        fetchCategories();
        setExpandedCategories((prev) => ({ ...prev, [parentId]: true }));
      }
    } catch (error) {
      toast.error(error?.message || "Failed to create subcategory");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, subFormData.category_id, subFormData.name, validateSubForm]);

  const handleEditSubcategory = useCallback(async () => {
    if (!subFormData.name.trim()) {
      setFormError("Subcategory name is required");
      return;
    }
    setSaving(true);
    try {
      const res = await subcategoriesAPI.update(selectedSubcategory.id, {
        name: subFormData.name.trim(),
      });
      if (res?.success) {
        toast.success("Subcategory updated successfully");
        setEditSubDialogOpen(false);
        setSelectedSubcategory(null);
        setSubFormData({ name: "", category_id: "" });
        fetchCategories();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update subcategory");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, selectedSubcategory, subFormData.name]);

  const handleDeleteSubcategory = useCallback(async () => {
    if (!selectedSubcategory) return;
    setSaving(true);
    try {
      const res = await subcategoriesAPI.delete(selectedSubcategory.id);
      if (res?.success) {
        toast.success("Subcategory deleted successfully");
        setDeleteSubDialogOpen(false);
        setSelectedSubcategory(null);
        fetchCategories();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to delete subcategory");
    } finally {
      setSaving(false);
    }
  }, [fetchCategories, selectedSubcategory]);

  const openEditDialog = useCallback((category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      is_featured: category.is_featured || false,
    });
    setFormError("");
    setEditDialogOpen(true);
  }, []);

  const openDeleteDialog = useCallback((category) => {
    setSelectedCategory(category);
    setDeleteDialogOpen(true);
  }, []);

  const openCreateSubDialog = useCallback((category = null) => {
    setParentCategoryForSub(category);
    setSubFormData({ name: "", category_id: category?.id || "" });
    setFormError("");
    setCreateSubDialogOpen(true);
  }, []);

  const openEditSubDialog = useCallback((subcategory) => {
    setSelectedSubcategory(subcategory);
    setSubFormData({
      name: subcategory.name,
      category_id: subcategory.category_id,
    });
    setFormError("");
    setEditSubDialogOpen(true);
  }, []);

  const openDeleteSubDialog = useCallback((subcategory) => {
    setSelectedSubcategory(subcategory);
    setDeleteSubDialogOpen(true);
  }, []);

  return {
    loading,
    refreshing,
    categories,
    expandedCategories,
    createDialogOpen,
    setCreateDialogOpen,
    editDialogOpen,
    setEditDialogOpen,
    deleteDialogOpen,
    setDeleteDialogOpen,
    selectedCategory,
    createSubDialogOpen,
    setCreateSubDialogOpen,
    editSubDialogOpen,
    setEditSubDialogOpen,
    deleteSubDialogOpen,
    setDeleteSubDialogOpen,
    selectedSubcategory,
    parentCategoryForSub,
    formData,
    setFormData,
    subFormData,
    setSubFormData,
    formError,
    setFormError,
    saving,
    handleRefresh,
    toggleCategory,
    handleCreate,
    handleEdit,
    handleDelete,
    handleCreateSubcategory,
    handleEditSubcategory,
    handleDeleteSubcategory,
    openEditDialog,
    openDeleteDialog,
    openCreateSubDialog,
    openEditSubDialog,
    openDeleteSubDialog,
  };
}

export function useAdminCoupons() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [coupons, setCoupons] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage",
    discountValue: "",
    startDate: "",
    endDate: "",
    usageLimit: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [couponsRes, analyticsRes] = await Promise.all([
        getAllCoupons(),
        getCouponAnalytics(),
      ]);
      if (couponsRes?.success) setCoupons(couponsRes.data?.coupons || []);
      if (analyticsRes?.success) setAnalytics(analyticsRes.data);
    } catch {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Coupons refreshed");
  }, [fetchData]);

  const resetForm = useCallback(() => {
    setFormData({
      code: "",
      discountType: "percentage",
      discountValue: "",
      startDate: "",
      endDate: "",
      usageLimit: "",
    });
    setFormErrors({});
  }, []);

  const validateForm = useCallback(() => {
    const errors = {};
    if (!formData.code.trim()) errors.code = "Coupon code is required";
    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      errors.discountValue = "Discount value must be greater than 0";
    }
    if (formData.discountType === "percentage") {
      const v = parseFloat(formData.discountValue);
      if (v < 1 || v > 100) {
        errors.discountValue = "Percentage must be between 1 and 100";
      }
    }
    if (!formData.startDate) errors.startDate = "Start date is required";
    if (!formData.endDate) errors.endDate = "End date is required";
    if (
      formData.startDate &&
      formData.endDate &&
      new Date(formData.startDate) >= new Date(formData.endDate)
    ) {
      errors.endDate = "End date must be after start date";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleCreate = useCallback(async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const res = await createCoupon({
        code: formData.code.trim().toUpperCase(),
        discount_type: formData.discountType,
        discount_value: parseFloat(formData.discountValue),
        discount_start_date: formData.startDate,
        discount_end_date: formData.endDate,
        max_count: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      });
      if (res?.success) {
        toast.success("Coupon created successfully");
        setCreateDialogOpen(false);
        resetForm();
        fetchData();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to create coupon");
    } finally {
      setSaving(false);
    }
  }, [fetchData, formData, resetForm, validateForm]);

  const handleEdit = useCallback(async () => {
    if (!validateForm() || !selectedCoupon) return;
    setSaving(true);
    try {
      const res = await updateCoupon(selectedCoupon.id, {
        coupon_id: selectedCoupon.id,
        discount_type: formData.discountType,
        discount_value: parseFloat(formData.discountValue),
        discount_start_date: formData.startDate,
        discount_end_date: formData.endDate,
        max_count: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        is_active: selectedCoupon.is_active,
      });
      if (res?.success) {
        toast.success("Coupon updated successfully");
        setEditDialogOpen(false);
        setSelectedCoupon(null);
        resetForm();
        fetchData();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update coupon");
    } finally {
      setSaving(false);
    }
  }, [fetchData, formData, resetForm, selectedCoupon, validateForm]);

  const handleToggleStatus = useCallback(
    async (coupon) => {
      try {
        const newStatus = coupon.status === "active" ? "inactive" : "active";
        const res = await updateCouponStatus(coupon.id, newStatus);
        if (res?.success) {
          toast.success(
            `Coupon ${newStatus === "active" ? "activated" : "deactivated"}`
          );
          fetchData();
        }
      } catch {
        toast.error("Failed to update coupon status");
      }
    },
    [fetchData]
  );

  const openEditDialog = useCallback((coupon) => {
    setSelectedCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      startDate: coupon.startDate?.split("T")[0] || "",
      endDate: coupon.endDate?.split("T")[0] || "",
      usageLimit: coupon.usageLimit?.toString() || "",
    });
    setFormErrors({});
    setEditDialogOpen(true);
  }, []);

  const filteredCoupons = useMemo(
    () =>
      statusFilter === "all"
        ? coupons
        : coupons.filter((c) => c.status === statusFilter),
    [coupons, statusFilter]
  );

  return {
    loading,
    refreshing,
    coupons,
    analytics,
    statusFilter,
    setStatusFilter,
    createDialogOpen,
    setCreateDialogOpen,
    editDialogOpen,
    setEditDialogOpen,
    selectedCoupon,
    formData,
    setFormData,
    formErrors,
    saving,
    filteredCoupons,
    handleRefresh,
    handleCreate,
    handleEdit,
    handleToggleStatus,
    resetForm,
    openEditDialog,
  };
}

export function useAdminFinancial() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [overviewRes, revenueRes, payoutsRes, transactionsRes] =
        await Promise.all([
          financialAPI.getOverview(),
          financialAPI.getRevenue(),
          financialAPI.getPayouts(),
          financialAPI.getTransactions({ limit: 50 }),
        ]);
      if (overviewRes?.success) setOverview(overviewRes.data);
      if (revenueRes?.success) setRevenueData(revenueRes.data?.trend || []);
      if (payoutsRes?.success) setPayouts(payoutsRes.data?.payouts || []);
      if (transactionsRes?.success)
        setTransactions(transactionsRes.data?.transactions || []);
    } catch {
      toast.error("Failed to load financial data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Data refreshed");
  }, [fetchData]);

  const handleProcessPayout = useCallback(async () => {
    if (!selectedPayout) return;
    setProcessing(true);
    try {
      const res = await financialAPI.processPayout(selectedPayout.id);
      if (res?.success) {
        toast.success("Payout processed successfully");
        setProcessDialogOpen(false);
        setSelectedPayout(null);
        fetchData();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to process payout");
    } finally {
      setProcessing(false);
    }
  }, [fetchData, selectedPayout]);

  const handleExport = useCallback(async (format) => {
    try {
      await financialAPI.export({ format });
      toast.success(`Export started - ${format.toUpperCase()}`);
    } catch {
      toast.error("Export failed");
    }
  }, []);

  const openProcessDialog = useCallback((payout) => {
    setSelectedPayout(payout);
    setProcessDialogOpen(true);
  }, []);

  return {
    loading,
    refreshing,
    overview,
    revenueData,
    payouts,
    transactions,
    processDialogOpen,
    setProcessDialogOpen,
    selectedPayout,
    processing,
    handleRefresh,
    handleProcessPayout,
    handleExport,
    openProcessDialog,
  };
}

export function useAdminPlatformAnalytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [userData, setUserData] = useState(null);
  const [courseData, setCourseData] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const params = {
        startDate: dateRange.from?.toISOString(),
        endDate: dateRange.to?.toISOString(),
      };
      const [enrollmentsRes, paymentsRes, usersRes, coursesRes] =
        await Promise.all([
          getEnrollmentAnalytics(params),
          getAdminRevenueAnalytics(params),
          getUserGrowthAnalytics(params),
          getCoursePerformanceAnalytics(params),
        ]);
      if (enrollmentsRes?.success) setEnrollmentData(enrollmentsRes.data);
      if (paymentsRes?.success) setPaymentData(paymentsRes.data);
      if (usersRes?.success) setUserData(usersRes.data);
      if (coursesRes?.success) setCourseData(coursesRes.data);
    } catch {
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Analytics refreshed");
  }, [fetchData]);

  const handleExport = useCallback(
    async (format) => {
      try {
        await exportAnalyticsData({
          format,
          startDate: dateRange.from?.toISOString(),
          endDate: dateRange.to?.toISOString(),
        });
        toast.success(`Export started - ${format.toUpperCase()}`);
      } catch {
        toast.error("Export failed");
      }
    },
    [dateRange]
  );

  return {
    loading,
    refreshing,
    dateRange,
    enrollmentData,
    paymentData,
    userData,
    courseData,
    handleRefresh,
    handleDateRangeChange: setDateRange,
    handleExport,
  };
}
