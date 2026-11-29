"use client";

import dynamic from "next/dynamic";
import type { CloudShaderProps } from "@/components/ui/cloud-shader";

const CloudShaderClient = dynamic(
  () => import("@/components/ui/cloud-shader").then((mod) => mod.CloudShader),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-full min-h-80 w-full bg-white dark:bg-gradient-to-b dark:from-[#070b19] dark:to-[#111a36]"
      />
    ),
  }
);

export function LazyCloudShader(props: CloudShaderProps) {
  return <CloudShaderClient {...props} />;
}
