import { CookingPot } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <CookingPot className="h-8 w-8 text-primary" />
      <h1 className="text-2xl font-bold font-headline text-foreground">
        Brigadeiro<span className="text-primary">PRO</span>
      </h1>
    </div>
  );
}
