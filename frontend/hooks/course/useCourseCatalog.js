"use client";

import { useState, useEffect, useCallback } from "react";
import searchCourses from "@/lib/apiCalls/courses/getAllCourses.apiCall";
import { getCategories } from "@/lib/apiCalls/categories/getCategories.apiCall";
import { useCourseFilters } from "@/hooks/courses/useCourseFilters";

export const CATALOG_PRICE_FILTERS = [
  { label: "Free", value: "free" },
  { label: "Paid", value: "paid" },
];

export const CATALOG_LEVELS = ["beginner", "intermediate", "advanced"];

export const CATALOG_SORT_OPTIONS = [
  { value: "popularity", label: "Most Popular" },
  { value: "rating", label: "Highest Rated" },
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "relevance", label: "Most Relevant" },
];

export function useCourseCatalog(coursesPerPage = 12) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const { filters, setters, actions, activeFiltersCount } = useCourseFilters(
    [],
    coursesPerPage
  );

  const {
    searchQuery,
    selectedCategories,
    selectedPriceFilters,
    selectedLevels,
    selectedRating,
    sortBy,
    currentPage,
    minPrice,
    maxPrice,
    language,
  } = filters;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await getCategories();
        if (!cancelled && res?.success) {
          setAllCategories(res.data || []);
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchCourses = useCallback(
    async (customQuery = null) => {
      try {
        setLoading(true);
        setError(null);

        const result = await searchCourses({
          search: customQuery ?? searchQuery,
          categories: selectedCategories,
          levels: selectedLevels,
          priceFilters: selectedPriceFilters,
          minPrice,
          maxPrice,
          language,
          rating: selectedRating,
          sortBy,
          page: currentPage,
          limit: coursesPerPage,
        });

        if (result?.success) {
          setCourses(result.data.courses || []);
          setTotalPages(result.data.pagination?.total_pages || 1);
          setTotalCourses(result.data.pagination?.total || 0);
        } else {
          setError(result?.error || "Failed to load courses");
          setCourses([]);
        }
      } catch (err) {
        setError(err?.message || "Failed to load courses");
        setCourses([]);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    },
    [
      searchQuery,
      selectedCategories,
      selectedLevels,
      selectedPriceFilters,
      minPrice,
      maxPrice,
      language,
      selectedRating,
      sortBy,
      currentPage,
      coursesPerPage,
    ]
  );

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleSearch = useCallback(
    (e) => {
      if (e) e.preventDefault();
      setters.setCurrentPage(1);
      fetchCourses();
    },
    [fetchCourses, setters]
  );

  const getCategoryName = useCallback(
    (catId) => {
      const cat = allCategories.find((c) => c.id === catId);
      return cat?.name || catId;
    },
    [allCategories]
  );

  return {
    courses,
    loading,
    isInitialLoad,
    error,
    allCategories,
    totalPages,
    totalCourses,
    coursesPerPage,
    showMobileFilters,
    setShowMobileFilters,
    filters,
    setters,
    actions,
    activeFiltersCount,
    priceFilters: CATALOG_PRICE_FILTERS,
    levels: CATALOG_LEVELS,
    sortOptions: CATALOG_SORT_OPTIONS,
    handleSearch,
    fetchCourses,
    getCategoryName,
  };
}
