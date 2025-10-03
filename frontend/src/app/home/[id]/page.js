"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function HomeIdRedirect() {
  const { id } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (id) {
      // redirect to the canonical berita page
      router.replace(`/berita/${id}`);
    }
  }, [id, router]);

  return null;
}
