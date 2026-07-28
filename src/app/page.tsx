import { Suspense } from "react";
import HomeContent from "@/components/home/HomeContent";
import HomeLoading from "@/components/home/HomeLoading";

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}
