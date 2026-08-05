import { Candy, TreePalm, FlaskConical, Bean, type LucideIcon } from "lucide-react";

export const CLAIMS = [
  { label: "No Refined Sugar", Icon: Candy },
  { label: "No Palm Oil", Icon: TreePalm },
  { label: "No Fillers", Icon: FlaskConical },
  { label: "No Soy Lecithin", Icon: Bean },
] as const;

type Props = {
  label: string;
  Icon: LucideIcon;
  size?: "sm" | "lg";
};

const ClaimBadge = ({ label, Icon, size = "sm" }: Props) => {
  const dim = size === "lg" ? "w-14 h-14" : "w-8 h-8";
  const icon = size === "lg" ? "h-6 w-6" : "h-3.5 w-3.5";

  return (
    <span
      className={`${dim} relative shrink-0 rounded-full border border-accent/60 text-accent flex items-center justify-center`}
      aria-hidden="true"
      title={label}
    >
      <Icon className={icon} strokeWidth={1.25} />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="block w-full h-px bg-accent/70 rotate-45 origin-center" />
      </span>
    </span>
  );
};

export default ClaimBadge;
