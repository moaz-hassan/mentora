import EditorialHero from "@/components/pages/home/EditorialHero";
import EditorialCourseCatalog from "@/components/pages/home/EditorialCourseCatalog";
import EditorialSkillPaths from "@/components/pages/home/EditorialSkillPaths";
import EditorialTeachCTA from "@/components/pages/home/EditorialTeachCTA";
import searchCourses from "@/lib/apiCalls/courses/getAllCourses.apiCall";
import getFeaturedCourses from "@/lib/apiCalls/courses/getFeaturedCourses.apiCall";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";

export const metadata = {
  title: "Mentora — Learn something worth keeping",
  description:
    "Explore practical video courses taught by working practitioners—from coding and product design to photography and music.",
};

export const dynamic = "force-dynamic";

async function fetchInitialHomeData() {
  const apiBase = getApiBaseUrl();

  const [coursesRes, featuredRes, categoriesRes] = await Promise.allSettled([
    searchCourses({ limit: 6, sortBy: "popularity" }),
    getFeaturedCourses(),
    fetch(`${apiBase}/api/categories`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    }).then((r) => (r.ok ? r.json() : { data: [] })),
  ]);

  const courses =
    coursesRes.status === "fulfilled" && coursesRes.value?.success
      ? coursesRes.value.data?.courses || []
      : [];

  const totalCourses =
    coursesRes.status === "fulfilled" && coursesRes.value?.success
      ? Number(coursesRes.value.data?.pagination?.total) || courses.length
      : 0;

  const featuredList =
    featuredRes.status === "fulfilled" && Array.isArray(featuredRes.value?.data)
      ? featuredRes.value.data
      : [];

  const categories =
    categoriesRes.status === "fulfilled" &&
    Array.isArray(categoriesRes.value?.data)
      ? categoriesRes.value.data
      : [];

  // Derive Weekly Pick from #1 featured course or #1 popular course
  const rawPick = featuredList[0] || courses[0] || null;
  const weeklyPick = rawPick
    ? {
        id: rawPick.id || rawPick._id,
        title: rawPick.title,
      }
    : null;

  // Derive live average rating across rated courses (fallback 4.8)
  const rated = courses.filter((c) => Number(c.rating) > 0);
  const averageRating =
    rated.length > 0
      ? rated.reduce((sum, c) => sum + Number(c.rating), 0) / rated.length
      : 4.8;

  return {
    courses,
    totalCourses,
    categories,
    weeklyPick,
    averageRating,
  };
}

export default async function Home() {
  const { courses, totalCourses, categories, weeklyPick, averageRating } =
    await fetchInitialHomeData();

  return (
    <main className="flex flex-col bg-canvas text-ink">
      <EditorialHero
        totalCourses={totalCourses}
        averageRating={averageRating}
        weeklyPick={weeklyPick}
      />
      <EditorialCourseCatalog
        initialCourses={courses}
        initialCategories={categories}
      />
      <EditorialSkillPaths categories={categories} />
      <EditorialTeachCTA />
    </main>
  );
}
