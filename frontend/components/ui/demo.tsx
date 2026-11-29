import { CloudShader } from "@/components/ui/cloud-shader";

export default function CloudShaderDemo() {
  return (
    <div className="h-screen w-full">
      <CloudShader
        className="h-full w-full"
        googleColors={["#4285F4", "#EA4335", "#FBBC04", "#34A853"]}
      />
    </div>
  );
}
