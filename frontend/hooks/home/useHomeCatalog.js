"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { getCategories } from "@/lib/apiCalls/categories/getCategories.apiCall";
import searchCourses from "@/lib/apiCalls/courses/getAllCourses.apiCall";

export function usePublicCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await getCategories();
        if (!cancelled) setCategories(res?.data || []);
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to load categories");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading, error };
}

export function useEditorialCatalog({
  initialCourses = [],
  initialCategories = [],
} = {}) {
  const [categories, setCategories] = useState(initialCategories);
  const [courses, setCourses] = useState(initialCourses);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(initialCourses.length === 0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (initialCategories.length === 0) {
          const catRes = await getCategories();
          if (!cancelled && catRes?.data?.length) {
            setCategories(catRes.data);
          }
        }
        if (initialCourses.length === 0) {
          setLoading(true);
          const res = await searchCourses({ limit: 6, sortBy: "popularity" });
          if (!cancelled && res?.success) {
            setCourses(res.data?.courses || []);
          }
        }
      } catch {
        // Keep graceful empty state
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialCategories.length, initialCourses.length]);

  const handleSelectCategory = useCallback(async (categoryId) => {
    setActiveCategory(categoryId);
    setLoading(true);
    try {
      const res = await searchCourses({
        categories: categoryId === "all" ? [] : [categoryId],
        limit: 6,
        sortBy: "popularity",
      });
      if (res?.success) {
        setCourses(res.data?.courses || []);
      }
    } catch {
      // Keep current list
    } finally {
      setLoading(false);
    }
  }, []);

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id || c._id, c.name])),
    [categories]
  );

  return {
    categories,
    courses,
    activeCategory,
    loading,
    categoryNameMap,
    handleSelectCategory,
  };
}
